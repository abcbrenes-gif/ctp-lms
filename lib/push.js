// Avisos al celular de las familias (Web Push, plataforma 2027). Se llama por /api/push.
// Acciones (POST {accion, ...}):
//  · clave_publica           → clave VAPID pública para que el teléfono se suscriba.
//  · suscribir {token, sub}  → guarda la suscripción del teléfono (token del portal de familias).
//  · desuscribir {endpoint}  → la borra.
//  · estado {pin}            → (docente) cuántos teléfonos hay suscritos, por sección.
//  · enviar {pin, para, titulo, texto, url} → (docente) manda el aviso: para = "todos", una sección o una cédula.
// Las claves VAPID se crean solas la primera vez y se guardan en el .env del servidor (nunca en el código).
const fs = require("fs");
const path = require("path");
const padres = require("./padres.js");
const SB_URL = "https://ggtktdjqlfljztabrcia.supabase.co";
const SB_KEY = "sb_publishable_mugsdQLU9PlsUG0TLrXsCw_pXEXDFxI";
const H = { apikey: SB_KEY, Authorization: "Bearer " + SB_KEY, "Content-Type": "application/json" };
async function rest(p, opt) {
  const r = await fetch(SB_URL + "/rest/v1/" + p, { ...(opt || {}), headers: { ...H, ...((opt && opt.headers) || {}) } });
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch { d = t; }
  if (!r.ok) throw new Error((d && d.message) || "Error de la base de datos");
  return d;
}
const enc = encodeURIComponent;

let webpush = null;
function wp() {
  if (webpush) return webpush;
  try { webpush = require("web-push"); } catch (e) { throw new Error("Falta instalar el módulo de avisos en el servidor (se instala solo al actualizar)."); }
  let pub = process.env.VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) {
    const k = webpush.generateVAPIDKeys(); pub = k.publicKey; priv = k.privateKey;
    process.env.VAPID_PUBLIC_KEY = pub; process.env.VAPID_PRIVATE_KEY = priv;
    try { fs.appendFileSync(path.join(__dirname, "..", ".env"), `\nVAPID_PUBLIC_KEY=${pub}\nVAPID_PRIVATE_KEY=${priv}\n`); } catch (e) { console.error("No se pudo guardar VAPID en .env", e.message); }
  }
  webpush.setVapidDetails("mailto:" + (process.env.GMAIL_USER || "docente@tuaulafacil.cloud"), pub, priv);
  return webpush;
}

async function enviarA(subs, carga) {
  const w = wp(); let ok = 0, fallos = 0;
  for (const s of subs) {
    try { await w.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(carga), { TTL: 3 * 86400 }); ok++; }
    catch (e) {
      fallos++;
      if (e.statusCode === 404 || e.statusCode === 410) await rest(`push_suscripciones?endpoint=eq.${enc(s.endpoint)}`, { method: "DELETE" }).catch(() => {});
    }
  }
  return { enviados: ok, fallos };
}

async function destinatarios(para) {
  const subs = await rest("push_suscripciones?select=estudiante_id,endpoint,p256dh,auth&limit=2000") || [];
  if (!para || para === "todos") return subs;
  if (/^\d+-\d+$/.test(para)) {
    const es = await rest(`estudiantes?select=id&seccion=eq.${enc(para)}`) || [];
    const ids = new Set(es.map(e => e.id)); return subs.filter(s => ids.has(s.estudiante_id));
  }
  return subs.filter(s => s.estudiante_id === para);
}

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "Método no permitido." }); return; }
  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } } b = b || {};
  try {
    const a = b.accion;
    if (a === "clave_publica") { wp(); res.json({ clave: process.env.VAPID_PUBLIC_KEY }); return; }
    if (a === "suscribir") {
      const tk = padres.leerToken(b.token);
      if (tk.t === "docente") throw new Error("Es la vista previa del docente: los avisos se activan desde el teléfono de la familia.");
      const s = b.sub || {}, k = s.keys || {};
      if (!/^https:\/\//.test(String(s.endpoint || "")) || !k.p256dh || !k.auth) throw new Error("El teléfono no entregó una suscripción válida.");
      await rest("push_suscripciones?on_conflict=endpoint", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({ estudiante_id: tk.est, endpoint: String(s.endpoint).slice(0, 800), p256dh: String(k.p256dh).slice(0, 200), auth: String(k.auth).slice(0, 100), dispositivo: String(b.dispositivo || "").slice(0, 80) }) });
      await enviarA([{ endpoint: s.endpoint, p256dh: k.p256dh, auth: k.auth }], { titulo: "Avisos activados ✅", texto: "Desde ahora le llegarán aquí los avisos del profesor de Contabilidad.", url: "/padres.html" });
      res.json({ ok: true }); return;
    }
    if (a === "desuscribir") {
      if (b.endpoint) await rest(`push_suscripciones?endpoint=eq.${enc(String(b.endpoint))}`, { method: "DELETE" });
      res.json({ ok: true }); return;
    }
    if (a === "estado" || a === "enviar") {
      if (!(await padres.docenteOk(b.pin))) { res.status(403).json({ error: "PIN de docente incorrecto." }); return; }
      if (a === "estado") {
        const subs = await rest("push_suscripciones?select=estudiante_id&limit=2000") || [];
        const es = await rest("estudiantes?select=id,seccion") || [], sec = {}; es.forEach(e => { sec[e.id] = e.seccion; });
        const porSec = {}, fam = new Set(); subs.forEach(s => { fam.add(s.estudiante_id); const k = sec[s.estudiante_id] || "?"; porSec[k] = (porSec[k] || 0) + 1; });
        res.json({ telefonos: subs.length, familias: fam.size, porSeccion: porSec }); return;
      }
      const titulo = String(b.titulo || "").trim().slice(0, 80), texto = String(b.texto || "").trim().slice(0, 300);
      if (!titulo || !texto) throw new Error("Escriba el título y el texto del aviso.");
      const subs = await destinatarios(String(b.para || "todos"));
      if (!subs.length) { res.json({ enviados: 0, fallos: 0, nota: "Ninguna familia de ese grupo ha activado los avisos todavía." }); return; }
      res.json(await enviarA(subs, { titulo, texto, url: String(b.url || "/padres.html").slice(0, 200) })); return;
    }
    res.status(400).json({ error: "Acción desconocida." });
  } catch (e) { res.status(400).json({ error: e.message || "Error" }); }
};
module.exports.enviarA = enviarA;

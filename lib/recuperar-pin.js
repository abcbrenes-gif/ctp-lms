// Recuperar el PIN del profesor por correo electrónico.
// Paso 1 (accion "pedir"): el profesor escribe su correo; si está registrado en la tabla privada
//   recuperacion_docentes, se le envía un código de 6 dígitos que vence en 15 minutos.
// Paso 2 (accion "cambiar"): escribe el código y su PIN nuevo; si el código es correcto, se cambia el PIN.
// El correo nunca lleva el PIN: solo el código de un solo uso. Las tablas recuperacion_* no tienen
// políticas públicas: solo este servidor (con la clave de servicio) puede leerlas.
// Correo: GMAIL_USER + GMAIL_APP_PASSWORD (como el Portal de familias) o, si no, Brevo.
const crypto = require("crypto");

const SUPABASE_URL = process.env.SUPABASE_URL || "https://ixhjwsysennbboqpfweg.supabase.co";
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const GMAIL = process.env.GMAIL_USER || "", GMAIL_PASS = process.env.GMAIL_APP_PASSWORD || "";
const BREVO = process.env.BREVO_API_KEY || "", REMITENTE = process.env.BREVO_REMITENTE || "";
const correoListo = () => !!((GMAIL && GMAIL_PASS) || (BREVO && REMITENTE));
const SECRETO = process.env.RECUPERAR_SECRETO || KEY;
const MIN_CODIGO = 15, MAX_INTENTOS = 5, ESPERA_SEG = 60;

const hash = c => crypto.createHash("sha256").update(SECRETO + ":recuperar:" + c).digest("hex");
const q = encodeURIComponent;
async function db(ruta, opc = {}) {
  const r = await fetch(SUPABASE_URL + "/rest/v1/" + ruta, Object.assign({}, opc, {
    headers: Object.assign({ apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, opc.headers || {})
  }));
  const t = await r.text();
  if (!r.ok) throw new Error("BD " + r.status + ": " + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}

async function enviarCorreo(correo, asunto, html) {
  if (GMAIL && GMAIL_PASS) {
    const t = require("nodemailer").createTransport({ service: "gmail", auth: { user: GMAIL, pass: GMAIL_PASS } });
    await t.sendMail({ from: `"Aula Fácil · CTP Mercedes Norte" <${GMAIL}>`, to: correo, subject: asunto, html });
    return;
  }
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": BREVO, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({ sender: { name: "Aula Fácil · CTP Mercedes Norte", email: REMITENTE }, to: [{ email: correo }], subject: asunto, htmlContent: html })
  });
  if (!r.ok) throw new Error("No se pudo enviar el correo (" + r.status + ").");
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const enviar = (code, obj) => res.status(code).json(obj);
  try {
    const b = (typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body) || {};
    const accion = b.accion || (req.query && req.query.accion);
    if (accion === "estado") return enviar(200, { ok: true, servidor: !!KEY, correo: correoListo() });
    if (!KEY) return enviar(200, { ok: false, msg: "La recuperación por correo todavía no está configurada en el servidor." });
    if (!correoListo()) return enviar(200, { ok: false, msg: "El envío de correos no está configurado en el servidor (falta la cuenta de Gmail de la plataforma)." });

    const correo = String(b.correo || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) return enviar(400, { ok: false, msg: "Escriba un correo válido." });
    const [reg] = await db("recuperacion_docentes?correo=eq." + q(correo) + "&select=docente_id");
    const generico = { ok: true, msg: "Si el correo está registrado, en unos minutos le llegará un código de 6 dígitos. Revise también la carpeta de correo no deseado." };

    if (accion === "pedir") {
      if (!reg) return enviar(200, generico);
      const desde = new Date(Date.now() - ESPERA_SEG * 1000).toISOString();
      const recientes = await db("recuperacion_codigos?docente_id=eq." + reg.docente_id + "&creado=gt." + q(desde) + "&select=id");
      if (recientes.length) return enviar(200, generico);
      const codigo = String(crypto.randomInt(0, 1e6)).padStart(6, "0");
      await db("recuperacion_codigos?docente_id=eq." + reg.docente_id + "&usado=eq.false", { method: "PATCH", body: JSON.stringify({ usado: true }) });
      await db("recuperacion_codigos", { method: "POST", body: JSON.stringify({ docente_id: reg.docente_id, codigo_hash: hash(codigo), expira: new Date(Date.now() + MIN_CODIGO * 60e3).toISOString() }) });
      await enviarCorreo(correo, "Código para recuperar su PIN: " + codigo,
        `<p>Hola:</p><p>Alguien pidió cambiar el PIN de profesor de Aula Fácil. Su código es:</p>
         <p style="font-size:30px;font-weight:700;letter-spacing:6px">${codigo}</p>
         <p>Vence en ${MIN_CODIGO} minutos. Escríbalo en la pantalla de entrada, junto con su PIN nuevo.</p>
         <p>Si usted no lo pidió, ignore este correo: su PIN no cambia.</p><p>Aula Fácil · CTP Mercedes Norte</p>`);
      return enviar(200, generico);
    }

    if (accion === "cambiar") {
      const codigo = String(b.codigo || "").trim(), nuevo = String(b.nuevo || "").trim();
      if (!/^\d{6}$/.test(nuevo)) return enviar(400, { ok: false, msg: "El PIN nuevo debe tener 6 números." });
      const malo = { ok: false, msg: "El código no es correcto o ya venció. Pida uno nuevo." };
      if (!reg || !/^\d{6}$/.test(codigo)) return enviar(200, malo);
      const [c] = await db("recuperacion_codigos?docente_id=eq." + reg.docente_id + "&usado=eq.false&expira=gt." + q(new Date().toISOString()) + "&order=creado.desc&limit=1&select=id,codigo_hash,intentos");
      if (!c || c.intentos >= MAX_INTENTOS) return enviar(200, malo);
      if (c.codigo_hash !== hash(codigo)) {
        await db("recuperacion_codigos?id=eq." + c.id, { method: "PATCH", body: JSON.stringify({ intentos: c.intentos + 1, usado: c.intentos + 1 >= MAX_INTENTOS }) });
        return enviar(200, malo);
      }
      const otros = await db("docentes?pin=eq." + q(nuevo) + "&id=neq." + reg.docente_id + "&select=id");
      if (otros.length) return enviar(200, { ok: false, msg: "Ese PIN no se puede usar. Elija otros 6 números." });
      await db("docentes?id=eq." + reg.docente_id, { method: "PATCH", body: JSON.stringify({ pin: nuevo }) });
      await db("recuperacion_codigos?id=eq." + c.id, { method: "PATCH", body: JSON.stringify({ usado: true }) });
      try { await enviarCorreo(correo, "Su PIN de Aula Fácil fue cambiado", `<p>Hola:</p><p>El PIN de profesor de Aula Fácil se cambió el ${new Date().toLocaleString("es-CR", { timeZone: "America/Costa_Rica" })}.</p><p>Si no fue usted, avise de inmediato.</p><p>Aula Fácil · CTP Mercedes Norte</p>`); } catch (e) {}
      return enviar(200, { ok: true, msg: "Listo: su PIN fue cambiado. Ya puede entrar con el PIN nuevo." });
    }
    return enviar(400, { ok: false, msg: "Acción no válida." });
  } catch (e) {
    console.error("recuperar-pin", e);
    return enviar(500, { ok: false, msg: "No se pudo completar. Intente de nuevo en unos minutos." });
  }
};

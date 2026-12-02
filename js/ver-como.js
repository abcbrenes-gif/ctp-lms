// Plataforma 2027 · 👀 «Ver como estudiante» (pedido del docente, 02-12-2026).
// El docente entra a la plataforma con la cuenta de un estudiante para ver y probar todo tal como él lo ve.
// Es SOLO LECTURA: mientras dure, cualquier guardado en la base de datos (insertar, cambiar, borrar, subir
// archivos o guardar con funciones) se simula y NO se escribe. Así puede hacer actividades, exámenes o juegos
// de prueba sin tocar las notas ni el trabajo del estudiante.
// Este archivo va justo después del <script> de supabase-js en cada página, antes de js/config.js.
(function () {
  var CLAVE = "ctp_ver_como", SES = "ctp_lms_session_v2";
  var vc = null;
  try { vc = JSON.parse(sessionStorage.getItem(CLAVE) || "null"); } catch (e) {}
  window.VER_COMO = vc;
  if (!vc) return;

  var avisado = 0;
  function aviso() {
    if (Date.now() - avisado < 4000) return; avisado = Date.now();
    var t = document.createElement("div");
    t.textContent = "👀 Vista de estudiante: no se guardó nada (solo lectura).";
    t.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:100000;background:#1e293b;color:#fff;padding:8px 14px;border-radius:10px;font:600 13px system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.3)";
    (document.body || document.documentElement).appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }
  // Resultado simulado que acepta cualquier cadena (.select().single(), .eq(), etc.) y se puede «await».
  function cadena(res) {
    var base = {
      then: function (a, b) { return Promise.resolve(res).then(a, b); },
      catch: function (f) { return Promise.resolve(res).catch(f); },
      finally: function (f) { return Promise.resolve(res).finally(f); }
    };
    var px = new Proxy(base, { get: function (t, k) {
      if (k in t) return t[k];
      if (k === "single" || k === "maybeSingle") return function () { return cadena(Object.assign({}, res, { data: Array.isArray(res.data) ? (res.data[0] || null) : res.data })); };
      return function () { return px; };
    } });
    return px;
  }
  function simulado(op, args) {
    var filas = null;
    if (op === "insert" || op === "upsert") {
      var r = args[0]; filas = (Array.isArray(r) ? r : [r]).map(function (x, i) { var o = Object.assign({}, x || {}); if (o.id == null) o.id = -(Date.now() + i); return o; });
    }
    aviso();
    return cadena({ data: filas, error: null, count: null, status: 200, statusText: "vista-estudiante" });
  }
  var LECTURA_RPC = /^(aula_conta_resumen|registro_estado|registro_listar|registro_mio)$/;
  function envolver(c) {
    if (!c || c.__verComo) return c;
    var from = c.from.bind(c);
    c.from = function (t) {
      var q = from(t);
      ["insert", "upsert", "update", "delete"].forEach(function (m) { q[m] = function () { return simulado(m, arguments); }; });
      return q;
    };
    if (c.rpc) { var rpc = c.rpc.bind(c); c.rpc = function (fn) { return LECTURA_RPC.test(fn) ? rpc.apply(null, arguments) : simulado("rpc", []); }; }
    if (c.storage && c.storage.from) {
      var sf = c.storage.from.bind(c.storage);
      c.storage.from = function (b) {
        var s = sf(b);
        ["upload", "update", "remove", "move", "copy"].forEach(function (m) { if (s[m]) s[m] = function () { aviso(); return Promise.resolve({ data: { path: "vista-estudiante" }, error: null }); }; });
        return s;
      };
    }
    c.__verComo = true;
    return c;
  }
  if (window.supabase && window.supabase.createClient) {
    var cc = window.supabase.createClient;
    window.supabase.createClient = function () { return envolver(cc.apply(window.supabase, arguments)); };
  }
  window.verComoEnvolver = envolver;
  // Las funciones del servidor que guardan (asistencia por Wi-Fi, portal de familias, avisos) tampoco se llaman; las de IA sí.
  if (window.fetch) {
    var f0 = window.fetch.bind(window);
    window.fetch = function (url, op) {
      var u = String(url && url.url || url || ""), m = String((op && op.method) || (url && url.method) || "GET").toUpperCase();
      if (m !== "GET" && /\/api\/(asistencia-red|padres|push)\b/.test(u)) {
        aviso(); return Promise.resolve(new Response(JSON.stringify({ ok: true, vista_estudiante: true }), { status: 200, headers: { "Content-Type": "application/json" } }));
      }
      return f0(url, op);
    };
  }
  // Barra fija para saber en qué cuenta está y volver a la propia.
  function barra() {
    if (document.getElementById("ver-como-barra")) return;
    var b = document.createElement("div"); b.id = "ver-como-barra";
    b.style.cssText = "position:fixed;left:50%;bottom:12px;transform:translateX(-50%);z-index:99999;display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center;max-width:94vw;background:#7c3aed;color:#fff;padding:8px 10px 8px 14px;border-radius:999px;font:600 13px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.3)";
    var nom = String(vc.nombre || "estudiante").replace(/[<>&]/g, "");
    b.innerHTML = "<span>👀 Viendo como <b>" + nom + "</b> · solo lectura</span>";
    var v = document.createElement("button"); v.type = "button"; v.textContent = "↩ Volver a mi cuenta";
    v.style.cssText = "border:0;border-radius:999px;padding:6px 12px;background:#fff;color:#5b21b6;font:700 13px system-ui,sans-serif;cursor:pointer";
    v.onclick = function () {
      try { if (vc.docente) sessionStorage.setItem(SES, vc.docente); sessionStorage.removeItem(CLAVE); } catch (e) {}
      if (/^\/(index\.html)?$/.test(location.pathname)) { location.hash = "#/ver-como"; location.reload(); } else location.href = "/#/ver-como";
    };
    b.appendChild(v); document.body.appendChild(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", barra); else barra();
})();

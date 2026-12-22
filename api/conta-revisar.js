// Curso contable «El contador del barrio»: revisión de entregas EN EL SERVIDOR (misma lógica que el curso de Excel).
//
// El navegador del estudiante solo manda el archivo .xlsx. Aquí se lee el archivo,
// se revisa con las mismas reglas del curso (js/excel-curso.js) y el resultado se
// guarda en Supabase con la llave de servicio. Así nadie puede inventar su nota
// desde el navegador.
//
// Necesita SUPABASE_SERVICE_ROLE_KEY en el .env del servidor (deploy/claves-correo.sh).
// Si no está, responde { sinServidor: true } y la página usa la revisión del navegador.

const path = require("path");
const RAIZ = path.join(__dirname, "..");

let CURSO = null;
function curso() {
  if (CURSO) return CURSO;
  globalThis.JSZip = require(path.join(RAIZ, "js/vendor/jszip.min.js"));
  require(path.join(RAIZ, "js/excel-xlsx.js"));
  require(path.join(RAIZ, "js/conta-mundo.js"));
  require(path.join(RAIZ, "js/conta-curso.js"));
  CURSO = { leer: globalThis.XLeer, sinMacros: globalThis.XSinMacros, c: globalThis.CONTA_CURSO };
  return CURSO;
}

const URL_DB = process.env.SUPABASE_URL || "https://ggtktdjqlfljztabrcia.supabase.co";

async function rpc(nombre, datos) {
  const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const r = await fetch(URL_DB + "/rest/v1/rpc/" + nombre, {
    method: "POST",
    // las llaves nuevas (sb_secret_…) van solo en apikey; las antiguas (JWT eyJ…) también como Bearer
    headers: Object.assign({ apikey: KEY, "Content-Type": "application/json" }, KEY.startsWith("eyJ") ? { Authorization: "Bearer " + KEY } : {}),
    body: JSON.stringify(datos),
  });
  const t = await r.text();
  if (!r.ok) throw new Error("Base de datos " + r.status + ": " + t.slice(0, 200));
  return t ? JSON.parse(t) : null;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false, msg: "Usá POST." });
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(200).json({ ok: false, sinServidor: true });
  try {
    const b = req.body || {};
    const token = String(b.token || ""), mision = parseInt(b.mision, 10), archivo = String(b.archivo || ""), nombre = String(b.nombre || "").slice(0, 120);
    if (!/^[0-9a-f-]{36}$/i.test(token)) return res.status(200).json({ ok: false, msg: "Tu sesión venció. Entrá de nuevo." });
    if (!(mision >= 1 && mision <= 6)) return res.status(200).json({ ok: false, msg: "Módulo inválido." });
    if (!archivo || archivo.length > 4000000) return res.status(200).json({ ok: false, msg: "El archivo está vacío o pasa de 3 MB." });

    const est = await rpc("ex_quien_srv", { p_token: token });
    if (!est) return res.status(200).json({ ok: false, msg: "Tu sesión venció. Entrá de nuevo." });

    const { leer, sinMacros, c } = curso();
    let lect; const bytes = Buffer.from(archivo, "base64");
    try { lect = await leer(bytes); }
    catch (e) { return res.status(200).json({ ok: false, msg: "No se pudo abrir el archivo. ¿Es un .xlsx guardado en Excel?" }); }

    const def = c.modulos[mision - 1];
    const resultado = def.revisar(lect, String(est));
    // se guarda una copia sin macros: el docente nunca descarga código de un estudiante
    let guardar = archivo, nombreG = nombre;
    const sm = await sinMacros(bytes);
    if (sm.cambio) { guardar = Buffer.from(sm.datos).toString("base64"); nombreG = nombre.replace(/\.xlsm$/i, "") + " (sin macros).xlsx"; }
    const r = await rpc("cc_entregar_srv", { p_token: token, p_mision: mision, p_archivo: guardar, p_nombre: nombreG, p_resultado: resultado });
    return res.status(200).json(Object.assign({ resultado }, r || {}));
  } catch (e) {
    console.error("conta-revisar:", e.message);
    return res.status(200).json({ ok: false, errorServidor: true, msg: "La revisión del servidor falló. Probá de nuevo en un momento." });
  }
};

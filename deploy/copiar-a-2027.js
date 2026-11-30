// Copia a la base de datos 2027 (ctp-lms-2027) SOLO lo que el profe eligió:
// materias, programa, temas y material; configuración de evaluación; lo preparado para 2027; estudiantes.
// NO copia notas, trabajos, tareas, indicadores, entregas, asistencia ni bitácoras.
// La base 2026 solo se LEE: no se modifica nada allí.   Uso: node deploy/copiar-a-2027.js
const V = { url: "https://dyulfowcvvmdmwbjhubq.supabase.co", key: "sb_publishable_WXHTshzfy4vMITGIHbfY3g_ra1U3mBd" };
const N = { url: "https://ixhjwsysennbboqpfweg.supabase.co", key: "sb_publishable_JnqrIvUVDPOGEQTQYVbrlw_L8FoCaqU" };
const H = k => ({ apikey: k, Authorization: "Bearer " + k });
const CONFIG = ["portal_padres", "plan_2027", "plan_practica", "encargados", "iva_150", "liquidacion_laboral"];
const TABLAS = [
  ["docentes"], ["materias"], ["estudiantes"], ["estudiante_materias"], ["programa"], ["resultados_aprendizaje"],
  ["publicaciones"], ["subtemas"], ["materiales"], ["materia_cuadros"], ["rubrica_categorias"], ["periodos"],
  ["plantilla_lecciones"], ["lecciones"], ["asistencia_red_config"], ["aula_conta_modulos"], ["aula_conta_empresas"],
  ["trabajos_cotidianos", "contenido_actividad->>estrategia=in.(" + CONFIG.join(",") + ")"]
];
async function leer(t, filtro) {
  const out = [];
  for (let d = 0; ; d += 500) {
    const r = await fetch(`${V.url}/rest/v1/${t}?select=*${filtro ? "&" + filtro : ""}&limit=500&offset=${d}`, { headers: H(V.key) });
    if (!r.ok) throw new Error(`leer ${t}: ${r.status} ${await r.text()}`);
    const L = await r.json(); out.push(...L); if (L.length < 500) return out;
  }
}
async function escribir(t, filas) {
  for (let i = 0; i < filas.length; i += 200) {
    const r = await fetch(`${N.url}/rest/v1/${t}`, { method: "POST", headers: { ...H(N.key), "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(filas.slice(i, i + 200)) });
    if (!r.ok) throw new Error(`escribir ${t}: ${r.status} ${await r.text()}`);
  }
}
async function archivos(rutas) {
  let ok = 0, mal = 0;
  for (const ruta of rutas) {
    try {
      const enc = ruta.split("/").map(encodeURIComponent).join("/");
      const a = await fetch(`${V.url}/storage/v1/object/public/materiales/${enc}`);
      if (!a.ok) { mal++; continue; }
      const buf = Buffer.from(await a.arrayBuffer());
      const b = await fetch(`${N.url}/storage/v1/object/materiales/${enc}`, { method: "POST", headers: { ...H(N.key), "Content-Type": a.headers.get("content-type") || "application/octet-stream", "x-upsert": "true" }, body: buf });
      b.ok ? ok++ : mal++;
    } catch (e) { mal++; }
  }
  return { ok, mal };
}
(async () => {
  console.log("▶ Copiando a la base 2027 (la de 2026 no se toca)…");
  let materiales = [];
  for (const [t, f] of TABLAS) {
    const filas = await leer(t, f);
    if (t === "materiales") materiales = filas;
    await escribir(t, filas);
    console.log(`  ✔ ${t}: ${filas.length}`);
  }
  console.log(`▶ Copiando ${materiales.length} archivos de material…`);
  const r = await archivos([...new Set(materiales.map(m => m.ruta).filter(Boolean))]);
  console.log(`  ✔ archivos: ${r.ok} copiados${r.mal ? `, ${r.mal} con problema` : ""}`);
  console.log("✅ Copia terminada. Avísele a Claude para que ajuste los contadores y conecte la plataforma 2027.");
})().catch(e => { console.error("❌ " + e.message); process.exit(1); });

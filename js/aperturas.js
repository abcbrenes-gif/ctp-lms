// Aperturas de Auditoría (pedido del docente, 09-12-2026): el profe abre uno por uno los módulos
// que ven los estudiantes: las 17 NIA, los 5 niveles de la Misión Auditoría, las 13 clases (PDF)
// los 8 módulos del curso de control interno y las 12 herramientas de EmprendeLab (11.º).
// Se guarda en trabajos_cotidianos (habilitado:false, estrategia "aperturas_auditoria"), como el plan 2027.
// No depende de supabase-js.
const AP_URL = "https://ggtktdjqlfljztabrcia.supabase.co/rest/v1/trabajos_cotidianos";
const AP_KEY = "sb_publishable_mugsdQLU9PlsUG0TLrXsCw_pXEXDFxI";
const AP_H = { apikey: AP_KEY, Authorization: "Bearer " + AP_KEY, "Content-Type": "application/json" };
const AP_CLASES = [
  ["AU1.1", "La auditoría y la ética del auditor"], ["AU1.2", "Control interno y modelos para evaluarlo"],
  ["AU1.3", "Las NIA: estructura y normas generales"], ["AU1.4", "Planificación, riesgo e importancia relativa"],
  ["AU1.5", "La evidencia de auditoría"], ["AU1.6", "Trabajo de otros, empresa en funcionamiento y dictamen"],
  ["AU1.7", "El legajo de auditoría"], ["AU2.1", "Especialidades y tipos de auditoría"],
  ["AU2.2", "Conocer el negocio por auditar"], ["AU3.1", "Riesgo de auditoría y matriz de riesgos"],
  ["AU3.2", "Control por ciclos, hallazgos y sistemas del mercado"], ["AU4.1", "El accionar del auditor: valentía, Contraloría y nuevos escenarios"],
  ["AU5.1", "Seguridad empresarial y salud ocupacional"]
];
let AP_REG = null;
async function leerAperturas() {
  try {
    const r = await fetch(AP_URL + "?select=id,contenido_actividad&contenido_actividad->>estrategia=eq.aperturas_auditoria&order=id.asc&limit=1", { headers: AP_H });
    const d = await r.json(); AP_REG = (d || [])[0] || null;
  } catch (e) { AP_REG = null; }
  const c = (AP_REG && AP_REG.contenido_actividad) || {};
  return { ...c, nia: c.nia || [], mision: c.mision || [], clases: c.clases || [], curso: c.curso || [], ge: c.ge || [] };
}
async function guardarAperturas(A) {
  // Se conservan todas las claves (nia, mision, clases, curso, ge…) para que ninguna página borre las de otra.
  const prev = (AP_REG && AP_REG.contenido_actividad) || {};
  const C = { ...prev, ...A, estrategia: "aperturas_auditoria", actualizado: new Date().toISOString() };
  let r;
  if (AP_REG) r = await fetch(AP_URL + "?id=eq." + AP_REG.id, { method: "PATCH", headers: { ...AP_H, Prefer: "return=representation" }, body: JSON.stringify({ contenido_actividad: C }) });
  else r = await fetch(AP_URL, { method: "POST", headers: { ...AP_H, Prefer: "return=representation" }, body: JSON.stringify({ titulo: "Aperturas de Auditoría (registro del profe, no borrar)", tipo_actividad: "rubrica_directa", habilitado: false, contenido_actividad: C }) });
  if (!r.ok) throw new Error("No se pudo guardar (" + r.status + ")");
  const d = await r.json(); AP_REG = (d || [])[0] || AP_REG;
}

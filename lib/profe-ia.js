// IA del profesor (plataforma 2027). Se llama por /api/profe-ia (reescrito a /api/ia?fn=profe-ia).
// Acciones (POST {accion, ...}):
//  · asistente       → conversación con el asistente; recibe el contexto de la pantalla y de la sección.
//  · generar_items   → ítems nuevos para el banco de ítems (pruebas MEP), con respuesta y justificación.
//  · sugerir_niveles → propone el nivel (0-3) de un indicador para cada estudiante, con su justificación.
//                      Nada se guarda: el docente aprueba o cambia cada propuesta en la plataforma.
//  · traducir        → traduce avisos para las familias.
//  · alertas         → explica la lista de estudiantes en riesgo y sugiere acciones concretas.
const MODELO = "claude-sonnet-5-5";
const corto = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);
function extraerJson(t) {
  let s = String(t || "").trim().replace(/^```(json)?/i, "").replace(/```$/, "").trim();
  const ia = s.indexOf("["), io = s.indexOf("{");
  const abre = ia !== -1 && (io === -1 || ia < io) ? "[" : "{", cierra = abre === "[" ? "]" : "}";
  const a = s.indexOf(abre), b = s.lastIndexOf(cierra);
  if (a !== -1 && b > a) s = s.slice(a, b + 1);
  return JSON.parse(s);
}
const REGLAS_MEP = `Marco: Reglamento de Evaluación de los Aprendizajes (Decreto 45509-MEP) y lineamientos de la DDC/DEVA del MEP de Costa Rica. Educación Técnica Profesional, especialidad de Contabilidad, CTP Mercedes Norte. Componentes de la nota: Trabajo cotidiano, Tareas, Proyectos, Pruebas y Asistencia. Instrumentos con niveles Inicial (1), Intermedio (2) y Avanzado (3); 0 = sin evidencia. Las pruebas se califican con puntos reales, no con la escala 0-3, y no son indicadores. La nota anual es 50 % I Período + 50 % II Período. Escribí en español de Costa Rica, claro y breve.`;

async function llamar(apiKey, { sistema, mensajes, max }) {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: MODELO, max_tokens: max || 3000, system: sistema, messages: mensajes })
  });
  const d = await r.json();
  if (!r.ok) {
    const e = new Error((d && d.error && d.error.message) || "Error de la IA.");
    e.codigo = r.status === 429 || r.status >= 500 ? 503 : 502; throw e;
  }
  return (d.content || []).map(x => x.text || "").join("").trim();
}

const ACCIONES = {
  async asistente(b, key) {
    const msgs = (Array.isArray(b.mensajes) ? b.mensajes : []).slice(-16)
      .map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: corto(m.content, 6000) }))
      .filter(m => m.content);
    while (msgs.length && msgs[0].role !== "user") msgs.shift();
    if (!msgs.length) throw new Error("Escriba qué necesita.");
    const sistema = `Sos el asistente del profesor ${corto(b.docente, 80) || ""} dentro de su plataforma de aula «Tu Aula Fácil». Ayudás con planeamiento, ítems de prueba, rúbricas e instrumentos, retroalimentación, mensajes a familias, análisis de notas y asistencia, y explicaciones de Contabilidad.
${REGLAS_MEP}
Reglas: usá solo los datos del contexto; si falta un dato, decilo y no lo inventés. Los indicadores se redactan con verbo + contenido + condición. Cuando propongás instrumentos, poné descriptores observables para Inicial, Intermedio y Avanzado. No cambiás datos de la plataforma: das propuestas que el profesor copia o aplica. Respuestas cortas y ordenadas; usá listas o tablas en Markdown cuando ayuden.
CONTEXTO DE LA PLATAFORMA (datos reales del profesor):
${corto(b.contexto, 12000) || "(sin contexto)"}`;
    return { texto: await llamar(key, { sistema, mensajes: msgs, max: 3500 }) };
  },

  async generar_items(b, key) {
    const n = Math.min(15, Math.max(1, Number(b.cantidad) || 5));
    const tipos = { seleccion: "selección única con 4 opciones (A-D)", verdadero_falso: "falso o verdadero", respuesta_corta: "respuesta corta", desarrollo: "desarrollo (pregunta abierta)", resolucion: "resolución de un caso o ejercicio contable" };
    const tipo = tipos[b.tipo] ? b.tipo : "seleccion";
    const evitar = (Array.isArray(b.existentes) ? b.existentes : []).slice(0, 40).map(x => "- " + corto(x, 160)).join("\n");
    const prompt = `Redactá ${n} ítems de tipo ${tipos[tipo]} para una prueba escrita del MEP.
${REGLAS_MEP}
Materia: ${corto(b.materia, 80)} · Tema: ${corto(b.tema, 200)}
${b.ra ? "Resultado de aprendizaje: " + corto(b.ra, 600) : ""}
${b.saberes ? "Saberes esenciales: " + corto(b.saberes, 1200) : ""}
Nivel cognitivo: ${corto(b.nivel || "mezcla de conocimiento, aplicación y razonamiento", 60)} · Dificultad: ${corto(b.dificultad || "media", 20)}
${b.indicaciones ? "Indicaciones del docente: " + corto(b.indicaciones, 600) : ""}
${evitar ? "No repitás estos ítems que ya están en el banco:\n" + evitar : ""}
Reglas de redacción (lineamientos de pruebas del MEP): enunciado claro y completo, sin negaciones dobles, sin pistas gramaticales; en selección única, una sola respuesta correcta y distractores plausibles del mismo largo; datos contables y montos en colones (₡) coherentes con la normativa de Costa Rica; en desarrollo o resolución, la respuesta es la solución esperada con los pasos y los puntos se reparten por criterio.
Respondé SOLO con un arreglo JSON, sin texto alrededor, con objetos así:
{"enunciado":"…","opciones":["…","…","…","…"],"respuesta":"texto de la respuesta correcta (en selección, la letra y el texto)","justificacion":"por qué es correcta","nivel_cognitivo":"conocimiento|aplicacion|razonamiento","dificultad":"facil|media|dificil","puntos":1}
En los tipos sin opciones, "opciones" va vacío.`;
    const t = await llamar(key, { sistema: "Sos especialista en evaluación de aprendizajes del MEP de Costa Rica y docente de Contabilidad.", mensajes: [{ role: "user", content: prompt }], max: 6000 });
    let items = [];
    try { items = extraerJson(t); } catch (e) { throw Object.assign(new Error("La IA no devolvió los ítems en el formato esperado. Intente de nuevo."), { codigo: 502 }); }
    items = (Array.isArray(items) ? items : []).slice(0, n).map(x => ({
      tipo, enunciado: corto(x.enunciado, 2000), opciones: (Array.isArray(x.opciones) ? x.opciones : []).map(o => corto(o, 400)).slice(0, 6),
      respuesta: corto(x.respuesta, 2000), justificacion: corto(x.justificacion, 1200),
      nivel_cognitivo: ["conocimiento", "aplicacion", "razonamiento"].includes(x.nivel_cognitivo) ? x.nivel_cognitivo : "conocimiento",
      dificultad: ["facil", "media", "dificil"].includes(x.dificultad) ? x.dificultad : "media",
      puntos: Math.min(20, Math.max(1, Number(x.puntos) || 1))
    })).filter(x => x.enunciado);
    if (!items.length) throw Object.assign(new Error("La IA no devolvió ítems. Intente de nuevo."), { codigo: 502 });
    return { items };
  },

  async sugerir_niveles(b, key) {
    const ind = b.indicador || {};
    const niveles = (Array.isArray(ind.niveles) ? ind.niveles : []).map(n => `- ${corto(n.nivel, 20)} (${Number(n.puntaje)}): ${corto(n.descripcion, 500)}`).join("\n");
    const ests = (Array.isArray(b.estudiantes) ? b.estudiantes : []).slice(0, 45);
    if (!ests.length) throw new Error("No hay evidencias para revisar.");
    const lista = ests.map((e, i) => `### E${i + 1} (id ${corto(e.id, 20)})\n${corto(e.evidencia, 2500) || "(sin evidencia registrada)"}`).join("\n\n");
    const prompt = `Proponé el nivel de desempeño de cada estudiante en este indicador. El profesor revisa y decide; vos solo proponés.
${REGLAS_MEP}
INDICADOR: ${corto(ind.descripcion, 600)}
${niveles ? "DESCRIPTORES DEL INSTRUMENTO:\n" + niveles : "Descriptores generales: 1 Inicial = lo logra en forma parcial y con errores importantes; 2 Intermedio = lo logra con algunos errores; 3 Avanzado = lo logra de forma completa y correcta."}
${b.observaciones ? "Observaciones del docente para todo el grupo: " + corto(b.observaciones, 800) : ""}
Reglas: basate SOLO en la evidencia; si no hay evidencia suficiente, nivel 0 y decilo. La justificación cita lo que se observa (máximo 2 oraciones) y señala qué le falta para subir de nivel.
EVIDENCIAS:
${lista}
Respondé SOLO con un arreglo JSON: [{"id":"…","nivel":0-3,"justificacion":"…"}]`;
    const t = await llamar(key, { sistema: "Sos evaluador de aprendizajes del MEP, justo y preciso.", mensajes: [{ role: "user", content: prompt }], max: 6000 });
    let r = [];
    try { r = extraerJson(t); } catch (e) { throw Object.assign(new Error("La IA no devolvió las propuestas en el formato esperado. Intente de nuevo."), { codigo: 502 }); }
    const ids = new Set(ests.map(e => String(e.id)));
    return { propuestas: (Array.isArray(r) ? r : []).filter(x => ids.has(String(x.id))).map(x => ({ id: String(x.id), nivel: Math.min(3, Math.max(0, Math.round(Number(x.nivel) || 0))), justificacion: corto(x.justificacion, 600) })) };
  },

  async traducir(b, key) {
    const idiomas = { en: "inglés", fr: "francés", pt: "portugués", zh: "chino mandarín (simplificado)", it: "italiano", de: "alemán", ht: "criollo haitiano", ar: "árabe", es: "español de Costa Rica" };
    const idioma = idiomas[b.idioma] || corto(b.idioma, 30);
    const textos = (Array.isArray(b.textos) ? b.textos : []).slice(0, 40).map(x => corto(x, 2500));
    if (!textos.length || !idioma) throw new Error("Nada que traducir.");
    const t = await llamar(key, { sistema: "Sos traductor profesional para comunicaciones entre un colegio y las familias. Conservá nombres propios, fechas, montos y siglas (MEP, CTP).", mensajes: [{ role: "user", content: `Traducí cada texto al ${idioma}. Respondé SOLO con un arreglo JSON de cadenas, en el mismo orden y con la misma cantidad (${textos.length}).\n\n${JSON.stringify(textos)}` }], max: 6000 });
    let r = [];
    try { r = extraerJson(t); } catch (e) { throw Object.assign(new Error("No se pudo traducir. Intente de nuevo."), { codigo: 502 }); }
    if (!Array.isArray(r) || r.length !== textos.length) throw Object.assign(new Error("La traducción vino incompleta. Intente de nuevo."), { codigo: 502 });
    return { textos: r.map(x => corto(x, 4000)) };
  },

  // Plan de evaluación de un período, formulado con IA. El docente lo revisa y escoge qué guardar.
  async plan_evaluacion(b, key) {
    const RA = (Array.isArray(b.ras) ? b.ras : []).slice(0, 10);
    if (!RA.length) throw new Error("Escoja al menos un resultado de aprendizaje.");
    const comp = (Array.isArray(b.componentes) ? b.componentes : []).map(c => `${corto(c.nombre, 30)} ${Number(c.porcentaje) || 0} %`).join(", ");
    const pctPr = Number(b.porcentajePruebas) || 0, o = b.opciones || {};
    const nolec = (Array.isArray(b.noLectivo) ? b.noLectivo : []).slice(0, 12).map(n => `${n.inicio} a ${n.fin} (${corto(n.descripcion || n.tipo, 40)})`).join("; ");
    const prompt = `Formulá el plan de evaluación sumativa de un período para esta subárea de Educación Técnica Profesional.
${REGLAS_MEP}
Materia: ${corto(b.materia, 80)} · Sección ${corto(b.seccion, 10)} · ${corto(b.periodo, 40)}: del ${corto(b.inicio, 10)} al ${corto(b.fin, 10)}.
Componentes y porcentajes: ${comp}.
RESULTADOS DE APRENDIZAJE DEL PROGRAMA (usá el id tal cual):
${RA.map(r => `- id ${Number(r.id)} · Unidad ${corto(r.unidad, 30)}: ${corto(r.resultado, 500)}${r.saberes ? `\n  Saberes: ${corto(r.saberes, 700)}` : ""}`).join("\n")}
${(Array.isArray(b.existentes) && b.existentes.length) ? "Ya existen estos indicadores (no los repitás):\n" + b.existentes.slice(0, 40).map(x => "- " + corto(x, 160)).join("\n") : ""}
Qué incluir:
- Trabajo cotidiano: ${Math.min(3, Math.max(1, Number(o.tcPorRA) || 2))} indicador(es) por cada RA.
- Tareas: ${Math.min(6, Math.max(0, Number(o.tareas) || 0))} en total (trabajos cortos para reforzar, fuera del horario lectivo).
- Proyectos: ${o.proyecto ? "un proyecto del período con 2 o 3 indicadores (nombrá el proyecto al inicio de cada indicador entre corchetes)" : "ninguno"}.
- Pruebas: ${Math.min(3, Math.max(0, Number(o.pruebas) || 0))}, cuyos valores (peso) sumen exactamente ${pctPr} %. Las pruebas NO llevan RA ni niveles.
Reglas:
- Cada indicador se deriva de un RA: verbo en tercera persona + contenido + condición.
- Cada indicador lleva tres descriptores observables y distintos entre sí: Inicial (1), Intermedio (2) y Avanzado (3).
- Instrumento: "escala" (escala de desempeño), "rubrica" o "cotejo" (lista de cotejo), el que mejor calce.
- Fechas dentro del período, distribuidas en orden según los RA, en días lectivos (lunes a viernes).${nolec ? ` Ninguna tarea ni prueba en estas fechas: ${nolec}.` : ""}
- Las pruebas, en las últimas semanas del período o después de varios RA.
${o.indicaciones ? "Indicaciones del docente: " + corto(o.indicaciones, 600) : ""}
Respondé SOLO con un arreglo JSON, sin texto alrededor. Cada elemento:
{"categoria":"Trabajo cotidiano|Tareas|Proyectos|Pruebas","resultado_id":123 o null,"descripcion":"indicador o nombre de la prueba","instrumento":"escala|rubrica|cotejo|null","inicial":"…","intermedio":"…","avanzado":"…","fecha":"AAAA-MM-DD","puntos":null o total de puntos de la prueba,"peso":null o % de la prueba}`;
    const t = await llamar(key, { sistema: "Sos especialista en evaluación de los aprendizajes del MEP de Costa Rica (DEVA) y docente de Contabilidad en un CTP.", mensajes: [{ role: "user", content: prompt }], max: 12000 });
    let L = [];
    try { L = extraerJson(t); } catch (e) { throw Object.assign(new Error("La IA no devolvió el plan en el formato esperado. Intente de nuevo."), { codigo: 502 }); }
    const ids = new Set(RA.map(r => Number(r.id))), cats = ["Trabajo cotidiano", "Tareas", "Proyectos", "Pruebas"];
    const fecha = f => /^\d{4}-\d{2}-\d{2}$/.test(String(f || "")) ? f : null;
    const items = (Array.isArray(L) ? L : []).filter(x => cats.includes(x.categoria) && x.descripcion).slice(0, 60).map(x => x.categoria === "Pruebas"
      ? { categoria: "Pruebas", descripcion: corto(x.descripcion, 120), fecha: fecha(x.fecha), puntos: Math.max(1, Math.round(Number(x.puntos) || 40)), peso: Math.max(1, Number(x.peso) || 0) }
      : { categoria: x.categoria, resultado_id: ids.has(Number(x.resultado_id)) ? Number(x.resultado_id) : null, descripcion: corto(x.descripcion, 500), instrumento: ["escala", "rubrica", "cotejo"].includes(x.instrumento) ? x.instrumento : "escala",
          inicial: corto(x.inicial, 400), intermedio: corto(x.intermedio, 400), avanzado: corto(x.avanzado, 400), fecha: fecha(x.fecha) });
    if (!items.length) throw Object.assign(new Error("La IA no devolvió evaluaciones. Intente de nuevo."), { codigo: 502 });
    return { items };
  },

  // Retroalimentación por estudiante de un indicador de trabajo cotidiano: qué está fallando y cómo mejorar.
  async retroalimentacion(b, key) {
    const ind = b.indicador || {}, ests = (Array.isArray(b.estudiantes) ? b.estudiantes : []).slice(0, 15);
    if (!ests.length) throw new Error("Escoja al menos un estudiante.");
    const niveles = (Array.isArray(ind.niveles) ? ind.niveles : []).map(n => `- ${Number(n.puntaje)} · ${corto(n.nivel, 20)}: ${corto(n.descripcion, 400)}`).join("\n");
    const prompt = `Redactá una retroalimentación formativa, individual, para cada estudiante en este indicador de trabajo cotidiano.
${REGLAS_MEP}
Materia: ${corto(b.materia, 80)} · Sección ${corto(b.seccion, 10)}
Resultado de aprendizaje: ${corto(ind.ra, 500)}
Indicador: ${corto(ind.descripcion, 500)}
Descriptores del instrumento:
${niveles || "- 1 Inicial · 2 Intermedio · 3 Avanzado"}
Para cada estudiante: nivel obtenido (0 = sin evidencia), sus evidencias y lo que observó el docente.
Reglas: basate en el nivel, en la distancia con el descriptor del nivel siguiente y en las evidencias; si no hay evidencia, decilo con respeto y pedí que la presente. Hablale al estudiante de usted, con tono respetuoso y motivador, sin juzgar a la persona. Sé concreto con Contabilidad (cuentas, asientos, cálculos, normativa). No inventés datos que no estén.
ESTUDIANTES:
${ests.map(e => `- id ${corto(e.id, 20)} · ${corto(e.nombre, 40)} · nivel ${e.nivel == null ? "sin calificar" : Number(e.nivel)}${e.evidencia ? " · evidencias: " + corto(e.evidencia, 600) : ""}${e.observacion ? " · observación del docente: " + corto(e.observacion, 500) : ""}`).join("\n")}
Respondé SOLO con un arreglo JSON: [{"id":"…","fallas":["lo que está fallando (2 a 4 puntos, concretos)"],"mejorar":["acciones para mejorar (2 a 4 pasos concretos)"],"mensaje":"una o dos oraciones de cierre motivador"}]. Si el nivel es 3, en "fallas" poné lo que aún puede pulir.`;
    const t = await llamar(key, { sistema: "Sos docente de Contabilidad de un CTP del MEP y das retroalimentación formativa clara y respetuosa.", mensajes: [{ role: "user", content: prompt }], max: 7000 });
    let r = [];
    try { r = extraerJson(t); } catch (e) { throw Object.assign(new Error("La IA no devolvió la retroalimentación en el formato esperado. Intente de nuevo."), { codigo: 502 }); }
    const ids = new Set(ests.map(e => String(e.id))), lista = v => (Array.isArray(v) ? v : [v]).map(x => corto(x, 400)).filter(Boolean).slice(0, 5);
    return { retro: (Array.isArray(r) ? r : []).filter(x => ids.has(String(x.id))).map(x => ({ id: String(x.id), fallas: lista(x.fallas), mejorar: lista(x.mejorar), mensaje: corto(x.mensaje, 500) })) };
  },

  async alertas(b, key) {
    const L = (Array.isArray(b.estudiantes) ? b.estudiantes : []).slice(0, 40);
    if (!L.length) return { texto: "No hay estudiantes en riesgo en este momento." };
    const prompt = `Estos estudiantes aparecen en la alerta temprana de la plataforma. Para cada uno, en una línea, decí la causa principal y una acción concreta que el profesor puede hacer esta semana (MEP: comunicación con la familia, plan de apoyo, trabajo de recuperación con indicadores pendientes, referencia a orientación si hay muchas ausencias). Al final, 2-3 acciones para todo el grupo. Formato Markdown breve.
${REGLAS_MEP}
DATOS:
${L.map(e => "- " + corto(JSON.stringify(e), 500)).join("\n")}`;
    return { texto: await llamar(key, { sistema: "Sos asesor pedagógico del MEP.", mensajes: [{ role: "user", content: prompt }], max: 2500 }) };
  }
};

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).json({ error: "Método no permitido." }); return; }
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) { res.status(500).json({ error: "Falta configurar la clave de la IA (ANTHROPIC_API_KEY) en el servidor." }); return; }
  let b = req.body; if (typeof b === "string") { try { b = JSON.parse(b); } catch { b = {}; } } b = b || {};
  const f = ACCIONES[b.accion];
  if (!f) { res.status(400).json({ error: "Acción desconocida." }); return; }
  try { res.status(200).json(await f(b, apiKey)); }
  catch (e) { res.status(e.codigo || 400).json({ error: e.message || "Error", reintentar: e.codigo === 503 }); }
};
module.exports.extraerJson = extraerJson;

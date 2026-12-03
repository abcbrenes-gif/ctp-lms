// Plataforma 2027 · Herramientas nuevas del profesor (estudio de mercado, nov. 2026):
//  #/asistente      ✨ Asistente IA del profe (y botón flotante en todas las pantallas)
//  #/alertas        ⚠️ Alerta temprana de estudiantes en riesgo
//  #/banco          🗃️ Banco de ítems MEP (con IA) y armado de pruebas con tabla de especificaciones
//  #/calificar-ia   🤖 Calificación asistida: la IA propone el nivel 0-3 y el profesor aprueba
//  #/portafolio     📂 Portafolio de evidencias del estudiante
//  #/insignias      🏅 Insignias y logros (automáticas y del profesor)
//  #/avisos-celular 📱 Avisos al celular de las familias (con traducción)
// Estudiante: #/mi-portafolio (sus evidencias e insignias).
// Nada de esto cambia notas existentes sin que el profesor lo confirme en pantalla.

const esc27 = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const nom27 = e => e ? `${e.apellido1 || ""} ${e.apellido2 || ""}, ${e.nombre || ""}`.replace(/\s+/g, " ").trim() : "";
const hoy27 = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/Costa_Rica" });
const r1 = n => Math.round((+n || 0) * 10) / 10;

async function api27(fn, body) {
  const r = await fetch("/api/" + fn, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({ error: "El servidor no respondió. Intente de nuevo." }));
  if (!r.ok) throw new Error(j.error || "Error");
  return j;
}
// Lee todas las filas (Supabase entrega de 1000 en 1000).
async function todas27(fab) {
  const out = [];
  for (let o = 0; ; o += 1000) {
    const { data, error } = await fab().range(o, o + 999);
    if (error) throw error;
    out.push(...(data || []));
    if (!data || data.length < 1000) return out;
  }
}
// Markdown sencillo para las respuestas de la IA (títulos, negrita, listas, tablas, código).
function md27(t) {
  const L = esc27(t).split(/\r?\n/), out = []; let lista = null, tabla = null;
  const inl = s => s.replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<i>$2</i>");
  const cerrar = () => { if (lista) { out.push(`</${lista}>`); lista = null; } if (tabla) { out.push("</tbody></table></div>"); tabla = null; } };
  for (const l of L) {
    const s = l.trim();
    if (/^\|.*\|$/.test(s)) {
      const celdas = s.slice(1, -1).split("|").map(c => inl(c.trim()));
      if (celdas.every(c => /^:?-{2,}:?$/.test(c))) continue;
      if (!tabla) { cerrar(); out.push(`<div class="t27-scroll"><table class="t27"><thead><tr>${celdas.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>`); tabla = 1; }
      else out.push(`<tr>${celdas.map(c => `<td>${c}</td>`).join("")}</tr>`);
      continue;
    }
    if (tabla) { out.push("</tbody></table></div>"); tabla = null; }
    let m;
    if ((m = s.match(/^(#{1,4})\s+(.*)$/))) { cerrar(); out.push(`<h${Math.min(4, m[1].length + 2)}>${inl(m[2])}</h${Math.min(4, m[1].length + 2)}>`); continue; }
    if ((m = s.match(/^[-*•]\s+(.*)$/))) { if (lista !== "ul") { cerrar(); out.push("<ul>"); lista = "ul"; } out.push(`<li>${inl(m[1])}</li>`); continue; }
    if ((m = s.match(/^\d+[.)]\s+(.*)$/))) { if (lista !== "ol") { cerrar(); out.push("<ol>"); lista = "ol"; } out.push(`<li>${inl(m[1])}</li>`); continue; }
    cerrar();
    if (s) out.push(`<p>${inl(s)}</p>`);
  }
  cerrar();
  return out.join("");
}
function toast27(t, malo) {
  const d = document.createElement("div"); d.className = "toast27" + (malo ? " malo" : ""); d.textContent = t;
  document.body.appendChild(d); setTimeout(() => d.remove(), 4200);
}
function modal27(titulo, html, ancho) {
  const f = document.createElement("div"); f.className = "m27-fondo";
  f.innerHTML = `<div class="m27" style="max-width:${ancho || 640}px"><div class="m27-cab"><b>${titulo}</b><button type="button" class="m27-x" aria-label="Cerrar">✕</button></div><div class="m27-cuerpo">${html}</div></div>`;
  document.body.appendChild(f);
  const cerrar = () => f.remove();
  f.querySelector(".m27-x").onclick = cerrar;
  f.addEventListener("click", e => { if (e.target === f) cerrar(); });
  return { el: f.querySelector(".m27-cuerpo"), cerrar };
}
function cab27(titulo, sub) {
  return `${topbar()}<div class="wrap p27"><div class="p27-cab"><div><h1>${titulo}</h1>${sub ? `<p>${sub}</p>` : ""}</div></div>`;
}
let MATERIAS27 = null;
async function materias27() {
  if (MATERIAS27) return MATERIAS27;
  const { data } = await sb.from("materias").select("id,nombre,nombre_corto,seccion,color").order("seccion");
  return (MATERIAS27 = data || []);
}
const optMaterias27 = (L, sel, todas) => (todas ? `<option value="">Todas mis secciones</option>` : "") + L.map(m => `<option value="${m.id}" ${String(sel) === String(m.id) ? "selected" : ""}>${esc27(m.seccion)} · ${esc27(String(m.nombre || "").trim())}</option>`).join("");

// ═════════════ Datos de una materia: nota en curso, asistencia, ingresos y entregas ═════════════
// La nota se calcula como en la plataforma: cada componente evaluado aporta según su porcentaje
// (indicadores sobre su puntaje máximo, pruebas por su peso, asistencia según el REA).
const PESO_AUS27 = { ausente_injustificada: 1, tardia_leve: 0.5, tardia_grave: 1 };
async function datosMateria27(mid) {
  mid = Number(mid);
  const [{ data: em }, { data: inds }, { data: cats }, { data: aj }, { data: lecs }, { data: tareas }] = await Promise.all([
    sb.from("estudiante_materias").select("estudiante_id").eq("materia_id", mid),
    sb.from("indicadores").select("id,categoria,letra,descripcion,puntaje_maximo,peso_prueba,fecha_evaluacion").eq("materia_id", mid),
    sb.from("rubrica_categorias").select("nombre,porcentaje"),
    sb.from("trabajos_cotidianos").select("contenido_actividad").eq("contenido_actividad->>estrategia", "ajustes_nota").order("id").limit(1),
    sb.from("lecciones").select("id").eq("materia_id", mid),
    sb.from("entregas_tareas").select("id,titulo,fecha_limite").eq("materia_id", mid).eq("visible", true)]);
  const ids = (em || []).map(x => x.estudiante_id);
  const { data: ests } = ids.length ? await sb.from("estudiantes").select("id,nombre,apellido1,apellido2,seccion").in("id", ids) : { data: [] };
  const I = inds || [], iIds = I.map(i => i.id), lIds = (lecs || []).map(l => l.id), tIds = (tareas || []).map(t => t.id);
  const desde = new Date(Date.now() - 60 * 864e5).toISOString();
  const [cal, asis, bit, ent] = await Promise.all([
    iIds.length ? todas27(() => sb.from("calificaciones_indicador").select("indicador_id,estudiante_id,puntaje_obtenido").in("indicador_id", iIds).order("id")) : [],
    lIds.length ? todas27(() => sb.from("asistencia_lecciones").select("leccion_id,estudiante_id,fecha,estado").in("leccion_id", lIds).order("id")) : [],
    ids.length ? todas27(() => sb.from("bitacora_ingresos").select("estudiante_id,fecha,modulo").in("estudiante_id", ids).gte("fecha", desde).order("id")) : [],
    tIds.length ? todas27(() => sb.from("entregas_estudiantes").select("tarea_id,estudiante_id,entregado_en").in("tarea_id", tIds).order("id")) : []]);
  const A = ((aj || [])[0] || {}).contenido_actividad || {}, J = A.justificados || {};
  const nota = {}; cal.forEach(c => { (nota[c.estudiante_id] = nota[c.estudiante_id] || {})[c.indicador_id] = Number(c.puntaje_obtenido); });
  const impartidas = new Set(asis.map(a => a.leccion_id + "|" + a.fecha)).size;
  const ahora = Date.now();
  const filas = (ests || []).map(e => {
    const N = nota[e.id] || {};
    let aporte = 0, pctEval = 0, academico = false; const comps = {};
    (cats || []).forEach(c => {
      const pct = Number(c.porcentaje) || 0; let n = null;
      if (c.nombre === "Pruebas") {
        const L = I.filter(i => i.categoria === "Pruebas" && i.peso_prueba != null && Number(i.puntaje_maximo) > 0 && N[i.id] != null);
        const pesos = L.reduce((a, i) => a + Number(i.peso_prueba), 0);
        if (pesos) { const ap = L.reduce((a, i) => a + N[i.id] / Number(i.puntaje_maximo) * Number(i.peso_prueba), 0); comps[c.nombre] = r1(ap / pesos * 100); aporte += ap; pctEval += pesos; academico = true; }
        else comps[c.nombre] = null;
        return; // cada prueba aporta según su propio valor
      } else if (c.nombre === "Asistencia") {
        if (impartidas) { const aus = asis.filter(a => a.estudiante_id === e.id).reduce((s, a) => s + (PESO_AUS27[a.estado] || 0), 0); n = Math.max(0, (1 - aus / impartidas) * 100); }
      } else {
        const L = I.filter(i => i.categoria === c.nombre && N[i.id] != null && !J[`${e.id}|${i.id}`]);
        const max = L.reduce((a, i) => a + Number(i.puntaje_maximo), 0);
        if (max) n = L.reduce((a, i) => a + N[i.id], 0) / max * 100;
      }
      comps[c.nombre] = n == null ? null : r1(n);
      if (n != null) { aporte += n * pct / 100; pctEval += pct; if (c.nombre !== "Asistencia") academico = true; }
    });
    const ausIn = asis.filter(a => a.estudiante_id === e.id && a.estado === "ausente_injustificada").length;
    const tard = asis.filter(a => a.estudiante_id === e.id && /^tardia/.test(a.estado)).length;
    const misBit = bit.filter(b => b.estudiante_id === e.id);
    const ult = misBit.reduce((m, b) => Math.max(m, new Date(b.fecha).getTime()), 0);
    const diasSin = ult ? Math.floor((ahora - ult) / 864e5) : null;
    const misEnt = new Set(ent.filter(x => x.estudiante_id === e.id).map(x => x.tarea_id));
    const atrasadas = (tareas || []).filter(t => t.fecha_limite && new Date(t.fecha_limite).getTime() < ahora && !misEnt.has(t.id));
    const bajos = I.filter(i => i.categoria !== "Pruebas" && N[i.id] != null && Number(i.puntaje_maximo) > 0 && N[i.id] / Number(i.puntaje_maximo) <= 1 / 3);
    return { est: e, nota: pctEval && academico ? r1(aporte / pctEval * 100) : null, comps, ausIn, tard, diasSin, ingresos: misBit.length,
      diasIngreso: new Set(misBit.map(b => String(b.fecha).slice(0, 10))).size, modulos: misBit.filter(b => b.modulo && b.modulo !== "plataforma").length,
      atrasadas: atrasadas.map(t => t.titulo), entregadasATiempo: (tareas || []).filter(t => ent.some(x => x.estudiante_id === e.id && x.tarea_id === t.id && (!t.fecha_limite || new Date(x.entregado_en) <= new Date(t.fecha_limite)))).length,
      totalTareas: (tareas || []).length, bajos: bajos.map(i => (i.letra ? i.letra + ". " : "") + i.descripcion),
      avanzados: I.filter(i => i.categoria !== "Pruebas" && N[i.id] != null && Number(i.puntaje_maximo) > 0 && N[i.id] >= Number(i.puntaje_maximo)).length };
  });
  filas.forEach(f => {
    const motivos = [];
    if (f.nota != null && f.nota < 70) motivos.push(`Nota en curso ${f.nota}`);
    if (f.ausIn >= 3) motivos.push(`${f.ausIn} ausencias injustificadas`);
    if (f.diasSin != null && f.diasSin >= 7) motivos.push(`${f.diasSin} días sin entrar`);
    if (f.diasSin == null && bit.length) motivos.push("No ha entrado en 60 días");
    if (f.atrasadas.length) motivos.push(`${f.atrasadas.length} entrega${f.atrasadas.length > 1 ? "s" : ""} sin hacer`);
    if (f.bajos.length >= 2) motivos.push(`${f.bajos.length} indicadores en Inicial o sin evidencia`);
    f.motivos = motivos;
    f.riesgo = !motivos.length ? "bien" : (f.nota != null && f.nota < 65) || motivos.length >= 3 || f.ausIn >= 5 ? "alto" : "medio";
  });
  const orden = { alto: 0, medio: 1, bien: 2 };
  filas.sort((a, b) => orden[a.riesgo] - orden[b.riesgo] || (a.nota ?? 101) - (b.nota ?? 101));
  return { mid, filas, indicadores: I, impartidas };
}
async function riesgoTodas27() {
  const M = await materias27(), out = [];
  for (const m of M) { const d = await datosMateria27(m.id); d.filas.forEach(f => out.push({ ...f, materia: m })); }
  return out;
}

// ═════════════ ⚠️ Alerta temprana ═════════════
async function renderAlertas27() {
  const M = await materias27();
  const sel = sessionStorage.getItem("al27_m") || "";
  app.innerHTML = cab27("⚠️ Alerta temprana", "Estudiantes que necesitan atención: nota en curso bajo 70, 3 ausencias injustificadas o más, 7 días sin entrar, entregas vencidas o indicadores en Inicial.") + `
    <div class="p27-barra"><label>Sección <select id="al-m">${optMaterias27(M, sel, true)}</select></label>
      <button class="btn" id="al-ia">✨ Analizar con IA</button><a class="btn secondary" href="#/avisos-celular">📱 Avisos al celular</a></div>
    <div id="al-res" class="p27-ia" hidden></div><div id="al-cuerpo"><p class="p27-mut">Calculando…</p></div></div>`;
  bindTopbar();
  document.getElementById("al-m").onchange = e => { sessionStorage.setItem("al27_m", e.target.value); renderAlertas27(); };
  let filas = [];
  try { filas = sel ? (await datosMateria27(sel)).filas.map(f => ({ ...f, materia: M.find(m => String(m.id) === sel) })) : await riesgoTodas27(); }
  catch (e) { document.getElementById("al-cuerpo").innerHTML = `<p class="p27-mal">No se pudieron leer los datos: ${esc27(e.message)}</p>`; return; }
  const n = k => filas.filter(f => f.riesgo === k).length;
  const pill = f => `<span class="r27 r27-${f.riesgo}">${f.riesgo === "alto" ? "Riesgo alto" : f.riesgo === "medio" ? "Atención" : "Al día"}</span>`;
  document.getElementById("al-cuerpo").innerHTML = `
    <div class="p27-kpis"><div class="b-c"><div class="b-m">Riesgo alto</div><div class="b-n" style="color:#c2410c">${n("alto")}</div></div>
      <div class="b-c"><div class="b-m">Atención</div><div class="b-n" style="color:#b45309">${n("medio")}</div></div>
      <div class="b-c"><div class="b-m">Al día</div><div class="b-n" style="color:#15803d">${n("bien")}</div></div></div>
    <div class="t27-scroll"><table class="t27"><thead><tr><th>Estudiante</th><th>Sección</th><th>Estado</th><th class="n">Nota en curso</th><th class="n">Ausencias inj.</th><th class="n">Días sin entrar</th><th>Por qué</th><th></th></tr></thead><tbody>
    ${filas.map(f => `<tr class="${f.riesgo === "bien" ? "t27-ok" : ""}"><td><a href="#/perfil/${encodeURIComponent(f.est.id)}">${esc27(nom27(f.est))}</a></td><td>${f.materia && f.materia.color ? `<span class="mt27-punto" style="background:${f.materia.color}"></span> ` : ""}${esc27(f.materia ? f.materia.seccion : f.est.seccion)}</td><td>${pill(f)}</td>
      <td class="n">${f.nota == null ? "—" : f.nota}</td><td class="n">${f.ausIn}${f.tard ? ` <small>+${f.tard} t.</small>` : ""}</td><td class="n">${f.diasSin == null ? "—" : f.diasSin}</td>
      <td><small>${esc27(f.motivos.join(" · ") || "—")}</small></td>
      <td>${f.riesgo !== "bien" ? `<button class="btn small secondary" data-av="${esc27(f.est.id)}" data-n="${esc27(nom27(f.est))}">📱 Avisar</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="8">No hay estudiantes en esta sección.</td></tr>`}
    </tbody></table></div>
    <p class="p27-mut">La nota en curso toma solo los componentes ya evaluados (igual que el portal de familias). Los ingresos se cuentan de los últimos 60 días.</p>`;
  document.querySelectorAll("[data-av]").forEach(b => b.onclick = () => modalAviso27({ para: b.dataset.av, paraNombre: b.dataset.n, titulo: "Seguimiento de " + b.dataset.n.split(",").pop().trim(), texto: "Le escribo para conversar sobre el avance de su hijo(a) en Contabilidad. Por favor revise el portal de familias o comuníquese conmigo." }));
  document.getElementById("al-ia").onclick = async () => {
    const caja = document.getElementById("al-res"); caja.hidden = false; caja.innerHTML = "<p>✨ Analizando…</p>";
    try {
      const L = filas.filter(f => f.riesgo !== "bien").map(f => ({ estudiante: nom27(f.est), seccion: f.materia ? f.materia.seccion : f.est.seccion, riesgo: f.riesgo, nota: f.nota, componentes: f.comps, ausencias: f.ausIn, tardias: f.tard, dias_sin_entrar: f.diasSin, entregas_sin_hacer: f.atrasadas, indicadores_bajos: f.bajos.slice(0, 5) }));
      const r = await api27("profe-ia", { accion: "alertas", estudiantes: L });
      caja.innerHTML = `<div class="p27-ia-cab">✨ Sugerencias de la IA <small>(revíselas: usted decide)</small></div>${md27(r.texto)}`;
    } catch (e) { caja.innerHTML = `<p class="p27-mal">${esc27(e.message)}</p>`; }
  };
}

// ═════════════ ✨ Asistente IA del profe ═════════════
const CHAT27 = "asistente27_hist";
const ATAJOS27 = [
  ["📝 10 ítems de prueba", "Redactá 10 ítems de selección única para una prueba MEP sobre "],
  ["📏 Rúbrica 1-3", "Hacé una rúbrica con niveles Inicial, Intermedio y Avanzado para el indicador: "],
  ["💬 Aviso a familias", "Redactá un aviso corto y amable para las familias sobre "],
  ["⚠️ Quién va en riesgo", "Con los datos de alerta temprana del contexto, decime quiénes necesitan apoyo y qué hago esta semana."],
  ["🧑‍🏫 Plan de clase", "Proponé una lección de 80 minutos (inicio, desarrollo y cierre) para el tema "],
  ["🧾 Retroalimentación", "Redactá una retroalimentación breve y motivadora para un estudiante que "]];
async function contexto27(mid) {
  const M = await materias27();
  let t = `Fecha: ${hoy27()}. Docente: ${session.nombre}. Pantalla actual: ${document.querySelector(".wrap h1")?.textContent || location.hash}.\nSecciones: ${M.map(m => `${m.seccion} = ${String(m.nombre).trim()} (materia_id ${m.id})`).join("; ")}.`;
  if (mid) {
    const m = M.find(x => String(x.id) === String(mid));
    try {
      const d = await datosMateria27(mid);
      t += `\n\nSECCIÓN ${m ? m.seccion : ""} · ${d.filas.length} estudiantes · ${d.impartidas} lecciones con asistencia.\nIndicadores (${d.indicadores.length}): ${d.indicadores.slice(0, 40).map(i => `[${i.categoria}] ${(i.letra ? i.letra + ". " : "")}${i.descripcion}`).join(" | ")}`;
      t += `\nAlerta temprana:\n` + d.filas.map(f => `- ${nom27(f.est)}: ${f.riesgo}; nota en curso ${f.nota ?? "sin datos"}; ausencias ${f.ausIn}; ${f.motivos.join(", ") || "al día"}`).join("\n");
      const { data: pr } = await sb.from("programa").select("unidad, resultados_aprendizaje(resultado,impartido)").eq("materia_id", mid);
      if (pr && pr.length) t += `\nPrograma de estudio:\n` + pr.map(p => `- Unidad ${p.unidad}: ` + (p.resultados_aprendizaje || []).map(r => `${r.resultado}${r.impartido ? " (impartido)" : ""}`).join(" / ")).join("\n");
    } catch (e) { t += "\n(No se pudieron leer los datos de la sección.)"; }
  }
  return t.slice(0, 12000);
}
function chatHTML27(id) {
  return `<div class="ch27" id="${id}"><div class="ch27-msgs"></div>
    <div class="ch27-atajos">${ATAJOS27.map(([t, p]) => `<button type="button" data-p="${esc27(p)}">${t}</button>`).join("")}</div>
    <form class="ch27-form"><textarea rows="2" placeholder="Pídale algo a la IA (Enter para enviar, Shift+Enter para otra línea)…"></textarea><button class="btn">Enviar</button></form>
    <div class="ch27-pie"><button type="button" class="ch27-nuevo">🧹 Nueva conversación</button><span>La IA propone; usted revisa antes de usar.</span></div></div>`;
}
function montarChat27(raiz, getMid) {
  const caja = raiz.querySelector(".ch27-msgs"), ta = raiz.querySelector("textarea");
  let H = []; try { H = JSON.parse(sessionStorage.getItem(CHAT27) || "[]"); } catch (e) {}
  const pintar = () => {
    caja.innerHTML = H.length ? H.map((m, i) => `<div class="ch27-m ${m.role}">${m.role === "user" ? esc27(m.content).replace(/\n/g, "<br>") : md27(m.content) + `<button type="button" class="ch27-copiar" data-i="${i}">📋 Copiar</button>`}</div>`).join("")
      : `<div class="ch27-vacio">👋 Hola, profe. Puedo hacer ítems, rúbricas, avisos, planes de clase o revisar quién va en riesgo. Escoja un atajo o escriba.</div>`;
    caja.scrollTop = caja.scrollHeight;
    caja.querySelectorAll(".ch27-copiar").forEach(b => b.onclick = () => { navigator.clipboard.writeText(H[b.dataset.i].content).then(() => toast27("Copiado.")); });
  };
  pintar();
  raiz.querySelectorAll(".ch27-atajos button").forEach(b => b.onclick = () => { ta.value = b.dataset.p; ta.focus(); });
  raiz.querySelector(".ch27-nuevo").onclick = () => { H = []; sessionStorage.removeItem(CHAT27); pintar(); };
  ta.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); raiz.querySelector(".ch27-form").requestSubmit(); } });
  raiz.querySelector(".ch27-form").onsubmit = async e => {
    e.preventDefault(); const t = ta.value.trim(); if (!t) return;
    H.push({ role: "user", content: t }); ta.value = ""; pintar();
    caja.insertAdjacentHTML("beforeend", `<div class="ch27-m assistant ch27-pensando">✨ Pensando…</div>`); caja.scrollTop = caja.scrollHeight;
    try {
      const r = await api27("profe-ia", { accion: "asistente", docente: session.nombre, contexto: await contexto27(getMid()), mensajes: H });
      H.push({ role: "assistant", content: r.texto });
    } catch (err) { H.push({ role: "assistant", content: "⚠️ " + err.message }); }
    try { sessionStorage.setItem(CHAT27, JSON.stringify(H.slice(-30))); } catch (x) {}
    pintar();
  };
}
async function renderAsistente27() {
  const M = await materias27(), sel = sessionStorage.getItem("as27_m") || (M[0] ? String(M[0].id) : "");
  app.innerHTML = cab27("✨ Asistente IA del profe", "Conoce sus secciones, el programa, los indicadores y la alerta temprana. Todo lo que propone sigue el Decreto 45509-MEP.") + `
    <div class="p27-barra"><label>Usar los datos de <select id="as-m"><option value="">(ninguna sección)</option>${optMaterias27(M, sel)}</select></label></div>
    ${chatHTML27("ch-pag")}</div>`;
  bindTopbar();
  document.getElementById("as-m").onchange = e => sessionStorage.setItem("as27_m", e.target.value);
  montarChat27(document.getElementById("ch-pag"), () => document.getElementById("as-m").value);
}
// Botón flotante en todas las pantallas del profesor.
function fab27() {
  if (!session || session.role !== "docente" || previewEstudianteId) { document.getElementById("fab27")?.remove(); return; }
  if (location.hash === "#/asistente" || document.getElementById("fab27")) return;
  const b = document.createElement("button"); b.id = "fab27"; b.type = "button"; b.title = "Asistente IA"; b.innerHTML = "✨<span>Asistente IA</span>";
  b.onclick = () => {
    const m = modal27("✨ Asistente IA del profe", chatHTML27("ch-flot"), 760);
    m.el.closest(".m27").classList.add("m27-chat");
    montarChat27(document.getElementById("ch-flot"), () => sessionStorage.getItem("as27_m") || "");
  };
  document.body.appendChild(b);
}

// ═════════════ 🗃️ Banco de ítems MEP ═════════════
// Temario de la Prueba Nacional de Especialidades Técnicas 2026 · Contabilidad (DGEC 3010): código, tema e ítems que pide.
const TEMARIO27 = [
  ["GC-1.1","Interés simple, compuesto y descuentos",1],["GC-1.2","Tasas: básica pasiva, activa, efectiva y Libor",1],["GC-2.1","Comprobantes electrónicos",1],["GC-3.1","Catálogos de cuentas",1],["GC-4.1","Ciclo contable y PCGA",2],["GC-5.1","Razones financieras",1],["GC-6.1","IVA, Ley 9635 y canasta básica",2],["GC-7.1","Legitimación de capitales en activos",1],["GC-7.2","Cuentas de activo",2],["GC-8.1","Legitimación de capitales en pasivos",1],["GC-8.2","Preaviso, cesantía, aguinaldo y vacaciones",2],["GC-9.1","Cuentas de patrimonio",1],["GC-10.1","Cooperativas",1],["GC-11.1","Asociaciones solidaristas",1],["GC-12.1","Auditoría: ética, NIA y control interno",1],["GC-13.1","Salud ocupacional",2],["GC-14.1","Distribución de frecuencias y gráficos",2],["GC-15.1","Medidas de tendencia central",2],
  ["GT-1.1","Tributos vigentes",2],["GT-2.1","Código, ley, reglamento y decreto",1],["GT-2.2","Casos tributarios sencillos",1],["GT-3.1","Calendarios tributarios",1],["GT-3.2","Tipología tributaria",1],["GT-4.1","Registro Único Tributario",1],["GT-5.1","Regímenes aduaneros",1],["GT-6.1","Impuesto de salida",1],["GT-7.1","Impuesto a la propiedad de vehículos",1],["GT-8.1","Impuesto de traspaso de inmuebles",1],["GT-9.1","Régimen de Tributación Simplificada",1],["GT-10.1","Ley 7600",1],["GT-11.1","Mercado de seguros",1],["GT-12.1","Leyes de seguros",1],
  ["TD-1.1","Internet de todo",1],["TD-1.2","Seguridad de dispositivos y redes",1],["TD-2.1","SINPE",1],["TD-3.1","Firma digital y cuenta IBAN",1],["TD-4.1","Tarjetas de crédito y débito",1],["TD-5.1","Derecho mercantil",1],["TD-5.2","Auxiliares del comercio",1],
  ["GE-1.1","Modelos de negocio",1],["GE-2.1","SICOP",2],["GE-3.1","Tesorería",1],["GE-4.1","Cartel de licitación",2],["GE-5.1","Pymes: Ley 8262",1],
  ["CO-1.1","Presupuesto de operación",1],["CO-2.1","Producción equivalente y costo unitario",2],["CO-3.1","Elementos y principios del costo",1],["CO-3.2","PCGA en costos",1],["CO-4.1","Órdenes específicas: sobre y subaplicación",1]];
// Subtemas de cada tema (saberes del programa). En cada ítem se escogen de una lista; «➕ Otro…» agrega uno nuevo.
const SUBTEMAS27 = {
  "GC-1.1": ["Interés simple", "Interés compuesto", "Descuento simple o bancario", "Descuentos comerciales en serie"],
  "GC-1.2": ["Tasa básica pasiva", "Tasa activa", "Tasa efectiva", "Libor y tasas de referencia"],
  "GC-2.1": ["Fundamento legal", "Tipos de comprobantes electrónicos", "Emisión y recepción"],
  "GC-3.1": ["Tipos de catálogo", "Codificación de cuentas"],
  "GC-4.1": ["Ecuación contable", "Clasificación de cuentas", "Registro de transacciones", "Asientos de ajuste", "Balance de comprobación", "Estados financieros", "PCGA", "Terminología en inglés"],
  "GC-5.1": ["Razones de liquidez", "Razones de endeudamiento", "Razones de rentabilidad", "Razones de actividad"],
  "GC-6.1": ["Hecho generador", "Cálculo del impuesto por pagar", "Canasta básica", "Ley 9635"],
  "GC-7.1": ["Señales de alerta", "Consecuencias"],
  "GC-7.2": ["Caja chica", "Conciliación bancaria", "Cuentas por cobrar e incobrables", "Inventarios", "Inversiones", "Activos fijos y depreciación", "Intangibles y amortización", "Moneda extranjera"],
  "GC-8.1": ["Medidas de prevención"],
  "GC-8.2": ["Jornadas y horas extra", "Feriados", "Aguinaldo", "Vacaciones", "Preaviso", "Cesantía", "Liquidación laboral", "Planilla y cargas sociales"],
  "GC-9.1": ["Capital social", "Reservas", "Dividendos", "Utilidades retenidas"],
  "GC-10.1": ["Principios cooperativos", "Distribución de excedentes", "Tipos de cooperativas"],
  "GC-11.1": ["Características", "Aportes y ahorros"],
  "GC-12.1": ["Papeles de trabajo", "Normas y principios de auditoría", "Control interno del efectivo", "Control interno de cuentas por cobrar", "Ética y NIA"],
  "GC-13.1": ["Carga física y mental", "Riesgos laborales", "Normativa del CSO"],
  "GC-14.1": ["Conceptos estadísticos", "Cuadros estadísticos", "Distribución de frecuencias", "Gráficos"],
  "GC-15.1": ["Datos no agrupados", "Datos agrupados"],
  "GT-2.2": ["Impuesto sobre la renta", "Otros casos tributarios"],
  "CO-1.1": ["Presupuesto de ventas", "Presupuesto de materiales", "Presupuesto de mano de obra", "Presupuesto de CIF"],
  "CO-2.1": ["Costos por procesos", "Producción equivalente"],
  "CO-3.1": ["Elementos del costo", "Clasificación de costos", "Costo unitario"],
  "CO-4.1": ["Tasa de aplicación de CIF", "Sobre y subaplicación"],
  "OT": ["Bonos y pasivos a largo plazo", "Flujo de efectivo", "Punto de equilibrio", "Arrendamientos", "Matriz y subsidiaria", "Empresas agropecuarias", "Comercio internacional", "Costos estándar", "Documentos comerciales", "Administración", "Mercadeo", "Calidad", "Procesador de texto"]
};
const temaTexto27 = c => c === "OT" ? "OT · Otros (fuera del temario 2026)" : (x => x ? `${x[0]} · ${x[1]}` : c)(TEMARIO27.find(x => x[0] === c));
// Lista de subtemas de un tema: los del catálogo más los que ya se usaron en el banco.
const subtemasDe27 = (c, L) => [...new Set([...(SUBTEMAS27[c] || []), ...(L || []).filter(i => (codTema27(i.tema) || "OT") === c && i.subtema).map(i => i.subtema)])];
const SUBAREAS27 = { GC: "Gestión contable", GT: "Gestión tributaria", TD: "Tecnologías digitales contables", GE: "Gestión empresarial", CO: "Gestión en costos", OT: "Otros (fuera del temario 2026)" };
const codTema27 = t => (String(t || "").match(/^([A-Z]{2}(?:-\d+\.\d+)?)\b/) || [])[1] || "";
const ordenItem27 = i => { const c = codTema27(i.tema), k = TEMARIO27.findIndex(x => x[0] === c), L = SUBTEMAS27[c || "OT"] || [], ks = i.subtema ? (L.indexOf(i.subtema) < 0 ? 900 : L.indexOf(i.subtema)) : 999, n = +((String(i.fuente || "").match(/ítem (\d+)/) || [])[1] || 0); return [k < 0 ? 999 : k, ks, String(i.subtema || ""), String(i.fuente || ""), n, i.id]; };
const TIPOS27 = { seleccion: "Selección única", verdadero_falso: "Falso o verdadero", respuesta_corta: "Respuesta corta", desarrollo: "Desarrollo", resolucion: "Resolución de caso o ejercicio" };
const NIV27 = { conocimiento: "Conocimiento", aplicacion: "Aplicación", razonamiento: "Razonamiento" };
const DIF27 = { facil: "Fácil", media: "Media", dificil: "Difícil" };
let BANCO_SEL = new Set();
async function renderBanco27() {
  const M = await materias27(), f = JSON.parse(sessionStorage.getItem("bk27_f") || "{}");
  app.innerHTML = cab27("🗃️ Banco de ítems", "Guarde cada pregunta una vez y úsela en varias pruebas. La plataforma arma la prueba, el solucionario y la tabla de especificaciones.") + `
    <div class="p27-barra">
      <label>Sección <select id="bk-m">${optMaterias27(M, f.m || "", true)}</select></label>
      <label>Tipo <select id="bk-t"><option value="">Todos</option>${Object.entries(TIPOS27).map(([k, v]) => `<option value="${k}" ${f.t === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      <label>Nivel <select id="bk-n"><option value="">Todos</option>${Object.entries(NIV27).map(([k, v]) => `<option value="${k}" ${f.n === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
      <label>Buscar <input id="bk-q" value="${esc27(f.q || "")}" placeholder="tema o palabra"></label>
    </div>
    <div class="p27-barra">
      <label>Tema del temario 2026 <select id="bk-tema"><option value="">Todos los temas</option>${Object.entries(SUBAREAS27).map(([k, v]) => `<optgroup label="${esc27(v)}">${k === "OT" ? `<option value="OT" ${f.tema === "OT" ? "selected" : ""}>Otros (fuera del temario)</option>` : TEMARIO27.filter(x => x[0].startsWith(k)).map(x => `<option value="${x[0]}" ${f.tema === x[0] ? "selected" : ""}>${x[0]} · ${esc27(x[1])}</option>`).join("")}</optgroup>`).join("")}</select></label>
      <label>Subtema <select id="bk-sub"><option value="">Todos</option></select></label>
      <label>Fuente <select id="bk-fu"><option value="">Todas</option></select></label>
    </div>
    <details class="bk27-cob" id="bk-cob"><summary>📊 Cobertura del temario de la prueba nacional 2026</summary><div id="bk-cob-c"><p class="p27-mut">Cargando…</p></div></details>
    <div class="p27-barra"><button class="btn" id="bk-ia">✨ Generar ítems con IA</button><button class="btn secondary" id="bk-nuevo">➕ Escribir un ítem</button>
      <button class="btn secondary" id="bk-armar">🧩 Armar prueba con los marcados (<span id="bk-nsel">${BANCO_SEL.size}</span>)</button></div>
    <div id="bk-lista"><p class="p27-mut">Cargando…</p></div></div>`;
  bindTopbar();
  const guardarF = () => { sessionStorage.setItem("bk27_f", JSON.stringify({ m: bkV("bk-m"), t: bkV("bk-t"), n: bkV("bk-n"), q: bkV("bk-q"), tema: bkV("bk-tema"), fu: bkV("bk-fu"), sub: bkV("bk-sub") })); pintarBanco27(); };
  ["bk-m", "bk-t", "bk-n", "bk-fu", "bk-sub"].forEach(id => document.getElementById(id).onchange = guardarF);
  document.getElementById("bk-tema").onchange = () => { document.getElementById("bk-sub").value = ""; window._bkSub = ""; guardarF(); };
  window._bkFu = f.fu || ""; window._bkSub = f.sub || "";
  document.getElementById("bk-q").oninput = () => { clearTimeout(window._bkq); window._bkq = setTimeout(guardarF, 350); };
  document.getElementById("bk-ia").onclick = () => modalGenerarItems27();
  document.getElementById("bk-nuevo").onclick = () => modalItem27(null);
  document.getElementById("bk-armar").onclick = () => modalArmarPrueba27();
  pintarBanco27();
}
const bkV = id => (document.getElementById(id) || {}).value || "";
let BANCO_CACHE = [];
// Cuántos ítems hay en el banco por cada tema del temario frente a los que pide la prueba nacional.
function pintarCobertura27(L) {
  const c = document.getElementById("bk-cob-c"); if (!c) return;
  const cuenta = {}; L.forEach(i => { const k = codTema27(i.tema) || "OT"; cuenta[k] = (cuenta[k] || 0) + 1; });
  const conItems = TEMARIO27.filter(x => cuenta[x[0]]).length, otros = Object.entries(cuenta).filter(([k]) => !TEMARIO27.some(x => x[0] === k)).reduce((s, [, n]) => s + n, 0);
  c.innerHTML = `<p class="p27-mut">${L.length} ítems en el banco · ${conItems} de ${TEMARIO27.length} temas con preguntas · ${otros} fuera del temario 2026. Toque un tema para verlo.</p>
    ${Object.entries(SUBAREAS27).filter(([k]) => k !== "OT").map(([k, v]) => { const T = TEMARIO27.filter(x => x[0].startsWith(k)), tot = T.reduce((s, x) => s + (cuenta[x[0]] || 0), 0);
      return `<div class="bk27-sub"><b>${esc27(v)}</b> <small class="p27-mut">${tot} ítems en el banco · la prueba pide ${T.reduce((s, x) => s + x[2], 0)}</small><div class="bk27-temas">${T.map(x => { const n = cuenta[x[0]] || 0;
        return `<button type="button" class="bk27-t ${n === 0 ? "cero" : n < x[2] * 3 ? "poco" : "ok"}" data-tema="${x[0]}" title="${esc27(x[1])} · la prueba pide ${x[2]}"><span>${x[0]}</span><b>${n}</b></button>`; }).join("")}</div></div>`; }).join("")}
    <p class="p27-mut" style="margin-top:.4rem">🟥 sin preguntas · 🟨 pocas (menos del triple de lo que pide la prueba) · 🟩 suficientes</p>`;
  c.querySelectorAll("[data-tema]").forEach(b => b.onclick = () => { const s = document.getElementById("bk-tema"); s.value = b.dataset.tema; s.onchange(); });
}
async function pintarBanco27() {
  let q = sb.from("banco_items").select("*").order("id", { ascending: true }).limit(2000);
  if (bkV("bk-m")) q = q.eq("materia_id", bkV("bk-m"));
  if (bkV("bk-t")) q = q.eq("tipo", bkV("bk-t"));
  if (bkV("bk-n")) q = q.eq("nivel_cognitivo", bkV("bk-n"));
  const { data, error } = await q; const caja = document.getElementById("bk-lista"); if (!caja) return;
  if (error) { caja.innerHTML = `<p class="p27-mal">${esc27(error.message)}</p>`; return; }
  const txt = bkV("bk-q").toLowerCase(), tema = bkV("bk-tema"), fu = bkV("bk-fu") || window._bkFu || "";
  // Fuentes (examen de origen) para el filtro: «Prueba de Peritazgo Contabilidad 2003 (MEP)».
  const fuenteDe = i => String(i.fuente || "").replace(/\s*·\s*ítem \d+$/, "");
  const selFu = document.getElementById("bk-fu");
  if (selFu) { const F = [...new Set((data || []).map(fuenteDe).filter(Boolean))].sort(); selFu.innerHTML = `<option value="">Todas</option>` + F.map(x => `<option ${x === fu ? "selected" : ""}>${esc27(x)}</option>`).join(""); window._bkFu = ""; }
  pintarCobertura27(data || []);
  const sub = bkV("bk-sub") || window._bkSub || "", selSub = document.getElementById("bk-sub");
  if (selSub) { const S = tema ? subtemasDe27(tema, data) : [...new Set((data || []).map(i => i.subtema).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es")); selSub.innerHTML = `<option value="">Todos</option><option value="-" ${sub === "-" ? "selected" : ""}>(sin subtema)</option>` + S.map(x => `<option ${x === sub ? "selected" : ""}>${esc27(x)}</option>`).join(""); window._bkSub = ""; }
  BANCO_CACHE = (data || []).filter(i => (!txt || (i.enunciado + " " + (i.tema || "") + " " + (i.fuente || "")).toLowerCase().includes(txt))
      && (!tema || (tema === "OT" ? codTema27(i.tema).startsWith("OT") || !codTema27(i.tema) : codTema27(i.tema) === tema))
      && (!fu || fuenteDe(i) === fu) && (!sub || (sub === "-" ? !i.subtema : i.subtema === sub)))
    .sort((a, b) => { const x = ordenItem27(a), y = ordenItem27(b); for (let k = 0; k < x.length; k++) { if (x[k] < y[k]) return -1; if (x[k] > y[k]) return 1; } return 0; });
  const M = await materias27(), mN = id => { const m = M.find(x => x.id === id); return m ? m.seccion : ""; };
  const hace = d => d && (Date.now() - new Date(d + "T12:00:00")) < 365 * 864e5;
  let grupoAnt = "";
  const cabGrupo = i => { const c = codTema27(i.tema) || "OT", g = `${c}|${i.subtema || ""}`; if (g === grupoAnt) return ""; const nuevoTema = grupoAnt.split("|")[0] !== c; grupoAnt = g;
    return `${nuevoTema ? `<h3 class="bk27-gt">${esc27(temaTexto27(c))}</h3>` : ""}<h4 class="bk27-gs">${i.subtema ? "› " + esc27(i.subtema) : "› (sin subtema)"} <small class="p27-mut">${BANCO_CACHE.filter(x => (codTema27(x.tema) || "OT") === c && (x.subtema || "") === (i.subtema || "")).length}</small></h4>`; };
  const selTema = i => { const c = codTema27(i.tema) || "OT"; return `<select class="bk27-sel" data-tema-it="${i.id}" title="Tema del temario 2026">${TEMARIO27.map(x => `<option value="${x[0]}" ${x[0] === c ? "selected" : ""}>${x[0]} · ${esc27(x[1])}</option>`).join("")}<option value="OT" ${c === "OT" ? "selected" : ""}>OT · Otros (fuera del temario)</option></select>`; };
  const selSubIt = i => { const c = codTema27(i.tema) || "OT", L = subtemasDe27(c, data); return `<select class="bk27-sel" data-sub-it="${i.id}" title="Subtema"><option value="">— Subtema —</option>${L.map(x => `<option ${x === i.subtema ? "selected" : ""}>${esc27(x)}</option>`).join("")}<option value="__otro">➕ Otro subtema…</option></select>`; };
  caja.innerHTML = BANCO_CACHE.length ? `<p class="p27-mut">${BANCO_CACHE.length} ítem${BANCO_CACHE.length === 1 ? "" : "s"}. Asigne el tema y el subtema con las listas de cada pregunta; se guarda solo. Marque los que quiere usar en la prueba.</p>` + BANCO_CACHE.map(i => `${cabGrupo(i)}
    <div class="it27 ${BANCO_SEL.has(i.id) ? "sel" : ""}"><label class="it27-chk"><input type="checkbox" data-sel="${i.id}" ${BANCO_SEL.has(i.id) ? "checked" : ""}></label>
      <div class="it27-c"><div class="it27-tags">${mN(i.materia_id) ? `<span>${esc27(mN(i.materia_id))}</span>` : ""}<span>${TIPOS27[i.tipo] || esc27(i.tipo)}</span><span>${NIV27[i.nivel_cognitivo] || ""}</span><span>${DIF27[i.dificultad] || ""}</span><span>${r1(i.puntos)} pt${Number(i.puntos) === 1 ? "" : "s"}</span>${i.creado_por_ia ? "<span>✨ IA</span>" : ""}${hace(i.ultimo_uso) ? `<span class="it27-uso">Usado ${esc27(i.ultimo_uso)}</span>` : ""}</div>
        <div class="bk27-asig">${selTema(i)}${selSubIt(i)}</div>
        <div class="it27-e">${esc27(i.enunciado)}</div>
        ${(i.opciones || []).length ? `<ol type="A" class="it27-o">${i.opciones.map(o => `<li>${esc27(o)}</li>`).join("")}</ol>` : ""}
        <details><summary>Respuesta y justificación</summary><p><b>${esc27(i.respuesta || "")}</b></p><p class="p27-mut">${esc27(i.justificacion || "")}</p>${i.fuente ? `<p class="p27-mut">Fuente: ${esc27(i.fuente)}</p>` : ""}</details></div>
      <div class="it27-acc"><button class="btn small secondary" data-ed="${i.id}">✏️</button><button class="btn small secondary" data-bo="${i.id}">🗑️</button></div></div>`).join("")
    : `<div class="p27-vacio">Todavía no hay ítems con esos filtros. Toque <b>✨ Generar ítems con IA</b> para empezar.</div>`;
  caja.querySelectorAll("[data-sel]").forEach(c => c.onchange = () => { const id = Number(c.dataset.sel); c.checked ? BANCO_SEL.add(id) : BANCO_SEL.delete(id); c.closest(".it27").classList.toggle("sel", c.checked); document.getElementById("bk-nsel").textContent = BANCO_SEL.size; });
  caja.querySelectorAll("[data-ed]").forEach(b => b.onclick = () => modalItem27(BANCO_CACHE.find(i => i.id === Number(b.dataset.ed))));
  // Asignar tema y subtema desde las listas desplegables (se guarda al instante).
  caja.querySelectorAll("[data-tema-it]").forEach(s => s.onchange = async () => {
    const id = Number(s.dataset.temaIt), { error } = await sb.from("banco_items").update({ tema: temaTexto27(s.value), subtema: null }).eq("id", id);
    if (error) return toast27(error.message, 1); toast27("Tema guardado. Ahora escoja el subtema."); pintarBanco27();
  });
  caja.querySelectorAll("[data-sub-it]").forEach(s => s.onchange = async () => {
    let v = s.value; const id = Number(s.dataset.subIt);
    if (v === "__otro") { v = (prompt("Nombre del nuevo subtema:") || "").trim(); if (!v) { s.value = (BANCO_CACHE.find(i => i.id === id) || {}).subtema || ""; return; } }
    const { error } = await sb.from("banco_items").update({ subtema: v || null }).eq("id", id);
    if (error) return toast27(error.message, 1); toast27("Subtema guardado"); pintarBanco27();
  });
  caja.querySelectorAll("[data-bo]").forEach(b => b.onclick = async () => {
    if (!confirm("¿Borrar este ítem del banco? (No afecta pruebas ya impresas ni notas.)")) return;
    const { error: e } = await sb.from("banco_items").delete().eq("id", b.dataset.bo); if (e) return toast27(e.message, 1);
    BANCO_SEL.delete(Number(b.dataset.bo)); toast27("Ítem borrado."); pintarBanco27();
  });
}
function formItem27(i, M) {
  i = i || {};
  return `<div class="f27">
    <label>Sección<select name="materia_id">${optMaterias27(M, i.materia_id || bkV("bk-m"))}</select></label>
    <label>Tema<input name="tema" value="${esc27(i.tema || "")}" placeholder="ej. Planilla y cargas sociales"></label>
    <label>Tipo<select name="tipo">${Object.entries(TIPOS27).map(([k, v]) => `<option value="${k}" ${i.tipo === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <label>Nivel cognitivo<select name="nivel_cognitivo">${Object.entries(NIV27).map(([k, v]) => `<option value="${k}" ${i.nivel_cognitivo === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <label>Dificultad<select name="dificultad">${Object.entries(DIF27).map(([k, v]) => `<option value="${k}" ${(i.dificultad || "media") === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <label>Puntos<input name="puntos" type="number" min="0.5" step="0.5" value="${i.puntos || 1}"></label>
    <label class="f27-ancho">Enunciado<textarea name="enunciado" rows="3">${esc27(i.enunciado || "")}</textarea></label>
    <label class="f27-ancho">Opciones (una por renglón; vacío si no lleva)<textarea name="opciones" rows="4">${esc27((i.opciones || []).join("\n"))}</textarea></label>
    <label class="f27-ancho">Respuesta correcta<textarea name="respuesta" rows="2">${esc27(i.respuesta || "")}</textarea></label>
    <label class="f27-ancho">Justificación<textarea name="justificacion" rows="2">${esc27(i.justificacion || "")}</textarea></label>
    <label class="f27-ancho">Fuente (libro, ley, página)<input name="fuente" value="${esc27(i.fuente || "")}"></label></div>`;
}
const leerForm27 = raiz => { const o = {}; raiz.querySelectorAll("[name]").forEach(x => o[x.name] = x.type === "checkbox" ? x.checked : x.value); return o; };
async function modalItem27(i) {
  const M = await materias27();
  const m = modal27(i ? "✏️ Editar ítem" : "➕ Nuevo ítem", formItem27(i, M) + `<p><button class="btn" id="it-ok">Guardar</button></p>`, 760);
  m.el.querySelector("#it-ok").onclick = async () => {
    const o = leerForm27(m.el);
    if (!o.enunciado.trim()) return toast27("Escriba el enunciado.", 1);
    const fila = { ...o, materia_id: Number(o.materia_id) || null, puntos: Number(o.puntos) || 1, opciones: o.opciones.split(/\n/).map(s => s.trim()).filter(Boolean) };
    const { error } = i ? await sb.from("banco_items").update(fila).eq("id", i.id) : await sb.from("banco_items").insert(fila);
    if (error) return toast27(error.message, 1);
    m.cerrar(); toast27("Ítem guardado."); pintarBanco27();
  };
}
async function modalGenerarItems27() {
  const M = await materias27(), mid = bkV("bk-m") || (M[0] && M[0].id);
  const m = modal27("✨ Generar ítems con IA", `<div class="f27">
    <label>Sección<select id="gi-m">${optMaterias27(M, mid)}</select></label>
    <label>Resultado de aprendizaje<select id="gi-ra"><option value="">(cargando…)</option></select></label>
    <label class="f27-ancho">Tema<input id="gi-tema" placeholder="ej. Cálculo de la planilla: CCSS, aguinaldo y vacaciones"></label>
    <label>Tipo<select id="gi-t">${Object.entries(TIPOS27).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
    <label>Cantidad<input id="gi-n" type="number" min="1" max="15" value="5"></label>
    <label>Nivel cognitivo<select id="gi-niv"><option value="">Mezcla</option>${Object.entries(NIV27).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
    <label>Dificultad<select id="gi-d">${Object.entries(DIF27).map(([k, v]) => `<option value="${k}" ${k === "media" ? "selected" : ""}>${v}</option>`).join("")}</select></label>
    <label class="f27-ancho">Indicaciones (opcional)<textarea id="gi-x" rows="2" placeholder="ej. usar una empresa ficticia de Mercedes Norte, montos redondos"></textarea></label></div>
    <p><button class="btn" id="gi-ok">✨ Generar</button></p><div id="gi-res"></div>`, 820);
  const cargarRA = async () => {
    const { data } = await sb.from("programa").select("unidad, resultados_aprendizaje(id,resultado,saberes)").eq("materia_id", m.el.querySelector("#gi-m").value);
    const L = (data || []).flatMap(p => (p.resultados_aprendizaje || []).map(r => ({ ...r, unidad: p.unidad })));
    m.el.querySelector("#gi-ra").innerHTML = `<option value="">(sin resultado específico)</option>` + L.map(r => `<option value="${r.id}">${esc27(String(r.resultado).slice(0, 110))}</option>`).join("");
    m.el._ra = L;
  };
  m.el.querySelector("#gi-m").onchange = cargarRA; cargarRA();
  m.el.querySelector("#gi-ok").onclick = async () => {
    const res = m.el.querySelector("#gi-res"), b = m.el.querySelector("#gi-ok");
    const tema = m.el.querySelector("#gi-tema").value.trim(), raId = m.el.querySelector("#gi-ra").value, ra = (m.el._ra || []).find(r => String(r.id) === raId);
    if (!tema && !ra) return toast27("Escriba el tema o escoja un resultado de aprendizaje.", 1);
    const midSel = Number(m.el.querySelector("#gi-m").value), mat = M.find(x => x.id === midSel);
    b.disabled = true; res.innerHTML = "<p>✨ Redactando ítems… (puede tardar un minuto)</p>";
    try {
      const { data: ya } = await sb.from("banco_items").select("enunciado").eq("materia_id", midSel).order("id", { ascending: false }).limit(40);
      const r = await api27("profe-ia", { accion: "generar_items", materia: mat ? mat.nombre : "", tema: tema || (ra && ra.resultado), ra: ra && ra.resultado, saberes: ra && ra.saberes,
        tipo: m.el.querySelector("#gi-t").value, cantidad: m.el.querySelector("#gi-n").value, nivel: m.el.querySelector("#gi-niv").value, dificultad: m.el.querySelector("#gi-d").value,
        indicaciones: m.el.querySelector("#gi-x").value, existentes: (ya || []).map(x => x.enunciado) });
      res.innerHTML = `<p class="p27-mut">Revise y desmarque los que no quiera. Se guardan en el banco (puede editarlos después).</p>` + r.items.map((it, k) => `
        <label class="it27 sel"><span class="it27-chk"><input type="checkbox" data-k="${k}" checked></span><div class="it27-c"><div class="it27-tags"><span>${NIV27[it.nivel_cognitivo]}</span><span>${DIF27[it.dificultad]}</span><span>${it.puntos} pt</span></div>
        <div class="it27-e">${esc27(it.enunciado)}</div>${it.opciones.length ? `<ol type="A" class="it27-o">${it.opciones.map(o => `<li>${esc27(o)}</li>`).join("")}</ol>` : ""}
        <p><b>R/ ${esc27(it.respuesta)}</b></p><p class="p27-mut">${esc27(it.justificacion)}</p></div></label>`).join("") + `<p><button class="btn" id="gi-guardar">💾 Guardar los marcados en el banco</button></p>`;
      res.querySelector("#gi-guardar").onclick = async () => {
        const filas = [...res.querySelectorAll("[data-k]:checked")].map(c => r.items[c.dataset.k]).map(it => ({ ...it, materia_id: midSel, resultado_id: ra ? ra.id : null, tema: tema || (ra ? String(ra.resultado).slice(0, 120) : ""), creado_por_ia: true }));
        if (!filas.length) return toast27("No hay ítems marcados.", 1);
        const { error } = await sb.from("banco_items").insert(filas); if (error) return toast27(error.message, 1);
        m.cerrar(); toast27(`${filas.length} ítem${filas.length === 1 ? "" : "s"} guardado${filas.length === 1 ? "" : "s"} en el banco.`); pintarBanco27();
      };
    } catch (e) { res.innerHTML = `<p class="p27-mal">${esc27(e.message)}</p>`; }
    b.disabled = false;
  };
}
async function modalArmarPrueba27() {
  if (!BANCO_SEL.size) return toast27("Marque primero los ítems de la prueba.", 1);
  const { data: its } = await sb.from("banco_items").select("*").in("id", [...BANCO_SEL]);
  const M = await materias27(), total = (its || []).reduce((a, i) => a + Number(i.puntos), 0);
  const m = modal27("🧩 Armar prueba", `<p>${its.length} ítems · <b>${r1(total)} puntos</b></p><div class="f27">
    <label class="f27-ancho">Título<input id="ap-t" value="Prueba escrita"></label>
    <label>Sección<select id="ap-m">${optMaterias27(M, its[0] && its[0].materia_id)}</select></label>
    <label>Período<select id="ap-p"><option>I Período</option><option>II Período</option></select></label>
    <label>Fecha<input id="ap-f" type="date" value="${hoy27()}"></label>
    <label>Tiempo (minutos)<input id="ap-min" type="number" value="80"></label>
    <label>Valor (% de la nota)<input id="ap-peso" type="number" value="20" min="1" max="100"></label>
    <label class="f27-ancho"><span><input type="checkbox" id="ap-reg"> Crear también la prueba en «Pruebas» de la sección (con ${r1(total)} puntos y ese porcentaje), para anotar los puntos de cada estudiante.</span></label></div>
    <p><button class="btn" id="ap-ok">🖨️ Ver prueba, solucionario y tabla de especificaciones</button></p>`, 680);
  m.el.querySelector("#ap-ok").onclick = async () => {
    const mid = Number(m.el.querySelector("#ap-m").value), mat = M.find(x => x.id === mid) || {};
    const d = { titulo: m.el.querySelector("#ap-t").value.trim() || "Prueba escrita", mat, periodo: m.el.querySelector("#ap-p").value, fecha: m.el.querySelector("#ap-f").value, min: m.el.querySelector("#ap-min").value, peso: Number(m.el.querySelector("#ap-peso").value) || 0 };
    const orden = Object.keys(TIPOS27), L = [...its].sort((a, b) => orden.indexOf(a.tipo) - orden.indexOf(b.tipo) || a.id - b.id);
    const w = window.open("", "_blank"); if (!w) return toast27("El navegador bloqueó la ventana nueva. Permita ventanas emergentes.", 1);
    w.document.write(htmlPrueba27(d, L, total)); w.document.close();
    await Promise.all(L.map(i => sb.from("banco_items").update({ usos: (i.usos || 0) + 1, ultimo_uso: d.fecha || hoy27() }).eq("id", i.id)));
    if (m.el.querySelector("#ap-reg").checked) {
      const { error } = await sb.from("indicadores").insert({ materia_id: mid, categoria: "Pruebas", descripcion: `${d.titulo} (${d.periodo})`, puntaje_maximo: Math.round(total), peso_prueba: d.peso, fecha_evaluacion: d.fecha || null, orden: 999 });
      toast27(error ? "No se pudo crear la prueba en la sección: " + error.message : "Prueba creada en «Pruebas» de la sección " + (mat.seccion || "") + ".", !!error);
    }
    m.cerrar(); BANCO_SEL.clear(); pintarBanco27();
  };
}
function htmlPrueba27(d, L, total) {
  const porTipo = Object.keys(TIPOS27).map(k => [k, L.filter(i => i.tipo === k)]).filter(x => x[1].length);
  let n = 0;
  const cuerpo = porTipo.map(([k, arr]) => `<h3>${TIPOS27[k]} <small>(${r1(arr.reduce((a, i) => a + Number(i.puntos), 0))} pts)</small></h3>
    <p class="ins">${{ seleccion: "Lea cada enunciado y marque con X la letra de la opción correcta. Valor: según se indica.", verdadero_falso: "Escriba V si el enunciado es verdadero o F si es falso.", respuesta_corta: "Responda en el espacio indicado.", desarrollo: "Responda en forma completa y ordenada.", resolucion: "Resuelva el caso. Muestre todos los procedimientos." }[k]}</p>
    ${arr.map(i => { n++; return `<div class="q"><b>${n}.</b> ${esc27(i.enunciado)} <i>(${r1(i.puntos)} pt${Number(i.puntos) === 1 ? "" : "s"})</i>
      ${(i.opciones || []).length ? `<ol type="A">${i.opciones.map(o => `<li>${esc27(o)}</li>`).join("")}</ol>` : k === "verdadero_falso" ? " ______" : `<div class="esp" style="height:${k === "respuesta_corta" ? 40 : k === "desarrollo" ? 120 : 200}px"></div>`}</div>`; }).join("")}`).join("");
  n = 0;
  const sol = L.map(i => `<tr><td>${++n}</td><td>${esc27(i.respuesta || "")}</td><td>${esc27(i.justificacion || "")}</td><td>${r1(i.puntos)}</td></tr>`).join("");
  const temas = [...new Set(L.map(i => i.tema || "General"))];
  const fila = t => { const A = L.filter(i => (i.tema || "General") === t), c = k => A.filter(i => i.nivel_cognitivo === k).length, p = A.reduce((a, i) => a + Number(i.puntos), 0);
    return `<tr><td>${esc27(t)}</td><td>${c("conocimiento")}</td><td>${c("aplicacion")}</td><td>${c("razonamiento")}</td><td>${A.length}</td><td>${r1(p)}</td><td>${total ? r1(p / total * 100) : 0} %</td></tr>`; };
  const cN = k => L.filter(i => i.nivel_cognitivo === k).length;
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${esc27(d.titulo)}</title><style>
    body{font-family:Arial,sans-serif;font-size:12pt;margin:18mm;color:#111}h1{font-size:16pt;text-align:center;margin:0}h2{font-size:13pt;margin:18px 0 6px}h3{font-size:12pt;margin:16px 0 4px;border-bottom:1px solid #999}
    .enc{text-align:center;line-height:1.4}.datos{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;margin:12px 0;border:1px solid #333;padding:8px}.q{margin:10px 0;break-inside:avoid}.esp{border-bottom:1px dotted #888}
    ol{margin:4px 0 0 18px}.ins{font-style:italic;font-size:11pt;margin:2px 0 6px}table{border-collapse:collapse;width:100%;font-size:10.5pt}td,th{border:1px solid #444;padding:4px 6px;text-align:left;vertical-align:top}
    .salto{page-break-before:always}.bar{position:fixed;top:8px;right:8px}@media print{.bar{display:none}body{margin:12mm}}</style></head><body>
    <div class="bar"><button onclick="print()">🖨️ Imprimir / PDF</button></div>
    <div class="enc"><b>Ministerio de Educación Pública</b><br>CTP Mercedes Norte · Especialidad de Contabilidad<br>${esc27(String(d.mat.nombre || "").trim())} · Sección ${esc27(d.mat.seccion || "")} · ${esc27(d.periodo)} ${new Date().getFullYear()}</div>
    <h1>${esc27(d.titulo)}</h1>
    <div class="datos"><span>Nombre: ______________________________</span><span>Fecha: ${esc27(d.fecha || "")}</span><span>Puntos totales: ${r1(total)}</span><span>Puntos obtenidos: ______</span>
      <span>Tiempo: ${esc27(d.min)} minutos</span><span>Valor: ${d.peso} % · Porcentaje obtenido: ______</span><span>Nota: ______</span><span>Firma del docente: ______________</span></div>
    <p class="ins">Instrucciones generales: lea con atención. Use bolígrafo de tinta azul o negra; no use corrector. Las respuestas con lápiz no permiten reclamo. Puede usar calculadora no programable.</p>
    ${cuerpo}
    <div class="salto"></div><h2>Solucionario · ${esc27(d.titulo)}</h2><table><thead><tr><th>#</th><th>Respuesta</th><th>Justificación</th><th>Pts</th></tr></thead><tbody>${sol}</tbody></table>
    <div class="salto"></div><h2>Tabla de especificaciones</h2><p class="ins">${esc27(String(d.mat.nombre || "").trim())} · ${esc27(d.periodo)} · Puntos ${r1(total)} · Valor ${d.peso} %</p>
    <table><thead><tr><th>Tema / resultado de aprendizaje</th><th>Conocimiento</th><th>Aplicación</th><th>Razonamiento</th><th>Total de ítems</th><th>Puntos</th><th>Porcentaje</th></tr></thead>
    <tbody>${temas.map(fila).join("")}<tr><th>Total</th><th>${cN("conocimiento")}</th><th>${cN("aplicacion")}</th><th>${cN("razonamiento")}</th><th>${L.length}</th><th>${r1(total)}</th><th>100 %</th></tr></tbody></table>
    </body></html>`;
}

// ═════════════ 🤖 Calificación asistida ═════════════
async function renderCalificarIA27() {
  const M = await materias27(), mid = sessionStorage.getItem("ci27_m") || (M[0] ? String(M[0].id) : "");
  const { data: inds } = mid ? await sb.from("indicadores").select("id,categoria,letra,descripcion,puntaje_maximo,fecha_evaluacion").eq("materia_id", mid).neq("categoria", "Pruebas").order("orden").order("id") : { data: [] };
  const iid = sessionStorage.getItem("ci27_i") || "";
  app.innerHTML = cab27("🤖 Calificación asistida", "La IA lee las evidencias (respuestas en la plataforma y sus observaciones) y propone el nivel de cada estudiante. Usted aprueba o cambia cada uno; nada se guarda sin su confirmación.") + `
    <div class="p27-barra"><label>Sección <select id="ci-m">${optMaterias27(M, mid)}</select></label>
      <label style="flex:1">Indicador <select id="ci-i"><option value="">Escoja un indicador…</option>${(inds || []).map(i => `<option value="${i.id}" ${String(i.id) === iid ? "selected" : ""}>[${esc27(i.categoria)}] ${esc27((i.letra ? i.letra + ". " : "") + i.descripcion).slice(0, 140)}</option>`).join("")}</select></label></div>
    <div id="ci-cuerpo"></div></div>`;
  bindTopbar();
  document.getElementById("ci-m").onchange = e => { sessionStorage.setItem("ci27_m", e.target.value); sessionStorage.removeItem("ci27_i"); renderCalificarIA27(); };
  document.getElementById("ci-i").onchange = e => { sessionStorage.setItem("ci27_i", e.target.value); renderCalificarIA27(); };
  const ind = (inds || []).find(i => String(i.id) === iid);
  if (!ind) { document.getElementById("ci-cuerpo").innerHTML = `<div class="p27-vacio">Escoja el indicador que quiere calificar.</div>`; return; }
  const cuerpo = document.getElementById("ci-cuerpo"); cuerpo.innerHTML = "<p class='p27-mut'>Leyendo evidencias…</p>";
  const [{ data: crit }, { data: em }, { data: trs }, { data: cal }] = await Promise.all([
    sb.from("criterios_indicador").select("nivel,puntaje,descripcion").eq("indicador_id", ind.id).order("puntaje"),
    sb.from("estudiante_materias").select("estudiante_id").eq("materia_id", mid),
    sb.from("trabajos_cotidianos").select("id,titulo").eq("indicador_id", ind.id),
    sb.from("calificaciones_indicador").select("estudiante_id,puntaje_obtenido").eq("indicador_id", ind.id)]);
  const ids = (em || []).map(x => x.estudiante_id);
  const { data: ests } = ids.length ? await sb.from("estudiantes").select("id,nombre,apellido1,apellido2").in("id", ids).order("apellido1") : { data: [] };
  const tIds = (trs || []).map(t => t.id);
  const { data: acts } = tIds.length ? await sb.from("actividades_estudiante").select("trabajo_id,estudiante_id,respuestas,porcentaje,completado").in("trabajo_id", tIds) : { data: [] };
  const actual = {}; (cal || []).forEach(c => actual[c.estudiante_id] = c.puntaje_obtenido);
  const max = Number(ind.puntaje_maximo) || 3;
  // Nivel → puntaje: usa los criterios del instrumento si existen; si no, la escala 0-3 proporcional al máximo.
  const puntajeDe = nv => { if (!nv) return 0; const c = (crit || []).find(x => new RegExp(["", "inicial", "intermedio", "avanzado"][nv], "i").test(x.nivel || "")); return c ? Number(c.puntaje) : Math.round(nv / 3 * max); };
  const evid = e => (acts || []).filter(a => a.estudiante_id === e.id).map(a => `Trabajo «${(trs.find(t => t.id === a.trabajo_id) || {}).titulo || ""}»${a.porcentaje != null ? ` · ${Math.round(a.porcentaje)} % de aciertos` : ""}${a.completado ? "" : " · sin terminar"}\nRespuestas: ${JSON.stringify(a.respuestas || {}).slice(0, 1800)}`).join("\n\n");
  cuerpo.innerHTML = `
    <div class="b-c" style="margin-bottom:14px"><b>${esc27((ind.letra ? ind.letra + ". " : "") + ind.descripcion)}</b><div class="p27-mut">${esc27(ind.categoria)} · puntaje máximo ${max}${tIds.length ? ` · ${tIds.length} trabajo(s) de la plataforma ligados` : " · sin trabajos de la plataforma ligados: escriba sus observaciones"}</div>
      ${(crit || []).length ? `<ul class="p27-niv">${crit.map(c => `<li><b>${esc27(c.nivel || "")} (${c.puntaje})</b> ${esc27(c.descripcion || "")}</li>`).join("")}</ul>` : `<p class="p27-mut">Este indicador no tiene descriptores por nivel; la IA usará los generales del MEP (Inicial, Intermedio, Avanzado).</p>`}</div>
    <label class="p27-obs">Observaciones para todo el grupo (opcional)<textarea id="ci-obs" rows="2" placeholder="ej. el ejercicio pedía el asiento de diario completo con fecha y explicación"></textarea></label>
    <p><button class="btn" id="ci-ia">✨ Proponer niveles con IA</button> <span class="p27-mut" id="ci-est"></span></p>
    <div class="t27-scroll"><table class="t27" id="ci-tabla"><thead><tr><th>Estudiante</th><th>Evidencia</th><th>Observación suya</th><th class="n">Nota actual</th><th>Propuesta</th><th>Justificación de la IA</th><th>Aprobar</th></tr></thead><tbody>
    ${(ests || []).map(e => { const ev = evid(e); return `<tr data-e="${esc27(e.id)}"><td>${esc27(nom27(e))}</td><td><small>${ev ? `<details><summary>${(acts || []).filter(a => a.estudiante_id === e.id).length} respuesta(s)</summary><pre class="p27-pre">${esc27(ev)}</pre></details>` : "—"}</small></td>
      <td><textarea class="ci-ob" rows="1" placeholder="lo que usted observó"></textarea></td><td class="n">${actual[e.id] == null ? "—" : actual[e.id]}</td>
      <td><select class="ci-nv"><option value="">—</option>${[0, 1, 2, 3].map(n => `<option value="${n}">${["0 · Sin evidencia", "1 · Inicial", "2 · Intermedio", "3 · Avanzado"][n]}</option>`).join("")}</select></td>
      <td><small class="ci-j"></small></td><td><input type="checkbox" class="ci-ok"></td></tr>`; }).join("")}</tbody></table></div>
    <p><button class="btn" id="ci-guardar">💾 Guardar los aprobados</button></p>`;
  const filas = [...cuerpo.querySelectorAll("tr[data-e]")];
  filas.forEach(tr => tr.querySelector(".ci-nv").onchange = () => { tr.querySelector(".ci-ok").checked = tr.querySelector(".ci-nv").value !== ""; });
  document.getElementById("ci-ia").onclick = async () => {
    const b = document.getElementById("ci-ia"), st = document.getElementById("ci-est");
    const lista = filas.map(tr => { const e = ests.find(x => x.id === tr.dataset.e), ob = tr.querySelector(".ci-ob").value.trim(); return { id: e.id, evidencia: [evid(e), ob ? "Observación del docente: " + ob : ""].filter(Boolean).join("\n\n") }; });
    if (!lista.some(x => x.evidencia)) return toast27("No hay evidencias. Escriba al menos una observación por estudiante.", 1);
    b.disabled = true; st.textContent = "✨ Revisando evidencias…";
    try {
      const L = [];
      for (let k = 0; k < lista.length; k += 15) {
        st.textContent = `✨ Revisando ${Math.min(k + 15, lista.length)} de ${lista.length}…`;
        const r = await api27("profe-ia", { accion: "sugerir_niveles", indicador: { descripcion: ind.descripcion, niveles: crit || [] }, observaciones: document.getElementById("ci-obs").value, estudiantes: lista.slice(k, k + 15) });
        L.push(...r.propuestas);
      }
      L.forEach(p => { const tr = filas.find(t => t.dataset.e === p.id); if (!tr) return; tr.querySelector(".ci-nv").value = String(p.nivel); tr.querySelector(".ci-j").textContent = p.justificacion; tr.querySelector(".ci-ok").checked = true; tr.dataset.sug = p.nivel; tr.dataset.jus = p.justificacion; });
      st.textContent = `Listo: ${L.length} propuestas. Revise, cambie lo que haga falta y guarde.`;
    } catch (e) { st.textContent = ""; toast27(e.message, 1); }
    b.disabled = false;
  };
  document.getElementById("ci-guardar").onclick = async () => {
    const sel = filas.filter(tr => tr.querySelector(".ci-ok").checked && tr.querySelector(".ci-nv").value !== "");
    if (!sel.length) return toast27("Marque «Aprobar» en al menos un estudiante.", 1);
    const nuevos = sel.map(tr => ({ tr, est: tr.dataset.e, nv: Number(tr.querySelector(".ci-nv").value), pts: puntajeDe(Number(tr.querySelector(".ci-nv").value)) }));
    const cambian = nuevos.filter(x => actual[x.est] != null && Number(actual[x.est]) !== x.pts);
    const msg = `Se guardarán ${nuevos.length} nota(s) en «${ind.descripcion.slice(0, 60)}».` + (cambian.length ? `\n\n⚠️ ${cambian.length} ya tenía(n) nota y cambiará(n):\n` + cambian.map(x => `· ${nom27(ests.find(e => e.id === x.est))}: ${actual[x.est]} → ${x.pts}`).join("\n") : "") + "\n\n¿Confirma?";
    if (!confirm(msg)) return;
    const { error } = await sb.from("calificaciones_indicador").upsert(nuevos.map(x => ({ indicador_id: ind.id, estudiante_id: x.est, puntaje_obtenido: x.pts })), { onConflict: "indicador_id,estudiante_id" });
    if (error) return toast27(error.message, 1);
    await sb.from("ia_calificaciones").insert(nuevos.filter(x => x.tr.dataset.sug != null).map(x => ({ indicador_id: ind.id, estudiante_id: x.est, nivel_sugerido: Number(x.tr.dataset.sug), justificacion: x.tr.dataset.jus, nivel_final: x.nv, estado: Number(x.tr.dataset.sug) === x.nv ? "aprobada" : "cambiada", revisado_en: new Date().toISOString() })));
    toast27(`${nuevos.length} nota(s) guardada(s).`); renderCalificarIA27();
  };
}

// ═════════════ 📂 Portafolio y 🏅 insignias ═════════════
const TIPO_EV27 = { conocimiento: "🧠 Conocimiento", desempeno: "🛠️ Desempeño", producto: "📦 Producto" };
function tarjetasPortafolio27(ev, editable) {
  return ev.length ? `<div class="pf27">${ev.map(x => `<div class="pf27-c ${x.destacado ? "dest" : ""}"><div class="pf27-t">${x.destacado ? "⭐ " : ""}${esc27(x.titulo)}</div>
    <div class="p27-mut">${TIPO_EV27[x.tipo] || ""} · ${esc27(x.fecha)}${x.visible_familia ? "" : " · 🔒 solo docente"}</div>
    ${x.descripcion ? `<p>${esc27(x.descripcion)}</p>` : ""}${x.enlace ? `<p><a href="${esc27(x.enlace)}" target="_blank" rel="noopener">Abrir evidencia ↗</a></p>` : ""}
    ${x.comentario_docente ? `<div class="pf27-com">💬 ${esc27(x.comentario_docente)}</div>` : ""}
    ${editable ? `<div class="pf27-acc"><button class="btn small secondary" data-pfe="${x.id}">✏️</button><button class="btn small secondary" data-pfb="${x.id}">🗑️</button></div>` : ""}</div>`).join("")}</div>`
    : `<div class="p27-vacio">Todavía no hay evidencias en el portafolio.</div>`;
}
const insigniasHTML27 = L => L.length ? `<div class="ins27">${L.map(i => `<div class="ins27-c" title="${esc27(i.motivo || "")}"><span>${esc27(i.icono || "🏅")}</span><b>${esc27(i.titulo)}</b><small>${esc27(i.motivo || "")}</small></div>`).join("")}</div>` : `<p class="p27-mut">Todavía no tiene insignias.</p>`;
async function renderPortafolio27() {
  const { data: ests } = await sb.from("estudiantes").select("id,nombre,apellido1,apellido2,seccion").order("seccion").order("apellido1");
  const eid = sessionStorage.getItem("pf27_e") || "";
  app.innerHTML = cab27("📂 Portafolio de evidencias", "Las mejores evidencias de cada estudiante durante el año, con su comentario. El estudiante y su familia las ven en la plataforma y en el portal.") + `
    <div class="p27-barra"><label style="flex:1">Estudiante <select id="pf-e"><option value="">Escoja un estudiante…</option>${(ests || []).map(e => `<option value="${esc27(e.id)}" ${e.id === eid ? "selected" : ""}>${esc27(e.seccion)} · ${esc27(nom27(e))}</option>`).join("")}</select></label></div>
    <div id="pf-cuerpo"></div></div>`;
  bindTopbar();
  document.getElementById("pf-e").onchange = e => { sessionStorage.setItem("pf27_e", e.target.value); renderPortafolio27(); };
  const est = (ests || []).find(e => e.id === eid), cuerpo = document.getElementById("pf-cuerpo");
  if (!est) { cuerpo.innerHTML = `<div class="p27-vacio">Escoja un estudiante para ver o armar su portafolio.</div>`; return; }
  const [{ data: ev }, { data: ins }, { data: ents }] = await Promise.all([
    sb.from("portafolio_evidencias").select("*").eq("estudiante_id", eid).order("fecha", { ascending: false }),
    sb.from("insignias_otorgadas").select("*").eq("estudiante_id", eid).order("fecha"),
    sb.from("entregas_estudiantes").select("id,tarea_id,archivo_nombre,entregado_en,calificacion,entregas_tareas(titulo,componente,materia_id)").eq("estudiante_id", eid).order("entregado_en", { ascending: false }).limit(30)]);
  cuerpo.innerHTML = `<h2>${esc27(nom27(est))} <small class="p27-mut">${esc27(est.seccion)}</small></h2>
    <h3>🏅 Insignias</h3>${insigniasHTML27(ins || [])}
    <h3>📂 Evidencias</h3><p><button class="btn" id="pf-nueva">➕ Agregar evidencia</button></p>${tarjetasPortafolio27(ev || [], true)}
    ${(ents || []).length ? `<h3>📥 Entregas del estudiante (para agregar al portafolio)</h3><div class="b-lista b-c">${ents.map(x => `<div><span><b>${esc27((x.entregas_tareas || {}).titulo || "Entrega")}</b> <small>${esc27((x.entregas_tareas || {}).componente || "")} · ${esc27(String(x.entregado_en || "").slice(0, 10))}${x.calificacion ? ` · ${x.calificacion.puntos} de ${x.calificacion.total}` : ""}</small></span><button class="btn small secondary" data-imp="${x.id}">➕ Al portafolio</button></div>`).join("")}</div>` : ""}`;
  const form = (x, pre) => modalEvidencia27(est, x || null, pre);
  document.getElementById("pf-nueva").onclick = () => form();
  cuerpo.querySelectorAll("[data-pfe]").forEach(b => b.onclick = () => form((ev || []).find(x => x.id === Number(b.dataset.pfe))));
  cuerpo.querySelectorAll("[data-pfb]").forEach(b => b.onclick = async () => { if (!confirm("¿Quitar esta evidencia del portafolio? (No afecta notas.)")) return; await sb.from("portafolio_evidencias").delete().eq("id", b.dataset.pfb); renderPortafolio27(); });
  cuerpo.querySelectorAll("[data-imp]").forEach(b => b.onclick = () => { const x = ents.find(y => y.id === Number(b.dataset.imp)), t = x.entregas_tareas || {};
    form(null, { titulo: t.titulo || "Entrega", materia_id: t.materia_id, tipo: "producto", fecha: String(x.entregado_en || "").slice(0, 10) || hoy27(), descripcion: `Entrega: ${x.archivo_nombre || ""}${x.calificacion ? ` · calificada con ${x.calificacion.puntos} de ${x.calificacion.total}` : ""}` }); });
}
async function modalEvidencia27(est, x, pre) {
  const M = await materias27(), v = { tipo: "producto", fecha: hoy27(), visible_familia: true, ...(pre || {}), ...(x || {}) };
  const m = modal27(x ? "✏️ Editar evidencia" : "➕ Nueva evidencia · " + esc27(nom27(est)), `<div class="f27">
    <label class="f27-ancho">Título<input name="titulo" value="${esc27(v.titulo || "")}" placeholder="ej. Planilla de la empresa Café Mercedes"></label>
    <label>Sección<select name="materia_id">${optMaterias27(M, v.materia_id)}</select></label>
    <label>Tipo de evidencia<select name="tipo">${Object.entries(TIPO_EV27).map(([k, t]) => `<option value="${k}" ${v.tipo === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>
    <label>Fecha<input name="fecha" type="date" value="${esc27(v.fecha)}"></label>
    <label>Enlace (OneDrive, archivo)<input name="enlace" value="${esc27(v.enlace || "")}" placeholder="https://…"></label>
    <label class="f27-ancho">Descripción<textarea name="descripcion" rows="2">${esc27(v.descripcion || "")}</textarea></label>
    <label class="f27-ancho">Comentario del docente <button type="button" class="btn small secondary" id="ev-ia">✨ Redactar con IA</button><textarea name="comentario_docente" rows="3">${esc27(v.comentario_docente || "")}</textarea></label>
    <label><span><input type="checkbox" name="visible_familia" ${v.visible_familia ? "checked" : ""}> La familia la ve</span></label>
    <label><span><input type="checkbox" name="destacado" ${v.destacado ? "checked" : ""}> ⭐ Destacada</span></label></div>
    <p><button class="btn" id="ev-ok">Guardar</button></p>`, 720);
  m.el.querySelector("#ev-ia").onclick = async () => {
    const o = leerForm27(m.el), b = m.el.querySelector("#ev-ia"); b.disabled = true; b.textContent = "✨ Redactando…";
    try {
      const r = await api27("profe-ia", { accion: "asistente", docente: session.nombre, contexto: `Estudiante: ${est.nombre}, sección ${est.seccion}.`, mensajes: [{ role: "user", content: `Redactá un comentario de retroalimentación para el portafolio (2 o 3 oraciones, en segunda persona, motivador y específico: qué logró y qué puede mejorar). Solo el comentario, sin títulos.\nEvidencia: ${o.titulo}\nTipo: ${o.tipo}\nDescripción: ${o.descripcion}\nLo que yo observé: ${o.comentario_docente}` }] });
      m.el.querySelector("[name=comentario_docente]").value = r.texto.replace(/^["«]|["»]$/g, "");
    } catch (e) { toast27(e.message, 1); }
    b.disabled = false; b.textContent = "✨ Redactar con IA";
  };
  m.el.querySelector("#ev-ok").onclick = async () => {
    const o = leerForm27(m.el); if (!o.titulo.trim()) return toast27("Escriba el título.", 1);
    const fila = { ...o, materia_id: Number(o.materia_id) || null, estudiante_id: est.id };
    const { error } = x ? await sb.from("portafolio_evidencias").update(fila).eq("id", x.id) : await sb.from("portafolio_evidencias").insert(fila);
    if (error) return toast27(error.message, 1);
    m.cerrar(); toast27("Evidencia guardada."); renderPortafolio27();
  };
}
// Insignias automáticas: se calculan con los datos de la plataforma (no cambian notas).
const INSIGNIAS27 = [
  { clave: "asistencia_perfecta", icono: "🎯", titulo: "Asistencia perfecta", regla: "Sin ausencias injustificadas, con 10 lecciones o más", ok: (f, d) => d.impartidas >= 10 && f.ausIn === 0 },
  { clave: "puntual", icono: "⏰", titulo: "Siempre a tiempo", regla: "Entregó a tiempo todas las tareas (3 o más)", ok: f => f.totalTareas >= 3 && f.entregadasATiempo === f.totalTareas },
  { clave: "avanzado", icono: "🌟", titulo: "Nivel Avanzado", regla: "5 indicadores o más con el puntaje máximo", ok: f => f.avanzados >= 5 },
  { clave: "constante", icono: "🔥", titulo: "Constancia", regla: "Entró a la plataforma 15 días distintos o más (últimos 60 días)", ok: f => f.diasIngreso >= 15 },
  { clave: "simuladores", icono: "🎮", titulo: "Explorador de simuladores", regla: "10 ingresos o más a simuladores y juegos", ok: f => f.modulos >= 10 },
  { clave: "excelencia", icono: "🏆", titulo: "Excelencia", regla: "Nota en curso de 90 o más", ok: f => f.nota != null && f.nota >= 90 }];
async function renderInsignias27() {
  const M = await materias27();
  const { data: dadas } = await sb.from("insignias_otorgadas").select("*, estudiantes(nombre,apellido1,apellido2,seccion)").order("fecha", { ascending: false }).limit(500);
  const { data: ests } = await sb.from("estudiantes").select("id,nombre,apellido1,apellido2,seccion").order("seccion").order("apellido1");
  app.innerHTML = cab27("🏅 Insignias y logros", "Reconocimientos que motivan: unos se calculan solos con los datos de la plataforma y otros los da usted. Los ven el estudiante y su familia.") + `
    <div class="b-c" style="margin-bottom:14px"><h3>Insignias automáticas</h3><div class="ins27">${INSIGNIAS27.map(i => `<div class="ins27-c"><span>${i.icono}</span><b>${i.titulo}</b><small>${i.regla}</small></div>`).join("")}</div>
      <p><button class="btn" id="in-calc">⚙️ Revisar y otorgar las automáticas</button> <span class="p27-mut" id="in-st"></span></p></div>
    <div class="b-c" style="margin-bottom:14px"><h3>Dar una insignia</h3><div class="f27">
      <label>Estudiante<select id="in-e">${(ests || []).map(e => `<option value="${esc27(e.id)}">${esc27(e.seccion)} · ${esc27(nom27(e))}</option>`).join("")}</select></label>
      <label>Ícono<input id="in-i" value="🏅" maxlength="4"></label>
      <label>Título<input id="in-t" placeholder="ej. Mejor exposición"></label>
      <label class="f27-ancho">Motivo<input id="in-mo" placeholder="ej. Explicó con claridad el cálculo del aguinaldo"></label></div>
      <p><button class="btn secondary" id="in-dar">🏅 Dar insignia</button></p></div>
    <h3>Insignias otorgadas (${(dadas || []).length})</h3>
    <div class="t27-scroll"><table class="t27"><thead><tr><th>Fecha</th><th>Estudiante</th><th>Insignia</th><th>Motivo</th><th></th></tr></thead><tbody>
    ${(dadas || []).map(d => `<tr><td>${esc27(d.fecha)}</td><td>${esc27(nom27(d.estudiantes))} <small>${esc27((d.estudiantes || {}).seccion || "")}</small></td><td>${esc27(d.icono)} ${esc27(d.titulo)}${d.automatica ? " <small>(auto)</small>" : ""}</td><td><small>${esc27(d.motivo || "")}</small></td><td><button class="btn small secondary" data-qi="${d.id}">Quitar</button></td></tr>`).join("") || `<tr><td colspan="5">Todavía no hay insignias.</td></tr>`}</tbody></table></div></div>`;
  bindTopbar();
  document.querySelectorAll("[data-qi]").forEach(b => b.onclick = async () => { if (!confirm("¿Quitar esta insignia?")) return; await sb.from("insignias_otorgadas").delete().eq("id", b.dataset.qi); renderInsignias27(); });
  document.getElementById("in-dar").onclick = async () => {
    const t = document.getElementById("in-t").value.trim(); if (!t) return toast27("Escriba el título de la insignia.", 1);
    const clave = "manual_" + t.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "_").slice(0, 40);
    const { error } = await sb.from("insignias_otorgadas").insert({ estudiante_id: document.getElementById("in-e").value, clave, titulo: t, icono: document.getElementById("in-i").value || "🏅", motivo: document.getElementById("in-mo").value.trim() });
    if (error) return toast27(/duplicate/.test(error.message) ? "Ese estudiante ya tiene esa insignia." : error.message, 1);
    toast27("Insignia otorgada."); renderInsignias27();
  };
  document.getElementById("in-calc").onclick = async () => {
    const st = document.getElementById("in-st"), b = document.getElementById("in-calc"); b.disabled = true;
    try {
      const nuevas = [];
      for (const m of M) {
        st.textContent = `Revisando ${m.seccion}…`;
        const d = await datosMateria27(m.id);
        d.filas.forEach(f => INSIGNIAS27.forEach(i => { if (i.ok(f, d)) nuevas.push({ estudiante_id: f.est.id, clave: i.clave + "_" + m.id, titulo: i.titulo, icono: i.icono, motivo: `${i.regla} · ${m.seccion}`, automatica: true }); }));
      }
      const ya = new Set((dadas || []).map(x => x.estudiante_id + "|" + x.clave)), L = nuevas.filter(x => !ya.has(x.estudiante_id + "|" + x.clave));
      if (L.length) { const { error } = await sb.from("insignias_otorgadas").upsert(L, { onConflict: "estudiante_id,clave", ignoreDuplicates: true }); if (error) throw error; }
      toast27(L.length ? `${L.length} insignia(s) nueva(s) otorgada(s).` : "No hay insignias nuevas por ahora."); renderInsignias27();
    } catch (e) { st.textContent = ""; toast27(e.message, 1); b.disabled = false; }
  };
}
// Vista del estudiante
async function renderMiPortafolio27() {
  const id = previewEstudianteId || session.id;
  const [{ data: ev }, { data: ins }] = await Promise.all([
    sb.from("portafolio_evidencias").select("*").eq("estudiante_id", id).order("destacado", { ascending: false }).order("fecha", { ascending: false }),
    sb.from("insignias_otorgadas").select("*").eq("estudiante_id", id).order("fecha")]);
  app.innerHTML = `${topbar()}<div class="wrap p27"><a href="#/" class="btn secondary small">&larr; Volver</a>
    <h1>🏅 Mis logros y portafolio</h1><p class="p27-mut">Sus insignias y las evidencias que el profesor guardó de su trabajo.</p>
    <h3>🏅 Mis insignias</h3>${insigniasHTML27(ins || [])}<h3>📂 Mi portafolio</h3>${tarjetasPortafolio27(ev || [], false)}</div>`;
  bindTopbar();
}

// ═════════════ 📱 Avisos al celular de las familias ═════════════
const IDIOMAS27 = [["en", "Inglés"], ["fr", "Francés"], ["pt", "Portugués"], ["zh", "Chino"], ["it", "Italiano"], ["de", "Alemán"]];
async function renderAvisosCelular27() {
  app.innerHTML = cab27("📱 Avisos al celular", "Las familias que activan los avisos en el portal (botón «🔔 Activar avisos») reciben un aviso en el teléfono, aunque no tengan el portal abierto.") + `
    <div class="b-c" style="margin-bottom:14px"><h3>¿Cuántas familias los tienen activados?</h3><p><input id="ac-pin" type="password" inputmode="numeric" placeholder="Su PIN de docente" style="max-width:200px"> <button class="btn secondary" id="ac-ver">Ver</button></p><div id="ac-est"></div></div>
    <div class="b-c"><h3>Enviar un aviso</h3><p><button class="btn" id="ac-nuevo">📱 Escribir aviso</button></p>
      <p class="p27-mut">Cómo lo activan las familias: entran al Portal de familias desde el teléfono y tocan «🔔 Activar avisos en este teléfono». En iPhone primero deben agregar el portal a la pantalla de inicio (Compartir → «Agregar a inicio»).</p></div></div>`;
  bindTopbar();
  document.getElementById("ac-nuevo").onclick = () => modalAviso27({});
  document.getElementById("ac-ver").onclick = async () => {
    try { const r = await api27("push", { accion: "estado", pin: document.getElementById("ac-pin").value.trim() });
      document.getElementById("ac-est").innerHTML = `<p><b>${r.familias}</b> familia(s) · ${r.telefonos} teléfono(s)</p>${Object.entries(r.porSeccion).map(([s, n]) => `<span class="b-pill">${esc27(s)}: ${n}</span> `).join("")}`;
    } catch (e) { toast27(e.message, 1); }
  };
}
async function modalAviso27(pre) {
  const { data: ests } = await sb.from("estudiantes").select("id,nombre,apellido1,apellido2,seccion").order("seccion").order("apellido1");
  const secs = [...new Set((ests || []).map(e => e.seccion).filter(Boolean))].sort();
  const m = modal27("📱 Aviso al celular de las familias", `<div class="f27">
    <label class="f27-ancho">Para<select id="av-para"><option value="todos">Todas las familias</option>${secs.map(s => `<option value="${esc27(s)}">Sección ${esc27(s)}</option>`).join("")}<optgroup label="Un estudiante">${(ests || []).map(e => `<option value="${esc27(e.id)}" ${pre.para === e.id ? "selected" : ""}>${esc27(nom27(e))} (${esc27(e.seccion)})</option>`).join("")}</optgroup></select></label>
    <label class="f27-ancho">Título (corto)<input id="av-t" maxlength="80" value="${esc27(pre.titulo || "")}"></label>
    <label class="f27-ancho">Mensaje (máx. 300 caracteres)<textarea id="av-x" maxlength="300" rows="4">${esc27(pre.texto || "")}</textarea></label>
    <label>Traducir a<select id="av-idi"><option value="">(no traducir)</option>${IDIOMAS27.map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
    <label>&nbsp;<button type="button" class="btn small secondary" id="av-mej">✨ Mejorar redacción</button></label>
    <label>Su PIN de docente<input id="av-pin" type="password" inputmode="numeric"></label>
    <label><span><input type="checkbox" id="av-portal" checked> Publicarlo también en «Avisos» del portal</span></label></div>
    <p><button class="btn" id="av-ok">📤 Enviar</button></p><div id="av-res"></div>`, 640);
  const $m = s => m.el.querySelector(s);
  $m("#av-mej").onclick = async () => {
    const b = $m("#av-mej"); b.disabled = true;
    try { const r = await api27("profe-ia", { accion: "asistente", docente: session.nombre, contexto: "", mensajes: [{ role: "user", content: `Mejorá este aviso para familias: claro, amable y de máximo 280 caracteres. Respondé solo con dos renglones: TITULO| … y TEXTO| …\nTítulo: ${$m("#av-t").value}\nMensaje: ${$m("#av-x").value}` }] });
      const t = r.texto.match(/TITULO\|\s*(.+)/i), x = r.texto.match(/TEXTO\|\s*([\s\S]+)/i);
      if (t) $m("#av-t").value = t[1].trim().slice(0, 80); if (x) $m("#av-x").value = x[1].trim().slice(0, 300);
    } catch (e) { toast27(e.message, 1); }
    b.disabled = false;
  };
  $m("#av-ok").onclick = async () => {
    const b = $m("#av-ok"), res = $m("#av-res"); let titulo = $m("#av-t").value.trim(), texto = $m("#av-x").value.trim();
    if (!titulo || !texto) return toast27("Escriba el título y el mensaje.", 1);
    b.disabled = true; res.innerHTML = "<p>Enviando…</p>";
    try {
      const idi = $m("#av-idi").value;
      if (idi) { const tr = await api27("profe-ia", { accion: "traducir", idioma: idi, textos: [titulo, texto] }); titulo = `${titulo} / ${tr.textos[0]}`.slice(0, 80); texto = `${texto}\n\n${tr.textos[1]}`.slice(0, 300); }
      const para = $m("#av-para").value;
      const r = await api27("push", { accion: "enviar", pin: $m("#av-pin").value.trim(), para, titulo, texto });
      if ($m("#av-portal").checked) {
        const { data: reg } = await sb.from("trabajos_cotidianos").select("id,contenido_actividad").eq("contenido_actividad->>estrategia", "portal_padres").order("id").limit(1);
        if (reg && reg[0]) { const C = reg[0].contenido_actividad || {}; C.avisos = [...(C.avisos || []), { id: Date.now().toString(36), fecha: hoy27(), titulo, texto, para }];
          await sb.from("trabajos_cotidianos").update({ contenido_actividad: C }).eq("id", reg[0].id); }
      }
      res.innerHTML = `<p class="p27-ok">✅ Enviado a ${r.enviados} teléfono(s).${r.fallos ? ` ${r.fallos} no se pudieron entregar.` : ""} ${r.nota ? esc27(r.nota) : ""}</p>`;
    } catch (e) { res.innerHTML = `<p class="p27-mal">${esc27(e.message)}</p>`; }
    b.disabled = false;
  };
}

// ═════════════ Portada: tarjeta de alerta temprana ═════════════
async function alertaPortada27() {
  const bento = document.querySelector(".bento"); if (!bento || document.getElementById("b-alerta27")) return;
  bento.insertAdjacentHTML("beforeend", `<a class="b-c b-ancho b-lista" id="b-alerta27" href="#/alertas"><h3>⚠️ Alerta temprana</h3><p class="b-vacio">Calculando…</p></a>
    <a class="b-c b-ancho" href="#/asistente" style="background:linear-gradient(135deg,#fff7e6,#ffe8f3)"><h3>✨ Asistente IA del profe</h3><p class="b-m">Ítems de prueba, rúbricas 1-3, avisos a familias, planes de clase y análisis de su grupo, con los datos de sus secciones.</p></a>`);
  try {
    const L = (await riesgoTodas27()).filter(f => f.riesgo !== "bien");
    const c = document.getElementById("b-alerta27"); if (!c) return;
    c.innerHTML = `<h3>⚠️ Alerta temprana · ${L.length} estudiante${L.length === 1 ? "" : "s"}</h3>` + (L.slice(0, 5).map(f => `<div><span><b>${esc27(nom27(f.est))}</b> <small>${esc27(f.materia.seccion)} · ${esc27(f.motivos[0] || "")}</small></span><span class="r27 r27-${f.riesgo}">${f.riesgo === "alto" ? "Alto" : "Atención"}</span></div>`).join("") || `<p class="b-vacio">Nadie en riesgo por ahora. 🎉</p>`);
  } catch (e) { const c = document.getElementById("b-alerta27"); if (c) c.innerHTML = "<h3>⚠️ Alerta temprana</h3><p class='b-vacio'>Toque para ver.</p>"; }
}

// ═════════════ Enganches con la plataforma ═════════════
(function () {
  const rh = renderHome;
  renderHome = async function () { await rh.apply(this, arguments); alertaPortada27(); };
  const bt = bindTopbar;
  bindTopbar = function () { const r = bt.apply(this, arguments); try { fab27(); } catch (e) {} return r; };
  window.addEventListener("hashchange", () => { if (location.hash === "#/asistente") document.getElementById("fab27")?.remove(); });
})();

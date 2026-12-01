// Plataforma 2027 · Juegos y simuladores dentro de la evaluación (pedido del docente, 01-12-2026: opción A + B).
//  A · 🔗 Ligar al indicador: un indicador de Trabajo cotidiano, Tareas o Proyectos puede tener como evidencia uno o
//      varios juegos/simuladores/actividades de la plataforma (todos guardan su % en actividades_estudiante) o una
//      práctica de convocatoria o una práctica del Aula de Conta (mejor % de sus evaluaciones). Con la escala (85 % → 3, 60 % → 2, 35 % → 1, menos → 0) la plataforma PROPONE el nivel;
//      el docente lo revisa y guarda (los puntos del juego no son la nota: solo son evidencia).
//  B · 🗂️ Evidencias: bandeja por materia con todo lo que hicieron los estudiantes en juegos y simuladores, con
//      «➕ Al portafolio» (el portafolio de evidencias es parte del trabajo cotidiano en la ETP).
// Usa: esc27, modal27, toast27, todas27, nom27, r1 (profe-2027.js) · datosEval27, tablaCalificar27, INSTR27 (evaluacion-2027.js).

const ESCALA27 = { 3: 85, 2: 60, 1: 35 };
const NOMBRE_SIM27 = { liquidacion_laboral: "Liquidaciones", rubrica_directa: "Simulador", tiradera: "La Tiradera", seleccion: "Actividad", quiz: "Actividad" };
const nivelDe27 = (pct, esc) => { esc = esc || ESCALA27; return pct == null ? null : pct >= esc[3] ? 3 : pct >= esc[2] ? 2 : pct >= esc[1] ? 1 : 0; };
const tipoSim27 = t => { const C = t.contenido_actividad || {}; return C.simulador || NOMBRE_SIM27[C.estrategia] || (/tiradera/i.test(t.titulo || "") ? "La Tiradera" : NOMBRE_SIM27[t.tipo_actividad] || "Actividad"); };

// Todo lo que hicieron los estudiantes de una materia en juegos, simuladores y actividades de la plataforma.
async function evidenciasMateria27(mid) {
  const { data: em } = await sb.from("estudiante_materias").select("estudiante_id").eq("materia_id", mid);
  const ids = (em || []).map(x => x.estudiante_id);
  if (!ids.length) return { ids, trabajos: [], res: [], conv: [], aula: [] };
  const [res, conv, aulaR] = await Promise.all([
    todas27(() => sb.from("actividades_estudiante").select("trabajo_id,estudiante_id,porcentaje,puntaje,completado,actualizado_en,creado_en").in("estudiante_id", ids).order("creado_en")),
    todas27(() => sb.from("convocatoria_practicas").select("estudiante_id,practica,aciertos,total,intentos,actualizado").in("estudiante_id", ids).order("id")),
    sb.rpc("aula_conta_resumen", { ids })]);
  // Aula de Conta: mejor % de las evaluaciones de cada práctica (empresa), resumido en la base de datos.
  const aula = ((aulaR && aulaR.data) || []).map(a => ({ ...a, mejor: a.mejor == null ? null : Number(a.mejor) }));
  const tIds = [...new Set(res.map(r => r.trabajo_id).filter(Boolean))];
  const { data: trabajos } = tIds.length ? await sb.from("trabajos_cotidianos").select("id,titulo,tipo_actividad,fecha,creado_en,contenido_actividad").in("id", tIds) : { data: [] };
  return { ids, aula, trabajos: (trabajos || []).filter(t => !/^(portal_padres|plan_2027|plan_practica|encargados|notas_periodo|ajustes_nota)$/.test((t.contenido_actividad || {}).estrategia || "")), res, conv };
}
// % de un estudiante en una fuente.
function pctFuente27(ev, f, estId) {
  if (f.tipo === "aula") { const a = ev.aula.find(x => x.estudiante_id === estId && x.clave === f.clave); return a ? a.mejor : null; }
  if (f.tipo === "convocatoria") { const c = ev.conv.find(x => x.estudiante_id === estId && x.practica === f.practica); return c && c.total ? 100 * c.aciertos / c.total : null; }
  const L = ev.res.filter(r => r.trabajo_id === f.trabajo_id && r.estudiante_id === estId && r.porcentaje != null);
  if (!L.length) return null;
  const v = L.map(r => Number(r.porcentaje));
  return f.modo === "promedio" ? v.reduce((a, b) => a + b, 0) / v.length : f.modo === "ultimo" ? v[v.length - 1] : Math.max(...v);
}
// Nivel propuesto para un indicador combinando sus fuentes (mejor, promedio o última según la primera fuente).
function propuestaIndicador27(ev, fuentes, estId) {
  const P = fuentes.map(f => ({ f, p: pctFuente27(ev, f, estId) })).filter(x => x.p != null);
  if (!P.length) return null;
  const modo = fuentes[0].modo || "mejor", ps = P.map(x => x.p);
  const pct = modo === "promedio" ? ps.reduce((a, b) => a + b, 0) / ps.length : Math.max(...ps);
  return { pct: r1(pct), nivel: nivelDe27(pct, fuentes[0].escala) };
}

// ═════════════ A · 🔗 Ligar juegos o simuladores a un indicador ═════════════
async function ligarFuentes27(m, ind, alGuardar) {
  const [ev, { data: ya }] = await Promise.all([evidenciasMateria27(m.id), sb.from("indicador_fuentes").select("*").eq("indicador_id", ind.id)]);
  const escala = (ya && ya[0] && ya[0].escala) || ESCALA27, modo = (ya && ya[0] && ya[0].modo) || "mejor";
  const ligado = f => (ya || []).some(y => y.tipo === f.tipo && (f.tipo === "convocatoria" ? y.practica === f.practica : f.tipo === "aula" ? y.clave === f.clave : y.trabajo_id === f.trabajo_id));
  const N = ev.ids.length;
  const opciones = [...ev.trabajos.map(t => ({ tipo: "trabajo", trabajo_id: t.id, titulo: t.titulo || "Actividad", sub: tipoSim27(t), n: new Set(ev.res.filter(r => r.trabajo_id === t.id).map(r => r.estudiante_id)).size })),
    ...[...new Set(ev.conv.map(c => c.practica))].sort().map(p => ({ tipo: "convocatoria", practica: p, titulo: "Práctica de convocatoria " + p, sub: "Convocatoria", n: ev.conv.filter(c => c.practica === p).length })),
    ...[...new Set(ev.aula.filter(a => a.mejor != null).map(a => a.clave))].map(k => { const A = ev.aula.filter(a => a.clave === k && a.mejor != null); return { tipo: "aula", clave: k, titulo: "Aula de Conta · " + A[0].nombre, sub: "Aula de Conta (evaluaciones)", n: A.length }; })];
  const md = modal27(`🔗 Juegos y simuladores como evidencia · ${esc27(ind.letra ? ind.letra + ". " : "")}${esc27(ind.descripcion).slice(0, 60)}`, `
    <p class="p27-mut">Escoja qué juegos, simuladores o actividades de la plataforma sirven de evidencia para este indicador. Su porcentaje de logro <b>propone</b> el nivel; usted lo revisa antes de guardar la nota.</p>
    ${opciones.length ? `<div class="ev27-ras">${opciones.map((o, k) => `<label class="ev27-rach"><input type="checkbox" data-o="${k}" ${ligado(o) ? "checked" : ""}><span><b>${esc27(o.titulo)}</b> <small class="p27-mut">${esc27(o.sub)} · ${o.n} de ${N} estudiantes con resultado</small></span></label>`).join("")}</div>`
      : `<div class="p27-vacio">Todavía ningún estudiante de esta sección tiene resultados en juegos o simuladores. Cuando los usen, aparecerán aquí.</div>`}
    <h4 style="margin:.8rem 0 .3rem">Escala para proponer el nivel</h4>
    <div class="f27"><label>3 · Avanzado desde<input type="number" name="e3" min="1" max="100" value="${escala[3]}"></label><label>2 · Intermedio desde<input type="number" name="e2" min="1" max="100" value="${escala[2]}"></label>
      <label>1 · Inicial desde<input type="number" name="e1" min="0" max="100" value="${escala[1]}"></label>
      <label>Si hay varios intentos o fuentes<select name="modo"><option value="mejor" ${modo === "mejor" ? "selected" : ""}>Tomar el mejor</option><option value="promedio" ${modo === "promedio" ? "selected" : ""}>Promediar</option><option value="ultimo" ${modo === "ultimo" ? "selected" : ""}>Tomar el último</option></select></label></div>
    <p class="p27-mut">Menos del mínimo de Inicial = 0. Escala usada en La Tiradera: 85 % / 60 % / 35 %.</p>
    <p><button class="btn" id="lf-ok">💾 Guardar enlaces</button></p>`, 760);
  md.el.querySelector("#lf-ok").onclick = async () => {
    const o = leerForm27(md.el), esc = { 3: Number(o.e3), 2: Number(o.e2), 1: Number(o.e1) };
    if (!(esc[3] > esc[2] && esc[2] > esc[1] && esc[1] >= 0 && esc[3] <= 100)) return toast27("La escala debe bajar de Avanzado a Inicial (por ejemplo 85, 60, 35).", 1);
    const sel = [...md.el.querySelectorAll("[data-o]:checked")].map(c => opciones[c.dataset.o]);
    await sb.from("indicador_fuentes").delete().eq("indicador_id", ind.id);
    if (sel.length) {
      const { error } = await sb.from("indicador_fuentes").insert(sel.map(s => ({ indicador_id: ind.id, tipo: s.tipo, trabajo_id: s.trabajo_id || null, practica: s.practica || null, clave: s.clave || null, titulo: s.titulo, escala: esc, modo: o.modo })));
      if (error) return toast27(error.message, 1);
    }
    md.cerrar(); toast27(sel.length ? `${sel.length} evidencia(s) ligada(s).` : "Se quitaron los enlaces."); alGuardar && alGuardar();
  };
}
// Calificar un indicador con las propuestas de sus simuladores ya puestas (pendientes de guardar).
async function calificarConSimuladores27(m, indId, alGuardar) {
  const [d, ev, { data: fuentes }] = await Promise.all([datosEval27(m.id), evidenciasMateria27(m.id), sb.from("indicador_fuentes").select("*").eq("indicador_id", indId)]);
  const i = d.I.find(x => x.id === indId); if (!i) return;
  const F = fuentes || [], inicial = {}, detalle = {};
  d.ests.forEach(e => { const p = propuestaIndicador27(ev, F, e.id); if (!p) return; detalle[e.id] = p;
    const ant = (d.nota[e.id] || {})[i.id]; if (ant == null || Number(ant) !== p.nivel) inicial[i.id + "|" + e.id] = p.nivel; });
  const crit = (d.critDe[i.id] || []).sort((a, b) => a.puntaje - b.puntaje);
  const md = modal27(`⚡ Calificar con simuladores · ${esc27(i.letra ? i.letra + ". " : "")}${esc27(i.descripcion).slice(0, 60)}`, `
    <p class="p27-mut">Evidencias: ${F.map(f => `<b>${esc27(f.titulo || "")}</b>`).join(", ") || "ninguna"} · escala ${F[0] ? `${F[0].escala[3]} / ${F[0].escala[2]} / ${F[0].escala[1]} %` : ""}.
      Las celdas marcadas son <b>propuestas</b>: revíselas, cambie lo que quiera y toque Guardar. ${Object.keys(inicial).length} propuesta(s) nueva(s).</p>
    ${crit.length ? `<ul class="p27-niv">${crit.map(c => `<li><b>${c.puntaje} · ${esc27(c.nivel || "")}</b> ${esc27(c.descripcion || "")}</li>`).join("")}</ul>` : ""}
    <div class="ev27-leyenda">${d.ests.map(e => detalle[e.id] ? `<span>${esc27(nom27(e))}: <b>${detalle[e.id].pct} %</b> → nivel ${detalle[e.id].nivel}</span>` : `<span>${esc27(nom27(e))}: sin resultado en los simuladores</span>`).join("")}</div>
    <div id="cs-tabla"></div>`, 820);
  tablaCalificar27(d, [i], md.el.querySelector("#cs-tabla"), alGuardar, inicial);
}

// ═════════════ B · 🗂️ Bandeja de evidencias de la materia ═════════════
async function bandejaEvidencias27(m, cont) {
  cont.innerHTML = `<p class="p27-mut">Cargando evidencias…</p>`;
  const [ev, d, { data: fuentes }] = await Promise.all([evidenciasMateria27(m.id), datosEval27(m.id), sb.from("indicador_fuentes").select("*")]);
  const indIds = new Set(d.I.map(i => i.id)), F = (fuentes || []).filter(f => indIds.has(f.indicador_id));
  const N = d.ests.length, letra = id => { const i = d.I.find(x => x.id === id); return i ? (i.letra || "•") : "?"; };
  const filas = [...ev.trabajos.map(t => { const R = ev.res.filter(r => r.trabajo_id === t.id && r.porcentaje != null), est = new Set(R.map(r => r.estudiante_id));
      const mejores = [...est].map(e => Math.max(...R.filter(r => r.estudiante_id === e).map(r => Number(r.porcentaje))));
      return { tipo: "trabajo", id: t.id, titulo: t.titulo || "Actividad", sub: tipoSim27(t), n: est.size, prom: mejores.length ? r1(mejores.reduce((a, b) => a + b, 0) / mejores.length) : null, fecha: String(t.fecha || t.creado_en || "").slice(0, 10), lig: F.filter(f => f.tipo === "trabajo" && f.trabajo_id === t.id) }; }),
    ...[...new Set(ev.conv.map(c => c.practica))].sort().map(p => { const C = ev.conv.filter(c => c.practica === p && c.total);
      return { tipo: "convocatoria", id: p, titulo: "Práctica de convocatoria " + p, sub: "Convocatoria", n: C.length, prom: C.length ? r1(C.reduce((a, c) => a + 100 * c.aciertos / c.total, 0) / C.length) : null, fecha: "", lig: F.filter(f => f.tipo === "convocatoria" && f.practica === p) }; }),
    ...[...new Set(ev.aula.filter(a => a.mejor != null).map(a => a.clave))].map(k => { const A = ev.aula.filter(a => a.clave === k && a.mejor != null);
      return { tipo: "aula", id: k, titulo: "Aula de Conta · " + A[0].nombre, sub: "Aula de Conta", n: A.length, prom: r1(A.reduce((s, a) => s + a.mejor, 0) / A.length), fecha: String(A.reduce((x, a) => a.actualizado > x ? a.actualizado : x, "")).slice(0, 10), lig: F.filter(f => f.tipo === "aula" && f.clave === k) }; })]
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  let eid = sessionStorage.getItem("evb27_" + m.id) || "", vista = sessionStorage.getItem("evv27_" + m.id) || "exp";
  const pintar = () => {
    const e = d.ests.find(x => x.id === eid);
    const sub = `<div class="ev27-subtabs"><button type="button" data-v="exp" class="${vista === "exp" ? "on" : ""}">👤 Expediente por estudiante</button><button type="button" data-v="act" class="${vista === "act" ? "on" : ""}">🎮 Actividades de la sección</button></div>`;
    if (vista === "exp") {
      const i = d.ests.findIndex(x => x.id === eid);
      cont.innerHTML = `${sub}<p class="p27-mut">Todo lo de cada estudiante en ${esc27(m.nombre)}: sus calificaciones con la retroalimentación, lo que hizo en las plataformas (con sus respuestas), los archivos que subió y su portafolio. Se llena solo cada vez que trabaja o sube algo.</p>
        <div class="p27-barra xp27-sel"><button type="button" class="btn small secondary" id="xp-ant" ${i <= 0 ? "disabled" : ""}>‹</button><label style="flex:1">Estudiante <select id="evb-e"><option value="">Escoja…</option>${d.ests.map(x => `<option value="${esc27(x.id)}" ${x.id === eid ? "selected" : ""}>${esc27(nom27(x))}</option>`).join("")}</select></label><button type="button" class="btn small secondary" id="xp-sig" ${i < 0 || i >= d.ests.length - 1 ? "disabled" : ""}>›</button></div>
        <div id="evb-est">${e ? "" : `<p class="p27-mut">Escoja un estudiante para ver su expediente.</p>`}</div>`;
      const ir = k => { eid = d.ests[k].id; try { sessionStorage.setItem("evb27_" + m.id, eid); } catch (er) {} pintar(); };
      cont.querySelector("#xp-ant").onclick = () => i > 0 && ir(i - 1);
      cont.querySelector("#xp-sig").onclick = () => i < d.ests.length - 1 && ir(i + 1);
      if (e && typeof expedienteEstudiante27 === "function") expedienteEstudiante27(m, d, ev, e, cont.querySelector("#evb-est"));
    } else {
    cont.innerHTML = `${sub}<p class="p27-mut">Todo lo que los estudiantes de ${esc27(m.seccion)} hicieron en juegos, simuladores y actividades de la plataforma. Los puntos del juego <b>no son la nota</b>: son evidencia para el nivel del indicador y para el portafolio.</p>
      <h3>🎮 Actividades con resultados</h3>
      ${filas.length ? `<div class="t27-scroll"><table class="t27"><thead><tr><th>Actividad</th><th>Tipo</th><th class="n">Estudiantes</th><th class="n">Promedio</th><th>Evidencia de</th><th></th></tr></thead><tbody>
        ${filas.map((f, k) => `<tr><td><b>${esc27(f.titulo)}</b>${f.fecha ? `<br><small class="p27-mut">${esc27(f.fecha)}</small>` : ""}</td><td>${esc27(f.sub)}</td><td class="n">${f.n}/${N}</td><td class="n">${f.prom ?? "—"} %</td>
          <td>${f.lig.length ? f.lig.map(l => `<span class="b-pill">${esc27(letra(l.indicador_id))}</span>`).join(" ") : `<small class="p27-mut">sin ligar</small>`}</td><td><button type="button" class="btn small secondary" data-lig="${k}">🔗 Ligar a indicador</button></td></tr>`).join("")}</tbody></table></div>`
        : `<div class="p27-vacio">Todavía no hay resultados de juegos ni simuladores en esta sección.</div>`}
      <h3>➕ Pasar resultados al portafolio</h3>
      <div class="p27-barra"><label style="flex:1">Estudiante <select id="evb-e"><option value="">Escoja…</option>${d.ests.map(x => `<option value="${esc27(x.id)}" ${x.id === eid ? "selected" : ""}>${esc27(nom27(x))}</option>`).join("")}</select></label></div>
      <div id="evb-est">${e ? estudianteHTML(e) : `<p class="p27-mut">Escoja un estudiante para ver sus resultados y pasarlos al portafolio.</p>`}</div>`;
    }
    cont.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { vista = b.dataset.v; try { sessionStorage.setItem("evv27_" + m.id, vista); } catch (er) {} pintar(); });
    cont.querySelector("#evb-e").onchange = x => { eid = x.target.value; try { sessionStorage.setItem("evb27_" + m.id, eid); } catch (er) {} pintar(); };
    cont.querySelectorAll("[data-lig]").forEach(b => b.onclick = () => elegirIndicador(filas[b.dataset.lig]));
    cont.querySelectorAll("[data-port]").forEach(b => b.onclick = async () => {
      const [k, pct] = b.dataset.port.split("|"), f = filas[k];
      const { error } = await sb.from("portafolio_evidencias").insert({ estudiante_id: eid, materia_id: m.id, titulo: f.titulo, tipo: "desempeno", descripcion: `${f.sub}: ${pct} % de logro.`, visible_familia: true });
      if (error) return toast27(error.message, 1); b.disabled = true; b.textContent = "✓ En el portafolio";
    });
  };
  const estudianteHTML = e => {
    const L = filas.map((f, k) => { let pct = null, veces = 0;
      if (f.tipo === "trabajo") { const R = ev.res.filter(r => r.trabajo_id === f.id && r.estudiante_id === e.id && r.porcentaje != null); veces = R.length; if (R.length) pct = r1(Math.max(...R.map(r => Number(r.porcentaje)))); }
      else if (f.tipo === "aula") { const a = ev.aula.find(x => x.clave === f.id && x.estudiante_id === e.id); if (a && a.mejor != null) { pct = r1(a.mejor); veces = a.evaluaciones; } }
      else { const c = ev.conv.find(c => c.practica === f.id && c.estudiante_id === e.id); if (c && c.total) { pct = r1(100 * c.aciertos / c.total); veces = c.intentos || 1; } }
      return pct == null ? "" : `<div class="in27-mat"><span>🎮</span><span class="in27-mt"><b>${esc27(f.titulo)}</b><small>${esc27(f.sub)} · mejor resultado ${pct} % (nivel ${nivelDe27(pct)})${veces > 1 ? ` · ${veces} intentos` : ""}</small></span><button type="button" class="btn small secondary" data-port="${k}|${pct}">➕ Al portafolio</button></div>`; }).join("");
    return L || `<p class="p27-mut">${esc27(nom27(e))} todavía no tiene resultados en juegos ni simuladores.</p>`;
  };
  const elegirIndicador = f => {
    const L = d.I.filter(i => i.categoria !== "Pruebas");
    if (!L.length) return toast27("Primero cree indicadores en «📑 Plan de evaluación».", 1);
    const md = modal27("🔗 ¿De qué indicador es evidencia «" + esc27(f.titulo) + "»?", `<div class="ev27-ras">${L.map(i => `<button type="button" class="ev27-rach" data-i="${i.id}" style="text-align:left;cursor:pointer"><span><b>${esc27(i.letra || "•")}</b> [${esc27(i.categoria)}] ${esc27(i.descripcion)}</span></button>`).join("")}</div>`, 720);
    md.el.querySelectorAll("[data-i]").forEach(b => b.onclick = async () => {
      const ind = d.I.find(i => i.id === Number(b.dataset.i)), { data: ya } = await sb.from("indicador_fuentes").select("escala,modo").eq("indicador_id", ind.id).limit(1);
      const { error } = await sb.from("indicador_fuentes").insert({ indicador_id: ind.id, tipo: f.tipo, trabajo_id: f.tipo === "trabajo" ? f.id : null, practica: f.tipo === "convocatoria" ? f.id : null, clave: f.tipo === "aula" ? f.id : null, titulo: f.titulo, escala: (ya && ya[0] && ya[0].escala) || ESCALA27, modo: (ya && ya[0] && ya[0].modo) || "mejor" });
      if (error) return toast27(error.message, 1); md.cerrar(); toast27(`Ligada al indicador ${ind.letra || ""}. Califíquelo desde el Plan con «⚡».`); bandejaEvidencias27(m, cont);
    });
  };
  pintar();
}

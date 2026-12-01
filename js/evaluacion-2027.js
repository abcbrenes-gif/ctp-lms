// Plataforma 2027 · Evaluación MEP dentro de cada materia (pedido del docente, 01-12-2026: opciones B + A y C).
//  📑 Plan de evaluación (B): por período, cada componente con su porcentaje, lo planeado y alertas de normativa.
//  ➕ Crear evaluación (A): desde el plan o desde la fase 📊 Evaluación de cada tema: componente, RA,
//     indicador (verbo + contenido + condición), instrumento y descriptores Inicial (1) · Intermedio (2) · Avanzado (3).
//  📊 Calificaciones (C): libro por componente (Trabajo cotidiano, Tareas, Proyectos, Pruebas, Asistencia),
//     nota del período y anual (50 % I + 50 % II). Los cambios a notas que ya existían se confirman antes de guardar.
// Base: Decreto 45509-MEP (REAC), lineamientos DEVA y el programa de estudio (instrumentos técnicamente elaborados,
// portafolio de evidencias dentro del trabajo cotidiano, tareas fuera de horario lectivo, vacaciones y semana de pruebas).
// Usa: esc27, modal27, toast27, todas27, nom27, r1, api27, leerForm27 (profe-2027.js) y colorMat27 (materias-2027.js).

const COMP27 = [["Trabajo cotidiano", "🧩"], ["Tareas", "📝"], ["Proyectos", "🏗️"], ["Pruebas", "🧪"], ["Asistencia", "✋"]];
const INSTR27 = { escala: "Escala de desempeño", rubrica: "Rúbrica", cotejo: "Lista de cotejo" };
const NIVELES27 = [[1, "Inicial"], [2, "Intermedio"], [3, "Avanzado"]];
const PESO_AUS_EV27 = { ausente_injustificada: 1, tardia_leve: 0.5, tardia_grave: 1 };
const redondeoMEP27 = x => Math.floor(x + 0.5 + 1e-9); // decimales ≥ 0,50 suben al entero

async function datosEval27(mid) {
  mid = Number(mid);
  const [{ data: em }, { data: inds }, { data: cats }, { data: aj }, { data: lecs }, { data: pers }, { data: prog }, { data: nolec }, { data: tareasEnt }] = await Promise.all([
    sb.from("estudiante_materias").select("estudiante_id").eq("materia_id", mid),
    sb.from("indicadores").select("*").eq("materia_id", mid).order("categoria").order("orden").order("id"),
    sb.from("rubrica_categorias").select("nombre,porcentaje,orden").order("orden"),
    sb.from("trabajos_cotidianos").select("contenido_actividad").eq("contenido_actividad->>estrategia", "ajustes_nota").order("id").limit(1),
    sb.from("lecciones").select("id").eq("materia_id", mid),
    sb.from("periodos").select("*").order("orden").order("fecha_inicio"),
    sb.from("programa").select("id,unidad,resultados_aprendizaje(id,resultado,saberes)").eq("materia_id", mid).order("id"),
    sb.from("calendario_no_lectivo").select("*").order("inicio"),
    sb.from("entregas_tareas").select("id,titulo,fecha_limite,componente").eq("materia_id", mid)]);
  const ids = (em || []).map(x => x.estudiante_id), I = inds || [], iIds = I.map(i => i.id), lIds = (lecs || []).map(l => l.id);
  const [{ data: ests }, crit, cal, asis, port, fuentes] = await Promise.all([
    ids.length ? sb.from("estudiantes").select("id,nombre,apellido1,apellido2,seccion").in("id", ids).order("apellido1").order("apellido2").order("nombre") : { data: [] },
    iIds.length ? todas27(() => sb.from("criterios_indicador").select("indicador_id,puntaje,nivel,descripcion").in("indicador_id", iIds).order("id")) : [],
    iIds.length ? todas27(() => sb.from("calificaciones_indicador").select("indicador_id,estudiante_id,puntaje_obtenido").in("indicador_id", iIds).order("id")) : [],
    lIds.length ? todas27(() => sb.from("asistencia_lecciones").select("leccion_id,estudiante_id,fecha,estado").in("leccion_id", lIds).order("id")) : [],
    ids.length ? todas27(() => sb.from("portafolio_evidencias").select("estudiante_id,fecha,materia_id").in("estudiante_id", ids).order("id")) : [],
    iIds.length ? todas27(() => sb.from("indicador_fuentes").select("indicador_id,titulo").in("indicador_id", iIds).order("id")) : []]);
  const nota = {}; cal.forEach(c => { (nota[c.estudiante_id] = nota[c.estudiante_id] || {})[c.indicador_id] = Number(c.puntaje_obtenido); });
  const critDe = {}; crit.forEach(c => (critDe[c.indicador_id] = critDe[c.indicador_id] || []).push(c));
  const RA = (prog || []).flatMap(p => (p.resultados_aprendizaje || []).map((r, k) => ({ ...r, unidad: p.unidad })));
  return { mid, ests: ests || [], I, cats: cats || [], J: (((aj || [])[0] || {}).contenido_actividad || {}).justificados || {}, nota, critDe, asis, pers: pers || [], RA, nolec: nolec || [], port, fuentes, tareasEnt: tareasEnt || [] };
}
// ¿En qué período cae una fecha? (null = sin fecha o fuera de todos)
function periodoDe27(d, fecha) {
  if (!fecha) return null;
  const f = String(fecha).slice(0, 10);
  const p = d.pers.find(p => p.fecha_inicio && p.fecha_fin && f >= p.fecha_inicio && f <= p.fecha_fin);
  return p ? p.id : null;
}
// Nota de un estudiante en un período (o en todo el curso si per = null): misma lógica que la Rúbrica de la plataforma.
function notaEst27(d, estId, per) {
  const N = d.nota[estId] || {}, enPer = i => per == null || periodoDe27(d, i.fecha_evaluacion) === per;
  const comps = {}, pts = {}; let aporte = 0, pctEval = 0, academico = false;
  d.cats.forEach(c => {
    const pct = Number(c.porcentaje) || 0; let n = null;
    if (c.nombre === "Pruebas") {
      // Cada prueba aporta según su propio valor (peso_prueba), no según el % de toda la categoría.
      const L = d.I.filter(i => i.categoria === "Pruebas" && enPer(i) && i.peso_prueba != null && Number(i.puntaje_maximo) > 0 && N[i.id] != null);
      const pesos = L.reduce((a, i) => a + Number(i.peso_prueba), 0);
      if (pesos) {
        const ap = L.reduce((a, i) => a + N[i.id] / Number(i.puntaje_maximo) * Number(i.peso_prueba), 0);
        comps[c.nombre] = r1(ap / pesos * 100); pts[c.nombre] = r1(ap); aporte += ap; pctEval += pesos; academico = true;
      } else comps[c.nombre] = null;
      return;
    } else if (c.nombre === "Asistencia") {
      const A = d.asis.filter(a => per == null || periodoDe27(d, a.fecha) === per);
      const imp = new Set(A.map(a => a.leccion_id + "|" + a.fecha)).size;
      if (imp) { const aus = A.filter(a => a.estudiante_id === estId).reduce((s, a) => s + (PESO_AUS_EV27[a.estado] || 0), 0); n = Math.max(0, (1 - aus / imp) * 100); }
    } else {
      const L = d.I.filter(i => i.categoria === c.nombre && enPer(i) && N[i.id] != null && !d.J[`${estId}|${i.id}`]);
      const max = L.reduce((a, i) => a + Number(i.puntaje_maximo), 0);
      if (max) n = L.reduce((a, i) => a + N[i.id], 0) / max * 100;
    }
    comps[c.nombre] = n == null ? null : r1(n);
    if (n != null) { pts[c.nombre] = r1(n * pct / 100); aporte += n * pct / 100; pctEval += pct; if (c.nombre !== "Asistencia") academico = true; }
  });
  return { comps, pts, acumulado: r1(aporte), evaluado: pctEval, nota: academico ? r1(aporte) : null, proyeccion: academico && pctEval ? r1(aporte / pctEval * 100) : null };
}

// ═════════════ ➕ Crear o editar una evaluación (A y B) ═════════════
async function crearEvaluacion27(m, pre, alGuardar) {
  pre = pre || {};
  const d = pre.datos || await datosEval27(m.id);
  const ind = pre.indicador || null, critPrev = ind ? (d.critDe[ind.id] || []) : [];
  const nivTxt = n => (critPrev.find(c => Number(c.puntaje) === n) || {}).descripcion || "";
  const md = modal27(ind ? "✏️ Editar evaluación" : "➕ Nueva evaluación · " + esc27(m.seccion), `<div class="f27">
    <label>Componente<select name="categoria">${COMP27.filter(c => c[0] !== "Asistencia").map(([c, ic]) => `<option value="${c}" ${(ind ? ind.categoria : pre.categoria || "Trabajo cotidiano") === c ? "selected" : ""}>${ic} ${c}</option>`).join("")}</select></label>
    <label>Fecha de evaluación<input type="date" name="fecha_evaluacion" value="${esc27((ind && ind.fecha_evaluacion) || pre.fecha || "")}"></label>
    <label class="f27-ancho ev-ra">Resultado de aprendizaje<select name="resultado_id"><option value="">(escoja el RA del programa)</option>${d.RA.map((r, k) => `<option value="${r.id}" ${String((ind && ind.resultado_id) || pre.resultado_id || "") === String(r.id) ? "selected" : ""}>U${esc27(r.unidad || "")} · ${esc27(String(r.resultado).replace(/<[^>]+>/g, " ").slice(0, 120))}</option>`).join("")}</select></label>
    <label class="f27-ancho ev-ind">Indicador (verbo + contenido + condición) <button type="button" class="btn small secondary" id="ev-ia">✨ Redactar con IA</button><textarea name="descripcion" rows="2" placeholder="Registra en el libro diario las transacciones de pasivos según la normativa vigente">${esc27(ind ? ind.descripcion : "")}</textarea></label>
    <label class="ev-ind">Instrumento<select name="instrumento">${Object.entries(INSTR27).map(([k, t]) => `<option value="${k}" ${(ind && ind.instrumento || "escala") === k ? "selected" : ""}>${t}</option>`).join("")}</select></label>
    <label class="ev-ind">Lecciones (opcional)<input type="number" name="lecciones" min="0" value="${esc27((ind && ind.lecciones) || "")}"></label>
    ${NIVELES27.map(([n, t]) => `<label class="f27-ancho ev-ind">${n} · ${t} (descriptor observable)<textarea name="niv${n}" rows="2">${esc27(nivTxt(n))}</textarea></label>`).join("")}
    <label class="f27-ancho ev-pr">Nombre de la prueba<input name="nombre_prueba" value="${esc27(ind && ind.categoria === "Pruebas" ? ind.descripcion : "")}" placeholder="I Prueba escrita"></label>
    <label class="ev-pr">Total de puntos<input type="number" name="puntos" min="1" value="${esc27(ind && ind.categoria === "Pruebas" ? ind.puntaje_maximo : "")}"></label>
    <label class="ev-pr">Valor de la prueba (%)<input type="number" name="peso_prueba" min="1" max="100" step="0.5" value="${esc27(ind && ind.peso_prueba != null ? ind.peso_prueba : "")}"></label></div>
    <p class="p27-mut ev-ind" style="margin:.4rem 0 0">Se califica con 0 (sin evidencia), 1 Inicial, 2 Intermedio o 3 Avanzado.</p>
    <p class="p27-mut ev-pr" style="margin:.4rem 0 0">Las pruebas no llevan RA ni niveles: se califican con puntos reales y aportan según su propio valor.</p>
    <p><button class="btn" id="ev-ok">Guardar evaluación</button></p>`, 760);
  const $ = s => md.el.querySelector(s);
  const ajustar = () => { const pr = $("[name=categoria]").value === "Pruebas"; md.el.querySelectorAll(".ev-ind,.ev-ra").forEach(e => e.style.display = pr ? "none" : ""); md.el.querySelectorAll(".ev-pr").forEach(e => e.style.display = pr ? "" : "none"); };
  $("[name=categoria]").onchange = ajustar; ajustar();
  $("#ev-ia").onclick = async () => {
    const ra = d.RA.find(r => String(r.id) === $("[name=resultado_id]").value); if (!ra) return toast27("Escoja primero el resultado de aprendizaje.", 1);
    const b = $("#ev-ia"); b.disabled = true; b.textContent = "✨ Redactando…";
    try {
      const r = await api27("profe-ia", { accion: "asistente", docente: session.nombre, contexto: `Materia: ${m.nombre}, sección ${m.seccion}. Componente: ${$("[name=categoria]").value}. Instrumento: ${INSTR27[$("[name=instrumento]").value]}. ${pre.tema ? "Tema: " + pre.tema + "." : ""}`,
        mensajes: [{ role: "user", content: `Redactá UN indicador para este resultado de aprendizaje del programa de estudio del MEP: «${String(ra.resultado).replace(/<[^>]+>/g, " ")}».\nEl indicador lleva verbo en tercera persona + contenido + condición. Luego tres descriptores observables: Inicial (1), Intermedio (2) y Avanzado (3).${$("[name=descripcion]").value ? "\nIdea del docente: " + $("[name=descripcion]").value : ""}\nRespondé SOLO con JSON: {"indicador":"…","inicial":"…","intermedio":"…","avanzado":"…"}` }] });
      const j = JSON.parse((r.texto.match(/\{[\s\S]*\}/) || ["{}"])[0]);
      if (j.indicador) $("[name=descripcion]").value = j.indicador;
      if (j.inicial) $("[name=niv1]").value = j.inicial; if (j.intermedio) $("[name=niv2]").value = j.intermedio; if (j.avanzado) $("[name=niv3]").value = j.avanzado;
    } catch (e) { toast27("La IA no respondió bien: " + e.message, 1); }
    b.disabled = false; b.textContent = "✨ Redactar con IA";
  };
  $("#ev-ok").onclick = async () => {
    const o = leerForm27(md.el), pr = o.categoria === "Pruebas";
    let fila;
    if (pr) {
      if (!o.nombre_prueba.trim() || !(Number(o.puntos) > 0) || !(Number(o.peso_prueba) > 0)) return toast27("Escriba el nombre, el total de puntos y el valor de la prueba.", 1);
      fila = { materia_id: m.id, categoria: "Pruebas", descripcion: o.nombre_prueba.trim(), puntaje_maximo: Math.round(Number(o.puntos)), peso_prueba: Number(o.peso_prueba), fecha_evaluacion: o.fecha_evaluacion || null, resultado_id: null, letra: null, instrumento: null };
    } else {
      if (!o.resultado_id) return toast27("Escoja el resultado de aprendizaje (el indicador se deriva de él).", 1);
      if (!o.descripcion.trim()) return toast27("Escriba el indicador.", 1);
      if (!o.niv1.trim() || !o.niv2.trim() || !o.niv3.trim()) return toast27("Escriba los tres descriptores (Inicial, Intermedio y Avanzado).", 1);
      fila = { materia_id: m.id, categoria: o.categoria, descripcion: o.descripcion.trim(), puntaje_maximo: 3, resultado_id: Number(o.resultado_id), fecha_evaluacion: o.fecha_evaluacion || null, instrumento: o.instrumento, lecciones: Number(o.lecciones) || null, peso_prueba: null };
      if (pre.publicacion_id) fila.publicacion_id = pre.publicacion_id;
    }
    let id = ind && ind.id;
    if (ind) {
      if (ind.categoria !== fila.categoria && Object.values(d.nota).some(N => N[ind.id] != null) && !confirm(`Esta evaluación ya tiene notas y la va a pasar de «${ind.categoria}» a «${fila.categoria}». Las notas se mantienen pero cuentan en el otro componente. ¿Seguir?`)) return;
      const { error } = await sb.from("indicadores").update(fila).eq("id", ind.id); if (error) return toast27(error.message, 1);
    } else {
      const mismos = d.I.filter(i => i.categoria !== "Pruebas"), letras = new Set(mismos.map(i => i.letra));
      if (!pr) { let k = 0; while (letras.has(String.fromCharCode(65 + k))) k++; fila.letra = String.fromCharCode(65 + (k % 26)); }
      fila.orden = d.I.reduce((a, i) => Math.max(a, Number(i.orden) || 0), 0) + 1;
      const { data, error } = await sb.from("indicadores").insert(fila).select("id").maybeSingle(); if (error) return toast27(error.message, 1); id = data.id;
    }
    if (!pr) {
      const nuevos = NIVELES27.map(([n, t]) => ({ indicador_id: id, puntaje: n, nivel: t, descripcion: o["niv" + n].trim(), orden: n }));
      if (ind) await sb.from("criterios_indicador").delete().eq("indicador_id", id);
      const { error } = await sb.from("criterios_indicador").insert(nuevos); if (error) return toast27("Se guardó el indicador pero no los descriptores: " + error.message, 1);
    }
    md.cerrar(); toast27("Evaluación guardada."); if (alGuardar) alGuardar(id);
  };
}

// ═════════════ ✏️ Calificar (una evaluación o un componente entero) ═════════════
// Los cambios quedan pendientes hasta «Guardar»; si alguno cambia o borra una nota existente, se pide confirmación.
function tablaCalificar27(d, L, cont, alGuardar, inicial) {
  const pend = { ...(inicial || {}) }; // "ind|est" -> valor ("" = borrar); «inicial» = propuestas de simuladores
  const val = (i, e) => { const k = i.id + "|" + e; return k in pend ? pend[k] : (d.nota[e] || {})[i.id]; };
  const pintar = () => {
    const n = Object.keys(pend).length;
    cont.innerHTML = `<div class="t27-scroll ev27-grid"><table class="t27"><thead><tr><th class="ev27-fijo">Estudiante</th>${L.map(i => `<th class="n" title="${esc27(i.descripcion)}">${i.categoria === "Pruebas" ? "🧪 " + esc27(i.descripcion).slice(0, 22) + `<br><small>${i.puntaje_maximo} pts · ${i.peso_prueba ?? "?"} %</small>` : esc27(i.letra || "•") + `<br><small>${esc27((i.fecha_evaluacion || "sin fecha").slice(5))}</small>`}</th>`).join("")}</tr></thead><tbody>
      ${d.ests.map(e => `<tr><td class="ev27-fijo">${esc27(nom27(e))}</td>${L.map(i => { const v = val(i, e.id), k = i.id + "|" + e.id, cambio = k in pend, just = d.J[`${e.id}|${i.id}`];
        if (just) return `<td class="n" title="Justificado"><span class="ev27-just">J</span></td>`;
        return `<td class="n ${cambio ? "ev27-cambio" : ""}">${i.categoria === "Pruebas"
          ? `<input type="number" min="0" max="${i.puntaje_maximo}" step="0.5" class="ev27-pts" data-k="${k}" value="${v ?? ""}">`
          : `<select class="ev27-niv ev27-n${v ?? "x"}" data-k="${k}"><option value="">—</option>${[0, 1, 2, 3].map(x => `<option value="${x}" ${String(v) === String(x) ? "selected" : ""}>${x}</option>`).join("")}</select>`}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>
      <div class="ev27-pie"><button class="btn" id="ev-guardar" ${n ? "" : "disabled"}>💾 Guardar ${n ? `(${n} cambio${n === 1 ? "" : "s"})` : ""}</button>${n ? `<button class="btn secondary" id="ev-desh">Deshacer</button>` : ""}
        <span class="p27-mut">0 = sin evidencia · 1 Inicial · 2 Intermedio · 3 Avanzado · J = justificado</span></div>`;
    cont.querySelectorAll("[data-k]").forEach(x => x.onchange = () => {
      const [iid, eid] = x.dataset.k.split("|"), ant = (d.nota[eid] || {})[iid], nv = x.value === "" ? "" : Number(x.value);
      const i = L.find(y => String(y.id) === iid);
      if (i.categoria === "Pruebas" && nv !== "" && (nv < 0 || nv > Number(i.puntaje_maximo))) { toast27(`Los puntos van de 0 a ${i.puntaje_maximo}.`, 1); x.value = ant ?? ""; return; }
      if ((ant ?? "") === nv) delete pend[x.dataset.k]; else pend[x.dataset.k] = nv;
      pintar();
    });
    const g = cont.querySelector("#ev-guardar"); if (g) g.onclick = async () => {
      const K = Object.keys(pend), cambian = K.filter(k => { const [iid, eid] = k.split("|"); return (d.nota[eid] || {})[iid] != null; });
      if (cambian.length) {
        const txt = cambian.slice(0, 12).map(k => { const [iid, eid] = k.split("|"), e = d.ests.find(x => x.id === eid), i = L.find(x => String(x.id) === iid); return `· ${nom27(e)} (${i.letra || i.descripcion.slice(0, 18)}): ${d.nota[eid][iid]} → ${pend[k] === "" ? "sin nota" : pend[k]}`; }).join("\n");
        if (!confirm(`Va a cambiar ${cambian.length} nota(s) que ya existían:\n${txt}${cambian.length > 12 ? "\n…" : ""}\n\n¿Confirma?`)) return;
      }
      const up = K.filter(k => pend[k] !== "").map(k => { const [iid, eid] = k.split("|"); return { indicador_id: Number(iid), estudiante_id: eid, puntaje_obtenido: pend[k] }; });
      const del = K.filter(k => pend[k] === "");
      g.disabled = true;
      if (up.length) { const { error } = await sb.from("calificaciones_indicador").upsert(up, { onConflict: "indicador_id,estudiante_id" }); if (error) { g.disabled = false; return toast27(error.message, 1); } }
      for (const k of del) { const [iid, eid] = k.split("|"); await sb.from("calificaciones_indicador").delete().eq("indicador_id", iid).eq("estudiante_id", eid); }
      K.forEach(k => { const [iid, eid] = k.split("|"); d.nota[eid] = d.nota[eid] || {}; if (pend[k] === "") delete d.nota[eid][iid]; else d.nota[eid][iid] = pend[k]; delete pend[k]; });
      toast27(`${K.length} nota(s) guardada(s).`); pintar(); if (alGuardar) alGuardar();
    };
    const dh = cont.querySelector("#ev-desh"); if (dh) dh.onclick = () => { Object.keys(pend).forEach(k => delete pend[k]); pintar(); };
  };
  pintar();
}
async function calificarIndicador27(m, indId, alGuardar) {
  const d = await datosEval27(m.id), i = d.I.find(x => x.id === indId); if (!i) return toast27("No se encontró la evaluación.", 1);
  const crit = d.critDe[i.id] || [];
  const md = modal27(`✏️ Calificar · ${esc27(i.letra ? i.letra + ". " : "")}${esc27(i.descripcion).slice(0, 70)}`, `${crit.length ? `<ul class="p27-niv">${crit.sort((a, b) => a.puntaje - b.puntaje).map(c => `<li><b>${c.puntaje} · ${esc27(c.nivel || "")}</b> ${esc27(c.descripcion || "")}</li>`).join("")}</ul>` : ""}<div id="cal-1"></div>`, 760);
  tablaCalificar27(d, [i], md.el.querySelector("#cal-1"), alGuardar);
}

// ═════════════ 📑 Plan de evaluación (B) ═════════════
function alertas27(d, m) {
  const A = [], hoy = new Date().toLocaleDateString("sv-SE");
  const suma = d.cats.reduce((a, c) => a + Number(c.porcentaje || 0), 0);
  if (Math.round(suma) !== 100) A.push(["mal", `Los componentes de la Rúbrica suman ${suma} %, no 100 %.`, "#/rubrica"]);
  if (!d.pers.length) A.push(["mal", "No hay períodos configurados: no se puede separar I y II Período.", "#/periodos"]);
  else if (d.pers.every(p => String(p.fecha_fin) < hoy)) A.push(["aviso", `Los períodos ya terminaron (tienen fechas de ${String(d.pers[0].fecha_inicio).slice(0, 4)}). Actualícelos para el nuevo curso lectivo.`, "#/periodos"]);
  const noPr = d.I.filter(i => i.categoria !== "Pruebas");
  d.RA.forEach((r, k) => { if (!noPr.some(i => i.resultado_id === r.id)) A.push(["aviso", `RA de la unidad ${r.unidad || ""} sin indicadores: «${String(r.resultado).replace(/<[^>]+>/g, " ").slice(0, 80)}…»`]); });
  noPr.filter(i => !i.resultado_id).forEach(i => A.push(["aviso", `El indicador ${i.letra || ""} no está ligado a un resultado de aprendizaje.`, null, i.id]));
  noPr.filter(i => (d.critDe[i.id] || []).filter(c => c.descripcion).length < 3).forEach(i => A.push(["aviso", `El indicador ${i.letra || ""} no tiene los tres descriptores (Inicial, Intermedio, Avanzado).`, null, i.id]));
  d.I.filter(i => !i.fecha_evaluacion).forEach(i => A.push(["aviso", `«${(i.letra ? i.letra + ". " : "")}${i.descripcion.slice(0, 50)}» no tiene fecha: no cuenta en ningún período.`, null, i.id]));
  d.I.filter(i => i.fecha_evaluacion && d.pers.length && periodoDe27(d, i.fecha_evaluacion) == null).forEach(i => A.push(["aviso", `«${i.descripcion.slice(0, 50)}» tiene fecha ${i.fecha_evaluacion}, fuera de los períodos.`, null, i.id]));
  const pctPr = Number((d.cats.find(c => c.nombre === "Pruebas") || {}).porcentaje || 0);
  d.pers.forEach(p => {
    const pr = d.I.filter(i => i.categoria === "Pruebas" && periodoDe27(d, i.fecha_evaluacion) === p.id), s = pr.reduce((a, i) => a + Number(i.peso_prueba || 0), 0);
    if (pctPr && pr.length && Math.abs(s - pctPr) > 0.01) A.push(["aviso", `${p.nombre}: las pruebas suman ${s} %, pero el componente Pruebas vale ${pctPr} %.`]);
    if (Number((d.cats.find(c => c.nombre === "Proyectos") || {}).porcentaje || 0) > 0 && !d.I.some(i => i.categoria === "Proyectos" && periodoDe27(d, i.fecha_evaluacion) === p.id)) A.push(["aviso", `${p.nombre}: todavía no hay evaluación de Proyectos.`]);
  });
  const enNoLectivo = f => d.nolec.find(n => f && f.slice(0, 10) >= n.inicio && f.slice(0, 10) <= n.fin);
  d.I.filter(i => i.categoria === "Tareas").forEach(i => { const n = enNoLectivo(i.fecha_evaluacion); if (n) A.push(["mal", `La tarea ${i.letra || ""} cae en ${n.descripcion || n.tipo} (${n.inicio} a ${n.fin}). El programa no permite tareas en vacaciones ni en período de pruebas.`, null, i.id]); });
  d.tareasEnt.filter(t => /tarea/i.test(t.componente || "")).forEach(t => { const n = enNoLectivo(t.fecha_limite); if (n) A.push(["mal", `La entrega «${t.titulo}» vence en ${n.descripcion || n.tipo}.`]); });
  if (d.ests.length) { const con = new Set(d.port.filter(x => !x.materia_id || x.materia_id === d.mid).map(x => x.estudiante_id)).size; if (con < d.ests.length) A.push(["info", `Portafolio de evidencias (parte del trabajo cotidiano): ${con} de ${d.ests.length} estudiantes tienen evidencias.`, "#/portafolio"]); }
  return A;
}
async function planEvaluacion27(m, cont) {
  cont.innerHTML = `<p class="p27-mut">Cargando el plan…</p>`;
  const d = await datosEval27(m.id);
  const pers = d.pers.length ? d.pers : [{ id: null, nombre: "Curso" }];
  let per = Number(sessionStorage.getItem("ev27_per_" + m.id)) || (pers[0] && pers[0].id);
  const A = alertas27(d, m); window.__ev27I = d.I;
  const pintar = () => {
    const P = pers.find(p => p.id === per) || pers[0];
    const enP = i => P.id == null || periodoDe27(d, i.fecha_evaluacion) === P.id;
    const calif = i => d.ests.filter(e => (d.nota[e.id] || {})[i.id] != null).length;
    cont.innerHTML = `<div class="ev27-barra"><div class="mt27-vista">${pers.map(p => `<button type="button" data-per="${p.id}" class="${p.id === P.id ? "on" : ""}">${esc27(String(p.nombre).replace(/\s+/g, " "))}</button>`).join("")}</div>
        <span class="p27-mut">${P.fecha_inicio ? `${P.fecha_inicio} a ${P.fecha_fin}` : ""}</span>
        <button class="btn ev27-ia" id="ev-ia-plan">✨ Formular con IA</button><button class="btn secondary" id="ev-nueva">➕ Nueva evaluación</button><button class="btn secondary" id="ev-nolec">📅 Fechas sin tareas</button></div>
      ${A.length ? `<details class="ev27-alertas" ${A.some(a => a[0] === "mal") ? "open" : ""}><summary>🛡️ Revisión de normativa MEP · ${A.length} aviso${A.length === 1 ? "" : "s"}</summary>${A.map(a => `<div class="ev27-al ev27-${a[0]}">${a[0] === "mal" ? "⛔" : a[0] === "info" ? "ℹ️" : "⚠️"} ${esc27(a[1])}${a[2] ? ` <a href="${a[2]}">Arreglar</a>` : ""}${a[3] ? ` <button type="button" class="ev27-lnk" data-edit="${a[3]}">Editar</button>` : ""}</div>`).join("")}</details>` : `<div class="ev27-al ev27-ok">✅ La evaluación de esta materia cumple las revisiones de normativa.</div>`}
      <div class="ev27-comps">${d.cats.map(c => { const ic = (COMP27.find(x => x[0] === c.nombre) || [])[1] || "•", L = d.I.filter(i => i.categoria === c.nombre && enP(i));
        const extra = c.nombre === "Pruebas" ? `Suma de pruebas: ${L.reduce((a, i) => a + Number(i.peso_prueba || 0), 0)} % de ${c.porcentaje} %` : c.nombre === "Asistencia" ? "Se calcula sola con la asistencia por lección (REA)." : `${L.length} indicador${L.length === 1 ? "" : "es"}`;
        return `<div class="ev27-comp"><div class="ev27-ccab"><span>${ic} <b>${esc27(c.nombre)}</b></span><span class="ev27-pct">${c.porcentaje} %</span></div><small class="p27-mut">${extra}</small>
          ${c.nombre === "Asistencia" ? "" : `<div class="ev27-items">${L.map(i => `<div class="ev27-it"><span class="ev27-letra">${i.categoria === "Pruebas" ? "🧪" : esc27(i.letra || "•")}</span><span class="ev27-itx"><b>${esc27(i.descripcion)}</b><small>${i.fecha_evaluacion ? "📅 " + i.fecha_evaluacion : "sin fecha"}${i.categoria === "Pruebas" ? ` · ${i.puntaje_maximo} pts · ${i.peso_prueba ?? "?"} %` : ` · ${INSTR27[i.instrumento] || "Instrumento"} · ${(d.critDe[i.id] || []).length}/3 niveles`} · ${calif(i)}/${d.ests.length} calificados</small>${i.categoria !== "Pruebas" && d.fuentes.some(f => f.indicador_id === i.id) ? `<small class="ev27-fte">🔗 ${esc27(d.fuentes.filter(f => f.indicador_id === i.id).map(f => f.titulo).join(", "))}</small>` : ""}</span>
            <span class="ev27-acc">${i.categoria !== "Pruebas" && d.fuentes.some(f => f.indicador_id === i.id) ? `<button type="button" class="btn small ev27-ia" data-calsim="${i.id}" title="Proponer niveles desde los simuladores">⚡ Calificar</button>` : `<button type="button" class="btn small" data-cal="${i.id}">✏️ Calificar</button>`}
              ${i.categoria !== "Pruebas" ? `<button type="button" class="btn small secondary" data-fte="${i.id}" title="Ligar juegos o simuladores">🔗 Simuladores</button>` : ""}${i.categoria !== "Pruebas" ? `<button type="button" class="btn small secondary" data-retro="${i.id}" title="Retroalimentación en PDF para cada estudiante">📄 Retroalimentación</button>` : ""}<button type="button" class="btn small secondary" data-edit="${i.id}">Editar</button><button type="button" class="btn small secondary" data-herr="${i.id}" data-cat="${esc27(i.categoria)}" title="Habilitar, ver respuestas, diagnóstico, entregas, formato MEP, puntos, eliminar…">🧰 Herramientas</button></span></div>`).join("") || `<p class="p27-mut">Nada planeado en este período.</p>`}
            <button type="button" class="btn small secondary" data-nueva="${esc27(c.nombre)}">＋ ${c.nombre === "Pruebas" ? "Prueba (solo nota)" : "Indicador"}</button>${c.nombre === "Pruebas" ? `<button type="button" class="btn small secondary" data-crear-prueba="1" title="Prueba con preguntas que los estudiantes hacen en la plataforma">📝 Prueba en la plataforma</button>` : ""}</div>`}</div>`; }).join("")}</div>`;
    cont.querySelectorAll("[data-per]").forEach(b => b.onclick = () => { per = b.dataset.per === "null" ? null : Number(b.dataset.per); try { sessionStorage.setItem("ev27_per_" + m.id, per); } catch (e) {} pintar(); });
    const recargar = () => planEvaluacion27(m, cont);
    cont.querySelector("#ev-nueva").onclick = () => crearEvaluacion27(m, { datos: d, fecha: P.fecha_inicio && P.fecha_inicio > new Date().toLocaleDateString("sv-SE") ? P.fecha_inicio : "" }, recargar);
    cont.querySelectorAll("[data-nueva]").forEach(b => b.onclick = () => crearEvaluacion27(m, { datos: d, categoria: b.dataset.nueva }, recargar));
    cont.querySelectorAll("[data-edit]").forEach(b => b.onclick = () => crearEvaluacion27(m, { datos: d, indicador: d.I.find(i => i.id === Number(b.dataset.edit)) }, recargar));
    cont.querySelectorAll("[data-cal]").forEach(b => b.onclick = () => calificarIndicador27(m, Number(b.dataset.cal), recargar));
    cont.querySelectorAll("[data-calsim]").forEach(b => b.onclick = () => calificarConSimuladores27(m, Number(b.dataset.calsim), recargar));
    cont.querySelectorAll("[data-retro]").forEach(b => b.onclick = () => retroalimentacion27(m, Number(b.dataset.retro)));
    cont.querySelectorAll("[data-fte]").forEach(b => b.onclick = () => ligarFuentes27(m, d.I.find(i => i.id === Number(b.dataset.fte)), recargar));
    cont.querySelectorAll("[data-herr]").forEach(b => b.onclick = () => herramientasInd27(m, b.dataset.cat, Number(b.dataset.herr), recargar));
    cont.querySelectorAll("[data-crear-prueba]").forEach(b => b.onclick = () => herramientasInd27(m, "Pruebas", null, recargar));
    cont.querySelector("#ev-nolec").onclick = () => fechasNoLectivas27(d, recargar);
    cont.querySelector("#ev-ia-plan").onclick = () => formularPlanIA27(m, d, P, recargar);
  };
  pintar();
}
function fechasNoLectivas27(d, alCerrar) {
  const md = modal27("📅 Fechas sin tareas (vacaciones, semana de pruebas, feriados)", `<p class="p27-mut">El programa de estudio no permite asignar tareas para vacaciones (Semana Santa y medio año) ni durante el período de pruebas calendarizadas. Anote esas fechas y el Plan de evaluación le avisará.</p>
    <div id="nl-lista"></div><div class="f27"><label>Desde<input type="date" name="inicio"></label><label>Hasta<input type="date" name="fin"></label>
    <label>Tipo<select name="tipo"><option value="vacaciones">Vacaciones</option><option value="pruebas">Período de pruebas</option><option value="feriado">Feriado</option></select></label>
    <label>Descripción<input name="descripcion" placeholder="Semana Santa"></label></div><p><button class="btn" id="nl-ok">＋ Agregar</button></p>`, 640);
  let L = [...d.nolec];
  const pintar = () => { md.el.querySelector("#nl-lista").innerHTML = L.length ? L.map(n => `<div class="in27-mat"><span>${n.tipo === "pruebas" ? "🧪" : n.tipo === "feriado" ? "🎌" : "🏖️"}</span><span class="in27-mt"><b>${esc27(n.descripcion || n.tipo)}</b><small>${n.inicio} a ${n.fin}</small></span><button type="button" class="in27-x" data-x="${n.id}">✕</button></div>`).join("") : `<p class="p27-mut">Todavía no hay fechas.</p>`;
    md.el.querySelectorAll("[data-x]").forEach(b => b.onclick = async () => { await sb.from("calendario_no_lectivo").delete().eq("id", b.dataset.x); L = L.filter(n => String(n.id) !== b.dataset.x); d.nolec = L; pintar(); }); };
  pintar();
  md.el.querySelector("#nl-ok").onclick = async () => {
    const o = leerForm27(md.el); if (!o.inicio || !o.fin || o.fin < o.inicio) return toast27("Revise las fechas.", 1);
    const { data, error } = await sb.from("calendario_no_lectivo").insert({ inicio: o.inicio, fin: o.fin, tipo: o.tipo, descripcion: o.descripcion.trim() || null }).select("*").maybeSingle();
    if (error) return toast27(error.message, 1); L.push(data); d.nolec = L; pintar();
  };
  md.el.closest(".m27-fondo").querySelector(".m27-x").addEventListener("click", () => alCerrar && alCerrar());
}

// ═════════════ 🧰 Herramientas de un indicador (lo que tenía la pestaña «Indicadores») ═════════════
// Reutiliza la tarjeta original del indicador (habilitar y hora de la prueba, ver respuestas, diagnóstico,
// entregas, formato MEP, calificar por puntos, notas manuales, PDF, pedir entrega, IA de selección única,
// editar y eliminar) dentro de una ventana, mostrando solo ese indicador. Con id null abre «📝 Crear prueba».
function herramientasInd27(m, cat, indId, alCerrar) {
  const nodo = document.getElementById("materia-indicadores");
  if (!nodo || typeof cargarIndicadoresDeMateria !== "function") return toast27("Recargue la página (Ctrl+F5).", 1);
  const casa = nodo.parentNode;
  const ind = indId ? ((window.__ev27I || []).find(i => i.id === indId) || {}) : null;
  const md = modal27(indId ? `🧰 ${esc27((ind.letra ? ind.letra + ": " : "") + (ind.descripcion || "Indicador")).slice(0, 90)}` : "📝 Prueba en la plataforma", "", 1000);
  md.el.classList.add("ev27-herr", indId ? "ev27-solo-ind" : "ev27-solo-crear");
  if (indId) try { sessionStorage.setItem(`indSel_${m.id}_${cat}`, String(indId)); } catch (e) {}
  nodo.innerHTML = `<p class="p27-mut">Cargando herramientas…</p>`;
  md.el.appendChild(nodo);
  cargarIndicadoresDeMateria(m.id, cat);
  const devolver = () => { if (nodo.parentNode !== casa) casa.appendChild(nodo); alCerrar && alCerrar(); };
  const fondo = md.el.closest(".m27-fondo");
  fondo.querySelector(".m27-x").addEventListener("click", devolver);
  fondo.addEventListener("click", e => { if (e.target === fondo) devolver(); });
}

// ═════════════ 📊 Calificaciones (C) ═════════════
async function libroCalificaciones27(m, cont) {
  cont.innerHTML = `<p class="p27-mut">Cargando calificaciones…</p>`;
  const d = await datosEval27(m.id);
  const pers = d.pers.length ? d.pers : [{ id: null, nombre: "Curso" }];
  let per = sessionStorage.getItem("cal27_per_" + m.id); per = per === "anual" ? "anual" : (Number(per) || pers[0].id);
  let comp = sessionStorage.getItem("cal27_comp_" + m.id) || "resumen";
  const pintar = () => {
    const P = pers.find(p => p.id === per);
    cont.innerHTML = `<div class="ev27-barra"><div class="mt27-vista">${pers.map(p => `<button type="button" data-per="${p.id}" class="${per === p.id ? "on" : ""}">${esc27(String(p.nombre).replace(/\s+/g, " "))}</button>`).join("")}${pers.length > 1 ? `<button type="button" data-per="anual" class="${per === "anual" ? "on" : ""}">Nota anual</button>` : ""}</div></div>
      ${per === "anual" ? "" : `<div class="ev27-subtabs">${[["resumen", "📋 Resumen"], ...d.cats.map(c => [c.nombre, ((COMP27.find(x => x[0] === c.nombre) || [])[1] || "•") + " " + c.nombre + ` <small>${c.porcentaje} %</small>`])].map(([k, t]) => `<button type="button" data-comp="${esc27(k)}" class="${comp === k ? "on" : ""}">${t}</button>`).join("")}</div>`}
      <div id="cal-cuerpo"></div>`;
    cont.querySelectorAll("[data-per]").forEach(b => b.onclick = () => { per = b.dataset.per === "anual" ? "anual" : (b.dataset.per === "null" ? null : Number(b.dataset.per)); try { sessionStorage.setItem("cal27_per_" + m.id, per); } catch (e) {} pintar(); });
    cont.querySelectorAll("[data-comp]").forEach(b => b.onclick = () => { comp = b.dataset.comp; try { sessionStorage.setItem("cal27_comp_" + m.id, comp); } catch (e) {} pintar(); });
    const cuerpo = cont.querySelector("#cal-cuerpo");
    const color = n => n == null ? "" : n < 65 ? "ev27-bajo" : n < 70 ? "ev27-limite" : "";
    if (per === "anual") {
      cuerpo.innerHTML = `<p class="p27-mut">Nota anual = 50 % I Período + 50 % II Período (Decreto 45509-MEP); los decimales de 0,50 o más suben al entero. Se aprueba con 70.</p>
        <div class="t27-scroll"><table class="t27"><thead><tr><th>Estudiante</th>${pers.map(p => `<th class="n">${esc27(String(p.nombre).replace(/\s+/g, " "))}</th>`).join("")}<th class="n">Nota anual</th><th>Condición</th></tr></thead><tbody>
        ${d.ests.map(e => { const ns = pers.map(p => notaEst27(d, e.id, p.id).nota), ok = ns.every(n => n != null), an = ok ? redondeoMEP27(ns.reduce((a, n) => a + n, 0) / ns.length) : null;
          return `<tr><td>${esc27(nom27(e))}</td>${ns.map(n => `<td class="n ${color(n)}">${n ?? "—"}</td>`).join("")}<td class="n"><b class="${color(an)}">${an ?? "—"}</b></td><td>${an == null ? `<small class="p27-mut">Falta un período</small>` : an >= 70 ? `<span class="r27 r27-bien">Aprueba</span>` : `<span class="r27 r27-alto">Aplazado</span>`}</td></tr>`; }).join("")}</tbody></table></div>`;
      return;
    }
    if (comp === "resumen") {
      cuerpo.innerHTML = `<p class="p27-mut">Aporte de cada componente a la nota del ${esc27(P ? String(P.nombre).replace(/\s+/g, " ") : "curso")}. «Acumulado» suma lo ya evaluado; «Proyección» estima la nota si sigue igual en lo que falta.</p>
        <div class="t27-scroll"><table class="t27"><thead><tr><th>Estudiante</th>${d.cats.map(c => `<th class="n">${esc27(c.nombre)}<br><small>${c.porcentaje} %</small></th>`).join("")}<th class="n">Acumulado</th><th class="n">Proyección</th></tr></thead><tbody>
        ${d.ests.map(e => { const r = notaEst27(d, e.id, per); return `<tr><td>${esc27(nom27(e))}</td>${d.cats.map(c => `<td class="n">${r.comps[c.nombre] == null ? "—" : `${r.comps[c.nombre]}<br><small class="p27-mut">${r.pts[c.nombre]} pts</small>`}</td>`).join("")}<td class="n"><b>${r.nota ?? "—"}</b><br><small class="p27-mut">de ${r.evaluado} %</small></td><td class="n ${color(r.proyeccion)}">${r.proyeccion ?? "—"}</td></tr>`; }).join("") || `<tr><td colspan="9">No hay estudiantes asignados a esta materia.</td></tr>`}</tbody></table></div>`;
      return;
    }
    if (comp === "Asistencia") {
      cuerpo.innerHTML = `<p class="p27-mut">La asistencia se califica sola con lo registrado por lección (ausencia injustificada = 1, tardía leve = 0,5, tardía grave = 1). <a href="#/asistencia">Pasar lista</a> · <a href="#/justificaciones">Justificaciones</a></p>
        <div class="t27-scroll"><table class="t27"><thead><tr><th>Estudiante</th><th class="n">Ausencias inj.</th><th class="n">Tardías</th><th class="n">Nota de asistencia</th></tr></thead><tbody>
        ${d.ests.map(e => { const A = d.asis.filter(a => a.estudiante_id === e.id && (per == null || periodoDe27(d, a.fecha) === per)); return `<tr><td>${esc27(nom27(e))}</td><td class="n">${A.filter(a => a.estado === "ausente_injustificada").length}</td><td class="n">${A.filter(a => /^tardia/.test(a.estado)).length}</td><td class="n">${notaEst27(d, e.id, per).comps.Asistencia ?? "—"}</td></tr>`; }).join("")}</tbody></table></div>`;
      return;
    }
    const L = d.I.filter(i => i.categoria === comp && (per == null || periodoDe27(d, i.fecha_evaluacion) === per));
    if (!L.length) { cuerpo.innerHTML = `<div class="p27-vacio">No hay evaluaciones de ${esc27(comp)} en este período. Créelas en «📑 Plan de evaluación».</div>`; return; }
    cuerpo.innerHTML = `<div class="ev27-leyenda">${L.map(i => `<span title="${esc27(i.descripcion)}"><b>${i.categoria === "Pruebas" ? "🧪" : esc27(i.letra || "•")}</b> ${esc27(i.descripcion).slice(0, 70)}</span>`).join("")}</div><div id="cal-tabla"></div>`;
    tablaCalificar27(d, L, cuerpo.querySelector("#cal-tabla"));
  };
  pintar();
}

// ═════════════ Enganches con la materia y con la ruta del tema ═════════════
// Pestañas nuevas: 📑 Plan de evaluación y 📊 Calificaciones (se agregan en mejorarMateriaDetalle27).
function pestanasEval27(m, nav, ultimoPanel) {
  const ind = nav.querySelector('[data-materia-tab="indicadores"]');
  const html = `<button class="cat-navlink" data-materia-tab="plan-ev" type="button">📑 Plan de evaluación</button><button class="cat-navlink" data-materia-tab="calif" type="button">📊 Calificaciones</button><button class="cat-navlink" data-materia-tab="evid" type="button">🗂️ Evidencias</button>`;
  if (ind) ind.insertAdjacentHTML("afterend", html); else nav.insertAdjacentHTML("beforeend", html);
  ultimoPanel.insertAdjacentHTML("afterend", `<div data-materia-panel="plan-ev" style="display:none"><div id="md-plan"></div></div><div data-materia-panel="calif" style="display:none"><div id="md-calif"></div></div><div data-materia-panel="evid" style="display:none"><div id="md-evid"></div></div>`);
}
function cargarTabEval27(k, m) {
  if (k === "plan-ev") planEvaluacion27(m, document.getElementById("md-plan"));
  if (k === "calif") libroCalificaciones27(m, document.getElementById("md-calif"));
  if (k === "evid" && typeof bandejaEvidencias27 === "function") bandejaEvidencias27(m, document.getElementById("md-evid"));
}

// ═════════════ ✨ Formular el plan de evaluación con IA ═════════════
// La IA propone indicadores (con sus 3 descriptores), tareas, proyecto y pruebas del período.
// Nada se guarda hasta que el docente revisa, corrige y toca «Guardar». Solo crea evaluaciones nuevas.
async function formularPlanIA27(m, d, P, alGuardar) {
  const conInd = new Set(d.I.filter(i => i.categoria !== "Pruebas").map(i => i.resultado_id));
  const pct = n => Number((d.cats.find(c => c.nombre === n) || {}).porcentaje || 0);
  const enP = i => P.id == null || periodoDe27(d, i.fecha_evaluacion) === P.id;
  const pesoYa = d.I.filter(i => i.categoria === "Pruebas" && enP(i)).reduce((a, i) => a + Number(i.peso_prueba || 0), 0);
  const limpio = h => String(h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  const md = modal27(`✨ Formular la evaluación con IA · ${esc27(String(P.nombre || "").replace(/\s+/g, " "))}`, `
    <p class="p27-mut">La IA propone el plan de evaluación del período según el programa de estudio y el Decreto 45509-MEP. Usted revisa cada propuesta, la corrige y escoge cuáles guardar.</p>
    <h4 style="margin:.6rem 0 .3rem">Resultados de aprendizaje que se evalúan en este período</h4>
    <div class="ev27-ras">${d.RA.length ? d.RA.map(r => `<label class="ev27-rach"><input type="checkbox" value="${r.id}" ${conInd.has(r.id) ? "" : "checked"}><span><b>U${esc27(r.unidad || "")}</b> ${esc27(limpio(r.resultado).slice(0, 150))}${conInd.has(r.id) ? ` <small class="p27-mut">(ya tiene indicadores)</small>` : ""}</span></label>`).join("") : `<p class="p27-mal">Esta materia no tiene programa cargado. Cárguelo en Programa primero.</p>`}</div>
    <div class="f27" style="margin-top:.6rem">
      <label>Indicadores de trabajo cotidiano por RA<select name="tcPorRA"><option>1</option><option selected>2</option><option>3</option></select></label>
      <label>Tareas en el período<select name="tareas">${[0, 1, 2, 3, 4].map(n => `<option ${n === (pct("Tareas") ? 2 : 0) ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <label>Pruebas en el período<select name="pruebas">${[0, 1, 2, 3].map(n => `<option ${n === (pesoYa >= pct("Pruebas") ? 0 : 2) ? "selected" : ""}>${n}</option>`).join("")}</select></label>
      <label><span><input type="checkbox" name="proyecto" ${pct("Proyectos") && !d.I.some(i => i.categoria === "Proyectos" && enP(i)) ? "checked" : ""}> Incluir proyecto del período</span></label>
      <label class="f27-ancho">Indicaciones para la IA (opcional)<textarea name="indicaciones" rows="2" placeholder="ej. usar empresas de Mercedes Norte, una tarea con hoja electrónica, el proyecto es la contabilidad de una soda"></textarea></label></div>
    ${pesoYa ? `<p class="p27-mut">Ya hay pruebas por ${pesoYa} % en este período; la IA propondrá el resto (${Math.max(0, pct("Pruebas") - pesoYa)} %).</p>` : ""}
    <p><button class="btn ev27-ia" id="pi-ok">✨ Formular</button> <span class="p27-mut" id="pi-st"></span></p><div id="pi-res"></div>`, 900);
  const $ = q => md.el.querySelector(q);
  $("#pi-ok").onclick = async () => {
    const ras = [...md.el.querySelectorAll(".ev27-rach input:checked")].map(c => d.RA.find(r => String(r.id) === c.value)).filter(Boolean);
    if (!ras.length) return toast27("Marque al menos un resultado de aprendizaje.", 1);
    if (ras.length > 10) return toast27("Escoja hasta 10 resultados por vez.", 1);
    const o = leerForm27(md.el), b = $("#pi-ok"); b.disabled = true; $("#pi-st").textContent = "✨ Formulando el plan… (puede tardar uno o dos minutos)"; $("#pi-res").innerHTML = "";
    try {
      const r = await api27("profe-ia", { accion: "plan_evaluacion", materia: m.nombre, seccion: m.seccion, periodo: P.nombre, inicio: P.fecha_inicio || "", fin: P.fecha_fin || "",
        componentes: d.cats, porcentajePruebas: Math.max(0, pct("Pruebas") - pesoYa), noLectivo: d.nolec,
        ras: ras.map(x => ({ id: x.id, unidad: x.unidad, resultado: limpio(x.resultado), saberes: limpio((d.RA.find(y => y.id === x.id) || {}).saberes) })),
        existentes: d.I.map(i => i.descripcion), opciones: { tcPorRA: o.tcPorRA, tareas: o.tareas, pruebas: o.pruebas, proyecto: o.proyecto, indicaciones: o.indicaciones } });
      $("#pi-st").textContent = ""; revisarPlanIA27(m, d, P, r.items, $("#pi-res"), () => { md.cerrar(); alGuardar && alGuardar(); });
    } catch (e) { $("#pi-st").textContent = "❌ " + e.message; }
    b.disabled = false;
  };
}
function revisarPlanIA27(m, d, P, items, cont, alGuardar) {
  const pct = n => Number((d.cats.find(c => c.nombre === n) || {}).porcentaje || 0);
  const enP = f => P.id == null || periodoDe27(d, f) === P.id;
  const noLec = f => d.nolec.find(n => f && f >= n.inicio && f <= n.fin);
  const raTxt = id => { const r = d.RA.find(x => x.id === id); return r ? `U${r.unidad || ""} · ${String(r.resultado).replace(/<[^>]+>/g, " ").slice(0, 90)}` : "Sin RA"; };
  items.forEach((x, k) => { x.k = k; x.sel = true; });
  const pintar = () => {
    const sel = items.filter(x => x.sel), pesoYa = d.I.filter(i => i.categoria === "Pruebas" && enP(i.fecha_evaluacion)).reduce((a, i) => a + Number(i.peso_prueba || 0), 0);
    const pesoNuevo = sel.filter(x => x.categoria === "Pruebas").reduce((a, x) => a + Number(x.peso || 0), 0);
    const avisos = x => [!x.fecha ? "sin fecha" : !enP(x.fecha) ? "fecha fuera del período" : "", (x.categoria === "Tareas" || x.categoria === "Pruebas") && noLec(x.fecha) ? `cae en ${noLec(x.fecha).descripcion || noLec(x.fecha).tipo}` : "",
      x.categoria !== "Pruebas" && !x.resultado_id ? "sin RA" : "", x.categoria !== "Pruebas" && !(x.inicial && x.intermedio && x.avanzado) ? "faltan descriptores" : ""].filter(Boolean);
    cont.innerHTML = `<h4 style="margin:1rem 0 .4rem">Propuesta de la IA · ${sel.length} de ${items.length} marcadas</h4>
      ${pct("Pruebas") ? `<div class="ev27-al ${Math.abs(pesoYa + pesoNuevo - pct("Pruebas")) < 0.01 ? "ev27-ok" : "ev27-aviso"}">Pruebas del período: ${pesoYa ? pesoYa + " % ya creadas + " : ""}${pesoNuevo} % propuestas = ${pesoYa + pesoNuevo} % de ${pct("Pruebas")} %.</div>` : ""}
      ${COMP27.filter(c => c[0] !== "Asistencia").map(([c, ic]) => { const L = items.filter(x => x.categoria === c); if (!L.length) return "";
        return `<div class="ev27-pgr"><b>${ic} ${c}</b>${L.map(x => { const av = avisos(x); return `<div class="ev27-prop ${x.sel ? "" : "off"}">
          <label class="ev27-psel"><input type="checkbox" data-sel="${x.k}" ${x.sel ? "checked" : ""}></label><div class="ev27-pc">
          ${c === "Pruebas" ? `<input class="ev27-pin" data-f="descripcion" data-k="${x.k}" value="${esc27(x.descripcion)}"><div class="ev27-pfila"><label>Fecha <input type="date" data-f="fecha" data-k="${x.k}" value="${esc27(x.fecha || "")}"></label><label>Puntos <input type="number" min="1" data-f="puntos" data-k="${x.k}" value="${x.puntos}"></label><label>Valor % <input type="number" min="1" step="0.5" data-f="peso" data-k="${x.k}" value="${x.peso}"></label></div>`
            : `<small class="p27-mut">${esc27(raTxt(x.resultado_id))} · ${INSTR27[x.instrumento] || ""}</small><textarea class="ev27-pin" rows="2" data-f="descripcion" data-k="${x.k}">${esc27(x.descripcion)}</textarea>
              <div class="ev27-pfila"><label>Fecha <input type="date" data-f="fecha" data-k="${x.k}" value="${esc27(x.fecha || "")}"></label></div>
              <details><summary>Niveles: Inicial · Intermedio · Avanzado</summary>${[["inicial", "1 · Inicial"], ["intermedio", "2 · Intermedio"], ["avanzado", "3 · Avanzado"]].map(([f, t]) => `<label class="ev27-pniv">${t}<textarea rows="2" data-f="${f}" data-k="${x.k}">${esc27(x[f] || "")}</textarea></label>`).join("")}</details>`}
          ${av.length ? `<div class="ev27-pav">⚠️ ${esc27(av.join(" · "))}</div>` : ""}</div></div>`; }).join("")}</div>`; }).join("")}
      <div class="ev27-pie"><button class="btn" id="pi-guardar" ${sel.length ? "" : "disabled"}>💾 Guardar ${sel.length} evaluación${sel.length === 1 ? "" : "es"}</button><span class="p27-mut">Se crean como evaluaciones nuevas; no cambia nada de lo que ya existe.</span></div>`;
    cont.querySelectorAll("[data-sel]").forEach(c => c.onchange = () => { items[c.dataset.sel].sel = c.checked; pintar(); });
    cont.querySelectorAll("[data-f]").forEach(c => c.onchange = () => { const x = items[c.dataset.k], f = c.dataset.f; x[f] = (f === "puntos" || f === "peso") ? Number(c.value) : c.value; if (f === "peso" || f === "fecha") pintar(); });
    cont.querySelector("#pi-guardar").onclick = async ev => {
      const S = items.filter(x => x.sel), malos = S.filter(x => x.categoria !== "Pruebas" && (!x.resultado_id || !(x.inicial && x.intermedio && x.avanzado) || !x.descripcion.trim()));
      if (malos.length) return toast27(`Hay ${malos.length} indicador(es) sin RA o sin sus tres descriptores. Complételos o desmárquelos.`, 1);
      if (S.some(x => x.categoria === "Pruebas" && !(x.puntos > 0 && x.peso > 0))) return toast27("Cada prueba necesita puntos y valor %.", 1);
      ev.target.disabled = true; ev.target.textContent = "Guardando…";
      const letras = new Set(d.I.filter(i => i.categoria !== "Pruebas").map(i => i.letra)); let orden = d.I.reduce((a, i) => Math.max(a, Number(i.orden) || 0), 0);
      const sigLetra = () => { let k = 0; while (letras.has(String.fromCharCode(65 + (k % 26)) + (k >= 26 ? Math.floor(k / 26) : ""))) k++; const l = String.fromCharCode(65 + (k % 26)) + (k >= 26 ? Math.floor(k / 26) : ""); letras.add(l); return l; };
      let ok = 0;
      for (const x of S) {
        const fila = x.categoria === "Pruebas"
          ? { materia_id: m.id, categoria: "Pruebas", descripcion: x.descripcion.trim(), puntaje_maximo: Math.round(x.puntos), peso_prueba: x.peso, fecha_evaluacion: x.fecha || null, orden: ++orden }
          : { materia_id: m.id, categoria: x.categoria, descripcion: x.descripcion.trim(), puntaje_maximo: 3, resultado_id: x.resultado_id, instrumento: x.instrumento, fecha_evaluacion: x.fecha || null, letra: sigLetra(), orden: ++orden };
        const { data, error } = await sb.from("indicadores").insert(fila).select("id").maybeSingle();
        if (error || !data) { toast27("No se pudo guardar «" + x.descripcion.slice(0, 40) + "»: " + (error ? error.message : ""), 1); continue; }
        if (x.categoria !== "Pruebas") await sb.from("criterios_indicador").insert(NIVELES27.map(([n, t]) => ({ indicador_id: data.id, puntaje: n, nivel: t, descripcion: x[["", "inicial", "intermedio", "avanzado"][n]].trim(), orden: n })));
        ok++;
      }
      toast27(`${ok} evaluación(es) guardada(s) en el plan.`); alGuardar && alGuardar();
    };
  };
  pintar();
}

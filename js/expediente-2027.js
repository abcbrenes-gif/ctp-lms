// Plataforma 2027 · 🗂️ Expediente del estudiante (pedido del docente, 01-12-2026).
// En una sola vista por estudiante y materia: sus calificaciones de cada evaluación (con la retroalimentación),
// todo lo que hizo en las plataformas (actividades, pruebas, simuladores, convocatoria, Aula de Conta) con sus
// respuestas, los archivos que subió (infografías, proyectos, documentos, tareas) y su portafolio. Se imprime o se
// guarda en PDF desde el navegador. Solo LEE: no cambia notas ni entregas (salvo «➕ Al portafolio», a pedido).
// Usa: esc27, nom27, r1, toast27, todas27 (profe-2027.js) · datosEval27, notaEst27, periodoDe27, COMP27 (evaluacion-2027.js)
//      evidenciasMateria27, nivelDe27, tipoSim27 (evidencias-2027.js) · retroCargar27 (retro-2027.js)
//      construirRetroalimentacionActividad, TIPOS_CON_RETRO (app-parte2.js / actividades.js).

const esEst27 = () => typeof session !== "undefined" && session && session.role === "estudiante";
const NO_TRABAJO27 = /^(portal_padres|plan_2027|plan_practica|encargados|notas_periodo|ajustes_nota|retroalimentaciones)$/;
const fechaCorta27 = f => f ? String(f).slice(0, 10) : "";
const urlArchivo27 = ruta => { try { return /^https?:/i.test(ruta) ? ruta : sb.storage.from("materiales").getPublicUrl(ruta).data.publicUrl; } catch (e) { return ""; } };

// Respuestas guardadas en formato libre (simuladores, convocatoria): se muestran como lista legible.
function respuestasLegibles27(v, nivel) {
  nivel = nivel || 0;
  if (v == null || v === "") return "";
  if (typeof v !== "object") return esc27(String(v)).slice(0, 400);
  if (nivel > 3) return "…";
  const ent = Array.isArray(v) ? v.map((x, i) => [i + 1, x]) : Object.entries(v);
  if (!ent.length) return "";
  return `<ul class="xp27-json">${ent.slice(0, 60).map(([k, x]) => `<li><b>${esc27(String(k))}:</b> ${typeof x === "object" && x ? respuestasLegibles27(x, nivel + 1) : esc27(String(x ?? "—")).slice(0, 300)}</li>`).join("")}${ent.length > 60 ? `<li>… ${ent.length - 60} más</li>` : ""}</ul>`;
}

async function datosExpediente27(m, e) {
  const sid = e.id;
  const { data: pubs } = await sb.from("publicaciones").select("id").eq("materia_id", m.id);
  const pIds = (pubs || []).map(p => p.id);
  const { data: subs } = pIds.length ? await sb.from("subtemas").select("id,publicacion_id").in("publicacion_id", pIds) : { data: [] };
  const [act, conv, proy, docs, tar, port, insig] = await Promise.all([
    todas27(() => sb.from("actividades_estudiante").select("id,trabajo_id,porcentaje,puntaje,completado,respuestas,datos_prueba,archivo_ruta,archivo_nombre,intentos_salida,creado_en,actualizado_en").eq("estudiante_id", sid).order("creado_en")),
    todas27(() => sb.from("convocatoria_practicas").select("practica,aciertos,total,intentos,respuestas,actualizado").eq("estudiante_id", sid).order("practica")),
    todas27(() => sb.from("proyecto_entregas").select("id,trabajo_id,titulo,descripcion,archivo_ruta,archivo_nombre,creado_en,nota_ia,justificacion_ia").eq("estudiante_id", sid).order("creado_en")),
    todas27(() => sb.from("documentos_entrega").select("id,trabajo_id,archivo_ruta,archivo_nombre,creado_en").eq("estudiante_id", sid).order("creado_en")),
    todas27(() => sb.from("entregas_estudiantes").select("id,tarea_id,archivo_nombre,entregado_en,veces,estado,comentario,calificacion,entregas_tareas(titulo,componente,materia_id,enlace_onedrive,fecha_limite)").eq("estudiante_id", sid).order("id")),
    todas27(() => sb.from("portafolio_evidencias").select("*").eq("estudiante_id", sid).order("id")),
    todas27(() => sb.from("insignias_otorgadas").select("*").eq("estudiante_id", sid).order("id"))]);
  // Trabajos de la plataforma que hizo o entregó (para el título, tipo y si son de esta materia).
  const pref = String(m.seccion || "").split("-")[0];
  const docTid = d => { const s = String(d.trabajo_id || ""); return pref && s.startsWith(pref) ? s.slice(pref.length) : s; };
  const tIds = [...new Set([...act.map(a => a.trabajo_id), ...proy.map(p => Number(p.trabajo_id)), ...docs.map(d => Number(docTid(d)))].filter(n => Number.isFinite(n) && n > 0))];
  const trab = tIds.length ? await todas27(() => sb.from("trabajos_cotidianos").select("id,titulo,tipo_actividad,contenido_actividad,publicacion_id,subtema_id,indicador_id,fecha,creado_en").in("id", tIds).order("id")) : [];
  const T = {}; trab.forEach(t => { T[t.id] = t; });
  const pSet = new Set(pIds), sSet = new Set((subs || []).map(s => s.id));
  return { act, conv, proy, docs, docTid, tar: tar.filter(x => !x.entregas_tareas || x.entregas_tareas.materia_id == null || Number(x.entregas_tareas.materia_id) === Number(m.id)),
    port: port.filter(p => p.materia_id == null || Number(p.materia_id) === Number(m.id)), insig, T, pSet, sSet };
}

// ¿El trabajo es de esta materia? (por su tema, su subtema o su indicador). Los juegos generales sin tema también entran.
function trabajoDeMateria27(x, t, d) {
  if (!t) return true;
  if (NO_TRABAJO27.test((t.contenido_actividad || {}).estrategia || "")) return false;
  if (t.publicacion_id) return x.pSet.has(t.publicacion_id);
  if (t.subtema_id) return x.sSet.has(t.subtema_id);
  if (t.indicador_id) return d.I.some(i => i.id === t.indicador_id);
  return true;
}

async function expedienteEstudiante27(m, d, ev, e, box) {
  box.innerHTML = `<p class="p27-mut">Armando el expediente de ${esc27(nom27(e))}…</p>`;
  let x, reg;
  try { [x, reg] = await Promise.all([datosExpediente27(m, e), typeof retroCargar27 === "function" ? retroCargar27(m.id) : null]); }
  catch (er) { box.innerHTML = `<p class="p27-mal">No se pudo cargar: ${esc27(er.message || er)}</p>`; return; }
  const retro = ((reg && reg.C && reg.C.datos) || {});
  const N = d.nota[e.id] || {};
  const pers = d.pers.length ? d.pers : [{ id: null, nombre: "Curso" }];
  const indDe = id => d.I.find(i => i.id === id);
  const nivelTxt = (i, v) => { if (v == null) return "Sin calificar"; if (i.categoria === "Pruebas") return `${v} de ${i.puntaje_maximo} pts`; const c = (d.critDe[i.id] || []).find(c => Number(c.puntaje) === Number(v)); return `${v} de ${i.puntaje_maximo}${c && c.nivel ? " · " + c.nivel : v === 0 ? " · sin evidencia" : ""}`; };
  const clsN = (v, max) => v == null ? "xp27-pend" : (max && v / max >= 0.85) ? "xp27-bien" : (max && v / max >= 0.5) ? "xp27-medio" : "xp27-bajo";

  // 1 · Calificaciones por período y componente, con la retroalimentación de cada evaluación.
  const califHTML = pers.map(P => {
    const r = notaEst27(d, e.id, P.id);
    const L = d.I.filter(i => P.id == null || periodoDe27(d, i.fecha_evaluacion) === P.id);
    return `<div class="xp27-per"><div class="xp27-per-cab"><b>${esc27(String(P.nombre).replace(/\s+/g, " "))}</b><span>Nota: <b>${r.nota ?? "—"}</b> <small class="p27-mut">(de ${r.evaluado} % evaluado${r.proyeccion != null ? ` · proyección ${r.proyeccion}` : ""})</small></span></div>
      ${d.cats.filter(c => c.nombre !== "Asistencia").map(c => { const Lc = L.filter(i => i.categoria === c.nombre); if (!Lc.length) return "";
        return `<div class="xp27-comp"><div class="xp27-comp-cab">${(COMP27.find(z => z[0] === c.nombre) || [])[1] || "•"} ${esc27(c.nombre)} <small>${c.porcentaje} % · aporte ${r.pts[c.nombre] ?? "—"} pts</small></div>
          ${Lc.map(i => { const v = N[i.id], rt = (retro[i.id] || {})[e.id], just = d.J[`${e.id}|${i.id}`];
            return `<div class="xp27-it"><span class="xp27-letra">${i.categoria === "Pruebas" ? "🧪" : esc27(i.letra || "•")}</span><div class="xp27-itx"><b>${esc27(i.descripcion)}</b><small>${i.fecha_evaluacion ? "📅 " + esc27(i.fecha_evaluacion) : ""}${just ? " · Justificado (no cuenta)" : ""}</small>
              ${rt && ((rt.fallas || []).length || (rt.mejorar || []).length || rt.observacion) ? `<div class="xp27-retro">${rt.observacion ? `<div>📝 ${esc27(rt.observacion)}</div>` : ""}${(rt.fallas || []).length ? `<div><b>Lo que está fallando:</b> ${rt.fallas.map(esc27).join(" · ")}</div>` : ""}${(rt.mejorar || []).length ? `<div><b>Cómo mejorar:</b> ${rt.mejorar.map(esc27).join(" · ")}</div>` : ""}</div>` : ""}</div>
              <span class="xp27-nota ${clsN(v, Number(i.puntaje_maximo))}">${esc27(nivelTxt(i, v))}</span></div>`; }).join("")}</div>`; }).join("") || `<p class="p27-mut">Sin evaluaciones planeadas en este período.</p>`}
      <div class="xp27-comp"><div class="xp27-comp-cab">✋ Asistencia <small>nota ${r.comps.Asistencia ?? "—"}</small></div>${(() => { const A = d.asis.filter(a => a.estudiante_id === e.id && (P.id == null || periodoDe27(d, a.fecha) === P.id)); const aus = A.filter(a => a.estado === "ausente_injustificada").length, tar = A.filter(a => /^tardia/.test(a.estado)).length, jus = A.filter(a => /justificad/.test(a.estado) && a.estado !== "ausente_injustificada").length; return `<small class="p27-mut">${aus} ausencia(s) injustificada(s) · ${tar} tardía(s)${jus ? ` · ${jus} justificada(s)` : ""}</small>`; })()}</div></div>`;
  }).join("");

  // 2 · Lo que hizo en las plataformas: cada intento con su % y sus respuestas.
  const actM = x.act.filter(a => trabajoDeMateria27(x, x.T[a.trabajo_id], d) && (a.porcentaje != null || a.completado || a.respuestas || a.datos_prueba) && !a.archivo_ruta);
  const porT = {}; actM.forEach(a => (porT[a.trabajo_id] = porT[a.trabajo_id] || []).push(a));
  const platHTML = [
    ...Object.entries(porT).map(([tid, L]) => { const t = x.T[tid] || { id: Number(tid), titulo: "Actividad " + tid }, ind = t.indicador_id ? indDe(t.indicador_id) : null;
      const vals = L.filter(a => a.porcentaje != null).map(a => Number(a.porcentaje)), mejor = vals.length ? r1(Math.max(...vals)) : null;
      const conPreg = typeof TIPOS_CON_RETRO !== "undefined" && TIPOS_CON_RETRO.includes(t.tipo_actividad);
      const libres = L.filter(a => a.respuestas || a.datos_prueba);
      return { f: L[L.length - 1].actualizado_en || L[L.length - 1].creado_en, h: `<div class="xp27-act"><div class="xp27-act-cab"><span>🎮 <b>${esc27(t.titulo || "Actividad")}</b><small class="p27-mut"> · ${esc27(tipoSim27(t))} · ${esc27(fechaCorta27(L[L.length - 1].actualizado_en || L[L.length - 1].creado_en))}${L.length > 1 ? ` · ${L.length} intentos` : ""}${L.some(a => a.intentos_salida) ? ` · salió ${L.reduce((s, a) => s + (a.intentos_salida || 0), 0)} vez/veces de la prueba` : ""}</small></span>
          <span class="xp27-nota ${clsN(mejor, 100)}">${mejor != null ? `${mejor} %${ind ? "" : ` · nivel ${nivelDe27(mejor)}`}` : "Sin %"}</span></div>
        ${ind ? `<small class="xp27-lig">Cuenta para ${esc27(ind.letra || "")} ${esc27(ind.descripcion).slice(0, 80)} → ${esc27(nivelTxt(ind, N[ind.id]))}</small>` : ""}
        ${conPreg ? `<details class="xp27-resp" data-resp-t="${t.id}"><summary>👁️ Ver sus respuestas</summary><div class="xp27-resp-cuerpo"></div></details>`
          : libres.length ? `<details class="xp27-resp"><summary>👁️ Ver lo que respondió</summary>${libres.map((a, k) => `<div class="xp27-int"><small class="p27-mut">Intento ${k + 1} · ${esc27(fechaCorta27(a.actualizado_en || a.creado_en))}${a.porcentaje != null ? ` · ${r1(Number(a.porcentaje))} %` : ""}</small>${respuestasLegibles27(a.respuestas) || ""}${respuestasLegibles27(a.datos_prueba) || ""}</div>`).join("")}</details>` : ""}</div>` }; }),
    ...x.conv.filter(c => c.total).map(c => ({ f: c.actualizado, h: `<div class="xp27-act"><div class="xp27-act-cab"><span>📚 <b>Práctica de convocatoria ${esc27(c.practica)}</b><small class="p27-mut"> · ${c.aciertos}/${c.total} aciertos${c.intentos > 1 ? ` · ${c.intentos} intentos` : ""} · ${esc27(fechaCorta27(c.actualizado))}</small></span><span class="xp27-nota ${clsN(c.aciertos, c.total)}">${r1(100 * c.aciertos / c.total)} %</span></div>
        ${c.respuestas ? `<details class="xp27-resp"><summary>👁️ Ver lo que respondió</summary>${respuestasLegibles27(c.respuestas)}</details>` : ""}</div>` })),
    ...ev.aula.filter(a => a.estudiante_id === e.id && (a.mejor != null || a.asientos)).map(a => ({ f: a.actualizado, h: `<div class="xp27-act"><div class="xp27-act-cab"><span>🏦 <b>Aula de Conta · ${esc27(a.nombre)}</b><small class="p27-mut"> · ${a.evaluaciones || 0} evaluación(es) · ${a.practicas || 0} práctica(s) · ${a.asientos || 0} asiento(s) · ${esc27(fechaCorta27(a.actualizado))}</small></span><span class="xp27-nota ${clsN(a.mejor, 100)}">${a.mejor != null ? r1(a.mejor) + " %" : "Práctica"}</span></div></div>` }))]
    .sort((a, b) => String(b.f || "").localeCompare(String(a.f || ""))).map(z => z.h).join("");

  // 3 · Archivos que subió (infografías, proyectos, documentos y tareas).
  const arch = [
    ...x.act.filter(a => a.archivo_ruta && trabajoDeMateria27(x, x.T[a.trabajo_id], d)).map(a => { const t = x.T[a.trabajo_id] || {}, ind = t.indicador_id ? indDe(t.indicador_id) : null;
      return { f: a.actualizado_en || a.creado_en, h: `<div class="xp27-arch"><span>🖼️</span><div><b>${esc27(t.titulo || "Entrega")}</b><small class="p27-mut"> · ${esc27(fechaCorta27(a.actualizado_en || a.creado_en))}</small><br><a href="${esc27(urlArchivo27(a.archivo_ruta))}" target="_blank" rel="noopener">📎 ${esc27(a.archivo_nombre || "Abrir archivo")}</a></div><span class="xp27-nota ${ind ? clsN(N[ind.id], Number(ind.puntaje_maximo)) : "xp27-pend"}">${ind ? esc27(nivelTxt(ind, N[ind.id])) : "Entregado"}</span></div>` }; }),
    ...x.proy.filter(p => trabajoDeMateria27(x, x.T[Number(p.trabajo_id)], d)).map(p => { const t = x.T[Number(p.trabajo_id)] || {};
      return { f: p.creado_en, h: `<div class="xp27-arch"><span>🏗️</span><div><b>${esc27(p.titulo || t.titulo || "Entrega de proyecto")}</b><small class="p27-mut"> · ${esc27(t.titulo && p.titulo ? t.titulo + " · " : "")}${esc27(fechaCorta27(p.creado_en))}</small>${p.descripcion ? `<div class="xp27-desc">${esc27(String(p.descripcion).slice(0, 400))}</div>` : ""}${p.archivo_ruta ? `<a href="${esc27(urlArchivo27(p.archivo_ruta))}" target="_blank" rel="noopener">📎 ${esc27(p.archivo_nombre || "Abrir archivo")}</a>` : ""}${p.justificacion_ia ? `<details class="xp27-resp"><summary>Revisión</summary><div class="xp27-desc">${esc27(String(p.justificacion_ia).slice(0, 1500))}</div></details>` : ""}</div><span class="xp27-nota ${p.nota_ia != null ? clsN(Number(p.nota_ia), 100) : "xp27-pend"}">${p.nota_ia != null ? r1(Number(p.nota_ia)) + " %" : "Entregado"}</span></div>` }; }),
    ...x.docs.filter(dc => trabajoDeMateria27(x, x.T[Number(x.docTid(dc))], d)).map(dc => { const t = x.T[Number(x.docTid(dc))] || {};
      return { f: dc.creado_en, h: `<div class="xp27-arch"><span>📄</span><div><b>${esc27(t.titulo || "Documento")}</b><small class="p27-mut"> · ${esc27(fechaCorta27(dc.creado_en))}</small><br><a href="${esc27(urlArchivo27(dc.archivo_ruta))}" target="_blank" rel="noopener">📎 ${esc27(dc.archivo_nombre || "Abrir documento")}</a></div><span class="xp27-nota xp27-pend">Entregado</span></div>` }; }),
    ...x.tar.map(tt => { const T = tt.entregas_tareas || {}, c = tt.calificacion || null;
      return { f: tt.entregado_en, h: `<div class="xp27-arch"><span>📝</span><div><b>${esc27(T.titulo || "Tarea")}</b><small class="p27-mut"> · ${esc27(T.componente || "Tarea")} · ${esc27(fechaCorta27(tt.entregado_en))}${tt.veces > 1 ? ` · ${tt.veces} veces` : ""}${T.fecha_limite && tt.entregado_en && tt.entregado_en > T.fecha_limite ? " · tardía" : ""}</small><br><small>📎 ${esc27(tt.archivo_nombre || "")}</small>${T.enlace_onedrive ? ` · <a href="${esc27(T.enlace_onedrive)}" target="_blank" rel="noopener">Carpeta OneDrive</a>` : ""}${tt.comentario ? `<div class="xp27-desc">💬 ${esc27(tt.comentario)}</div>` : ""}</div><span class="xp27-nota ${c && c.max ? clsN(c.total, c.max) : "xp27-pend"}">${c && c.max ? `${c.total}/${c.max} pts` : esc27(tt.estado || "Entregada")}</span></div>` }; })]
    .sort((a, b) => String(b.f || "").localeCompare(String(a.f || ""))).map(z => z.h).join("");

  // 4 · Portafolio e insignias.
  const portHTML = x.port.map(p => `<div class="xp27-arch"><span>${p.destacado ? "⭐" : "🗂️"}</span><div><b>${esc27(p.titulo || "Evidencia")}</b><small class="p27-mut"> · ${esc27(fechaCorta27(p.fecha || p.creado_en))}</small>${p.descripcion ? `<div class="xp27-desc">${esc27(p.descripcion)}</div>` : ""}${p.comentario_docente ? `<div class="xp27-desc">💬 ${esc27(p.comentario_docente)}</div>` : ""}${p.enlace ? `<a href="${esc27(p.enlace)}" target="_blank" rel="noopener">Abrir</a>` : ""}</div></div>`).join("")
    + (x.insig.length ? `<p>${x.insig.map(i => `<span class="b-pill">🏅 ${esc27(i.nombre || i.insignia || i.clave || "Insignia")}</span>`).join(" ")}</p>` : "");

  const anual = (() => { if (pers.length < 2) return null; const ns = pers.map(p => notaEst27(d, e.id, p.id).nota); return ns.every(n => n != null) ? redondeoMEP27(ns.reduce((a, n) => a + n, 0) / ns.length) : null; })();
  const cuenta = { plat: (platHTML.match(/class="xp27-act"/g) || []).length, arch: (arch.match(/class="xp27-arch"/g) || []).length };
  box.innerHTML = `<div class="xp27" id="xp27-doc">
    <div class="xp27-cab"><div><h2>${esc27(nom27(e))}</h2><small>${esc27(m.nombre)} · Sección ${esc27(m.seccion)} · CTP Mercedes Norte</small></div>
      <div class="xp27-kpis">${pers.map(p => `<span><small>${esc27(String(p.nombre).replace(/\s+/g, " "))}</small><b>${notaEst27(d, e.id, p.id).nota ?? "—"}</b></span>`).join("")}${pers.length > 1 ? `<span><small>Nota anual</small><b>${anual ?? "—"}</b></span>` : ""}<span><small>En plataformas</small><b>${cuenta.plat}</b></span><span><small>Archivos</small><b>${cuenta.arch}</b></span></div>
      <div class="xp27-acc"><button type="button" class="btn small" id="xp-imp">🖨️ Imprimir / PDF</button></div></div>
    <section><h3>📊 Calificaciones</h3>${califHTML}</section>
    <section><h3>🎮 Trabajo en las plataformas <small class="p27-mut">(juegos, actividades, pruebas, simuladores, convocatoria y Aula de Conta)</small></h3>${platHTML || `<p class="p27-mut">Todavía no tiene trabajos en las plataformas para esta materia.</p>`}</section>
    <section><h3>📎 Archivos que subió</h3>${arch || `<p class="p27-mut">Todavía no ha subido archivos para esta materia.</p>`}</section>
    <section><h3>🗂️ Portafolio${x.insig.length ? " e insignias" : ""}</h3>${portHTML || (esEst27() ? `<p class="p27-mut">Tu portafolio todavía está vacío. Aquí aparecen los trabajos que el profe destaque.</p>` : `<p class="p27-mut">Su portafolio está vacío. Use «➕ Al portafolio» en la pestaña 🎮 Actividades.</p>`)}</section>
    <p class="xp27-pie">Generado el ${new Date().toLocaleDateString("es-CR")} · Reglamento de Evaluación de los Aprendizajes, Decreto 45509-MEP.</p></div>`;

  // Respuestas pregunta por pregunta (selección única, falso/verdadero y pruebas): se cargan al abrir.
  box.querySelectorAll("[data-resp-t]").forEach(dt => dt.addEventListener("toggle", async () => {
    const c = dt.querySelector(".xp27-resp-cuerpo"); if (!dt.open || c.dataset.ok) return;
    c.innerHTML = `<p class="p27-mut">Cargando…</p>`;
    try { c.innerHTML = await construirRetroalimentacionActividad(x.T[dt.dataset.respT], e.id); c.dataset.ok = 1; } catch (er) { c.innerHTML = `<p class="p27-mal">${esc27(er.message || er)}</p>`; }
  }));
  box.querySelector("#xp-imp").onclick = async () => {
    // Abre todas las respuestas antes de imprimir para que salgan en el PDF.
    const D = [...box.querySelectorAll("details")];
    for (const dt of D) { if (!dt.open) { dt.open = true; dt.dispatchEvent(new Event("toggle")); } }
    await new Promise(r => setTimeout(r, 900));
    const css = [...document.querySelectorAll('link[rel="stylesheet"]')].map(l => `<link rel="stylesheet" href="${l.href}">`).join("");
    const w = window.open("", "_blank");
    if (!w) return toast27("El navegador bloqueó la ventana. Permita ventanas emergentes.", 1);
    w.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>Expediente ${esc27(nom27(e))}</title>${css}<style>body{background:#fff!important;color:#111!important;padding:18px;font-family:system-ui,sans-serif}.xp27-acc{display:none}details>summary{list-style:none}@media print{.xp27 section{break-inside:auto}.xp27-it,.xp27-act,.xp27-arch{break-inside:avoid}}</style></head><body class="xp27-print">${box.querySelector("#xp27-doc").outerHTML}</body></html>`);
    w.document.close(); setTimeout(() => { w.focus(); w.print(); }, 700);
  };
}

// ═════════════ 🗂️ Mis trabajos (vista del ESTUDIANTE, ruta #/mis-trabajos) ═════════════
// El estudiante ve su propio expediente de cada materia: notas con retroalimentación, todo lo que hizo en las
// plataformas con sus respuestas, los archivos que subió y su portafolio; y lo guarda en PDF con 🖨️.
async function renderMisTrabajos27() {
  const id = (typeof previewEstudianteId !== "undefined" && previewEstudianteId) || session.id;
  app.innerHTML = `${topbar()}<div class="wrap p27"><a href="#/" class="btn secondary small">&larr; Volver</a>
    <h1>🗂️ Mis trabajos</h1><p class="p27-mut">Todo lo que has hecho en cada materia: tus notas con la retroalimentación del profe, lo que hiciste en las plataformas, juegos y simuladores (con tus respuestas), los archivos que subiste y tu portafolio. Se guarda solo cada vez que trabajas. Con <b>🖨️ Imprimir / PDF</b> lo guardas en tu celular o computadora.</p>
    <div id="mt27-sel" class="vc27-chips" style="margin:.4rem 0 .2rem"></div><div id="mt27-box"><p class="p27-mut">Cargando…</p></div></div>`;
  if (typeof bindTopbar === "function") bindTopbar();
  const box = document.getElementById("mt27-box"), selBox = document.getElementById("mt27-sel");
  try {
    const [{ data: em }, { data: e }] = await Promise.all([
      sb.from("estudiante_materias").select("materia_id").eq("estudiante_id", id),
      sb.from("estudiantes").select("id,nombre,apellido1,apellido2,seccion").eq("id", id).maybeSingle()]);
    const mids = (em || []).map(x => x.materia_id);
    const { data: M } = mids.length ? await sb.from("materias").select("id,nombre,seccion,color").in("id", mids).order("id") : { data: [] };
    if (!e || !(M || []).length) { box.innerHTML = `<div class="p27-vacio">Todavía no tienes materias asignadas.</div>`; return; }
    let sel = +(sessionStorage.getItem("mt27_m") || 0); if (!M.some(m => m.id === sel)) sel = M[0].id;
    const abrir = async () => {
      selBox.innerHTML = M.length > 1 ? M.map(m => `<button type="button" class="${m.id === sel ? "on" : ""}" data-m="${m.id}">${esc27(m.nombre)}</button>`).join("") : "";
      selBox.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { sel = +b.dataset.m; try { sessionStorage.setItem("mt27_m", sel); } catch (er) {} abrir(); });
      const m = M.find(x => x.id === sel);
      box.innerHTML = `<p class="p27-mut">Armando tu expediente de ${esc27(m.nombre)}…</p>`;
      const [d, ev] = await Promise.all([datosEval27(m.id), evidenciasMateria27(m.id)]);
      await expedienteEstudiante27(m, d, ev, e, box);
    };
    await abrir();
  } catch (er) { box.innerHTML = `<p class="p27-mal">No se pudo cargar: ${esc27(er.message || er)}</p>`; }
}

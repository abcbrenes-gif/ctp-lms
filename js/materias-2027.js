// Plataforma 2027 · Materias con formato moderno (pedido del docente, 30-11-2026).
// Tomado de Moodle (tarjetas / lista, filtros, ★), Canvas (color y nombre corto por materia),
// Brightspace (fijar arriba) y Moodle 4 (índice de unidades plegable dentro del curso).
//  #/materias      → tarjetas o lista, filtros por nivel, buscar, ordenar, ★ fijar, color.
//  #/materia/<id>  → banda de color, índice de unidades y RA a la izquierda y pestañas
//                    Contenido · Indicadores · Material y avisos · Estudiantes · Asistencia.
// Requiere js/profe-2027.js (esc27, modal27, toast27, datosMateria27, nom27).

const PALETA27 = ["#5b5bf0", "#0f9f7a", "#d9622b", "#c2417a", "#2f80d1", "#b7791f", "#7c3aed", "#0e7490"];
const NIVEL27 = sec => ({ "10": "Décimo", "11": "Undécimo", "12": "Duodécimo" }[String(sec || "").split("-")[0]] || "Otras");
const colorMat27 = (m, i) => m.color || PALETA27[(Number(m.id) || i || 0) % PALETA27.length];
const nombreMat27 = m => String(m.nombre_corto || m.nombre || "").trim();
const prefMat27 = (k, v) => { try { if (v === undefined) return localStorage.getItem("mat27_" + k); localStorage.setItem("mat27_" + k, v); } catch (e) { return null; } };

async function renderMaterias27() {
  app.innerHTML = `${topbar()}<div class="wrap p27"><div class="p27-cab"><h1>📚 Materias</h1><p>Cargando…</p></div></div>`;
  bindTopbar();
  const [{ data: mats }, { data: em }, { data: prog }, { data: ests }] = await Promise.all([
    sb.from("materias").select("*").order("seccion").order("nombre"),
    sb.from("estudiante_materias").select("materia_id"),
    sb.from("programa").select("id,materia_id,resultados_aprendizaje(id,impartido)"),
    sb.from("estudiantes").select("seccion")]);
  MATERIAS27 = null; // que el resto de pantallas vea los cambios
  const M = mats || [];
  const nEst = {}; (em || []).forEach(x => nEst[x.materia_id] = (nEst[x.materia_id] || 0) + 1);
  const ra = {}; (prog || []).forEach(p => { const r = ra[p.materia_id] = ra[p.materia_id] || { t: 0, i: 0 }; (p.resultados_aprendizaje || []).forEach(x => { r.t++; if (x.impartido) r.i++; }); });
  const secciones = [...new Set([...(ests || []).map(e => e.seccion), ...M.map(m => m.seccion)].filter(Boolean))].sort();
  const niveles = [...new Set(M.map(m => NIVEL27(m.seccion)))];
  const filtro = prefMat27("filtro") || "todas", vista = prefMat27("vista") || "tarjetas", orden = prefMat27("orden") || "seccion";
  const chip = (k, t, n) => `<button type="button" class="mt27-chip ${filtro === k ? "on" : ""}" data-f="${esc27(k)}">${t}${n != null ? ` <small>${n}</small>` : ""}</button>`;
  const wrap = app.querySelector(".wrap");
  wrap.innerHTML = `<div class="p27-cab"><h1>📚 Materias</h1><p>${M.length} materia${M.length === 1 ? "" : "s"} en ${new Set(M.map(m => m.seccion)).size} sección(es). Fije con ★ las que más usa y póngale un color a cada una.</p></div>
    <div class="mt27-barra">
      <div class="mt27-chips">${chip("todas", "Todas", M.length)}${chip("fijadas", "★ Fijadas", M.filter(m => m.fijada).length)}${niveles.map(n => chip(n, n, M.filter(m => NIVEL27(m.seccion) === n).length)).join("")}</div>
      <input id="mt-q" class="b-buscar" placeholder="Buscar materia o sección" style="min-width:200px">
      <select id="mt-orden" class="b-buscar" style="min-width:0"><option value="seccion" ${orden === "seccion" ? "selected" : ""}>Por sección</option><option value="nombre" ${orden === "nombre" ? "selected" : ""}>Por nombre</option><option value="reciente" ${orden === "reciente" ? "selected" : ""}>Abiertas hace poco</option></select>
      <div class="mt27-vista"><button type="button" data-v="tarjetas" class="${vista === "tarjetas" ? "on" : ""}" title="Tarjetas">▦</button><button type="button" data-v="lista" class="${vista === "lista" ? "on" : ""}" title="Lista">☰</button></div>
      <button class="btn" id="mt-nueva">➕ Nueva materia</button></div>
    <div id="mt-cuerpo"></div>`;
  const recientes = (() => { try { return JSON.parse(localStorage.getItem("mat27_recientes") || "[]"); } catch (e) { return []; } })();
  const pintar = () => {
    const q = (document.getElementById("mt-q").value || "").toLowerCase();
    let L = M.filter(m => filtro === "todas" || (filtro === "fijadas" ? m.fijada : NIVEL27(m.seccion) === filtro))
      .filter(m => !q || `${m.nombre} ${m.nombre_corto || ""} ${m.seccion}`.toLowerCase().includes(q));
    const o = prefMat27("orden") || "seccion";
    L.sort((a, b) => (b.fijada - a.fijada) || (o === "nombre" ? nombreMat27(a).localeCompare(nombreMat27(b)) : o === "reciente" ? ((recientes.indexOf(a.id) + 1 || 999) - (recientes.indexOf(b.id) + 1 || 999)) : String(a.seccion).localeCompare(String(b.seccion), "es", { numeric: true }) || nombreMat27(a).localeCompare(nombreMat27(b))));
    const c = document.getElementById("mt-cuerpo");
    if (!L.length) { c.innerHTML = `<div class="p27-vacio">${M.length ? "Ninguna materia coincide con el filtro." : "Todavía no hay materias. Toque «➕ Nueva materia» para crear la primera."}</div>`; return; }
    const prog = m => { const r = ra[m.id] || { t: 0, i: 0 }; return r.t ? Math.round(r.i / r.t * 100) : 0; };
    const acc = m => `<a href="#/materia/${m.id}" data-tab="temas" title="Contenido">📘</a><a href="#/materia/${m.id}" data-tab="plan-ev" title="Plan de evaluación">📑</a><a href="#/materia/${m.id}" data-tab="calif" title="Calificaciones">📊</a><a href="#/materia/${m.id}" data-tab="estudiantes" title="Estudiantes">👥</a><a href="#/materia/${m.id}" data-tab="asistencia" title="Asistencia">✋</a>`;
    if ((prefMat27("vista") || "tarjetas") === "lista") {
      c.innerHTML = `<div class="t27-scroll"><table class="t27"><thead><tr><th></th><th>Materia</th><th>Sección</th><th class="n">Estudiantes</th><th>RA impartidos</th><th>Riesgo</th><th>Abrir</th><th></th></tr></thead><tbody>${L.map((m, i) => `<tr>
        <td><span class="mt27-punto" style="background:${colorMat27(m, i)}"></span></td><td><a href="#/materia/${m.id}"><b>${esc27(nombreMat27(m))}</b></a>${m.nombre_corto ? `<br><small class="p27-mut">${esc27(m.nombre)}</small>` : ""}</td><td>${esc27(m.seccion)}</td><td class="n">${nEst[m.id] || 0}</td>
        <td><div class="mt27-bar"><i style="width:${prog(m)}%;background:${colorMat27(m, i)}"></i></div><small>${(ra[m.id] || {}).i || 0} de ${(ra[m.id] || {}).t || 0}</small></td><td><small data-riesgo="${m.id}">…</small></td>
        <td class="mt27-acc">${acc(m)}</td><td><button type="button" class="mt27-star ${m.fijada ? "on" : ""}" data-star="${m.id}" title="Fijar arriba">★</button><button type="button" class="mt27-menu" data-menu="${m.id}" title="Opciones">⋯</button></td></tr>`).join("")}</tbody></table></div>`;
    } else {
      c.innerHTML = `<div class="mt27-grid">${L.map((m, i) => `<div class="mt27-card" style="--mc:${colorMat27(m, i)}">
        <a class="mt27-banda" href="#/materia/${m.id}"><span>${esc27(m.seccion)}</span><b>${esc27(NIVEL27(m.seccion))}</b></a>
        <div class="mt27-cuerpo"><div class="mt27-tit"><a href="#/materia/${m.id}">${esc27(nombreMat27(m))}</a>
          <span><button type="button" class="mt27-star ${m.fijada ? "on" : ""}" data-star="${m.id}" title="${m.fijada ? "Quitar de fijadas" : "Fijar arriba"}">★</button><button type="button" class="mt27-menu" data-menu="${m.id}" title="Opciones">⋯</button></span></div>
          ${m.nombre_corto ? `<div class="p27-mut">${esc27(m.nombre)}</div>` : ""}
          <div class="p27-mut">👥 ${nEst[m.id] || 0} estudiante${nEst[m.id] === 1 ? "" : "s"}</div>
          <div class="mt27-bar"><i style="width:${prog(m)}%"></i></div>
          <div class="p27-mut" style="font-size:12.5px">RA impartidos ${(ra[m.id] || {}).i || 0} de ${(ra[m.id] || {}).t || 0} · <span data-riesgo="${m.id}">calculando…</span></div>
          <div class="mt27-acc">${acc(m)}</div></div></div>`).join("")}</div>`;
    }
    c.querySelectorAll("[data-tab]").forEach(a => a.addEventListener("click", () => { try { sessionStorage.setItem("mat27_tab", a.dataset.tab); } catch (e) {} }));
    c.querySelectorAll("[data-star]").forEach(b => b.onclick = async () => {
      const m = M.find(x => String(x.id) === b.dataset.star); m.fijada = !m.fijada; pintar();
      const { error } = await sb.from("materias").update({ fijada: m.fijada }).eq("id", m.id); if (error) toast27(error.message, 1);
    });
    c.querySelectorAll("[data-menu]").forEach(b => b.onclick = () => menuMateria27(M.find(x => String(x.id) === b.dataset.menu), M, secciones));
    riesgos27(L);
  };
  wrap.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { prefMat27("filtro", b.dataset.f); renderMaterias27(); });
  wrap.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { prefMat27("vista", b.dataset.v); wrap.querySelectorAll("[data-v]").forEach(x => x.classList.toggle("on", x === b)); pintar(); });
  document.getElementById("mt-orden").onchange = e => { prefMat27("orden", e.target.value); pintar(); };
  document.getElementById("mt-q").oninput = pintar;
  document.getElementById("mt-nueva").onclick = () => formMateria27(null, secciones);
  pintar();
}
const RIESGO_CACHE27 = {};
async function riesgos27(L) {
  for (const m of L) {
    let t = RIESGO_CACHE27[m.id];
    if (t == null) {
      try { const d = await datosMateria27(m.id); const n = d.filas.filter(f => f.riesgo !== "bien").length; t = RIESGO_CACHE27[m.id] = n ? `<a href="#/alertas" style="color:#c2410c" onclick="sessionStorage.setItem('al27_m','${m.id}')">⚠️ ${n} en riesgo</a>` : "✅ al día"; }
      catch (e) { t = ""; }
    }
    document.querySelectorAll(`[data-riesgo="${m.id}"]`).forEach(x => x.innerHTML = t);
  }
}
function formMateria27(m, secciones) {
  const v = m || { color: PALETA27[0] };
  const md = modal27(m ? "✏️ Editar materia" : "➕ Nueva materia", `<div class="f27">
    <label class="f27-ancho">Nombre oficial (como en el programa del MEP)<input name="nombre" value="${esc27(v.nombre || "")}" placeholder="Gestión Contable"></label>
    <label>Nombre corto (opcional)<input name="nombre_corto" value="${esc27(v.nombre_corto || "")}" placeholder="Contable 10"></label>
    <label>Sección<input name="seccion" list="mt-secs" value="${esc27(v.seccion || "")}" placeholder="10-1" ${m ? "disabled" : ""}><datalist id="mt-secs">${secciones.map(s => `<option value="${esc27(s)}">`).join("")}</datalist></label>
    <label class="f27-ancho">Color<span class="mt27-colores">${PALETA27.map(c => `<button type="button" data-c="${c}" style="background:${c}" class="${(v.color || "") === c ? "on" : ""}"></button>`).join("")}<input type="color" name="color" value="${esc27(v.color || PALETA27[0])}"></span></label></div>
    ${m ? "" : `<label style="display:flex;gap:6px;margin:.6rem 0"><input type="checkbox" id="mt-asig" checked> Asignarla de una vez a todos los estudiantes de esa sección</label>`}
    <p><button class="btn" id="mt-ok">Guardar</button></p>`, 600);
  md.el.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { md.el.querySelector("[name=color]").value = b.dataset.c; md.el.querySelectorAll("[data-c]").forEach(x => x.classList.toggle("on", x === b)); });
  md.el.querySelector("#mt-ok").onclick = async () => {
    const o = leerForm27(md.el), fila = { nombre: o.nombre.trim(), nombre_corto: o.nombre_corto.trim() || null, color: o.color };
    if (!fila.nombre) return toast27("Escriba el nombre de la materia.", 1);
    if (m) { const { error } = await sb.from("materias").update(fila).eq("id", m.id); if (error) return toast27(error.message, 1); }
    else {
      fila.seccion = (o.seccion || "").trim(); if (!fila.seccion) return toast27("Escriba la sección.", 1);
      const { data: nueva, error } = await sb.from("materias").insert(fila).select("id").maybeSingle(); if (error) return toast27(error.message, 1);
      if (md.el.querySelector("#mt-asig").checked && nueva) {
        const { data: es } = await sb.from("estudiantes").select("id").eq("seccion", fila.seccion);
        if ((es || []).length) await sb.from("estudiante_materias").insert(es.map(e => ({ estudiante_id: e.id, materia_id: nueva.id })));
      }
    }
    md.cerrar(); toast27("Materia guardada."); renderMaterias27();
  };
}
function menuMateria27(m, M, secciones) {
  const md = modal27(esc27(nombreMat27(m)) + " · " + esc27(m.seccion), `<div class="mt27-opc">
    <button type="button" id="o-ed">✏️ Cambiar nombre corto o color</button>
    <button type="button" id="o-as">👥 Asignar a todos los estudiantes de ${esc27(m.seccion)}</button>
    <a href="#/materia/${m.id}">📘 Abrir la materia</a>
    <button type="button" id="o-del" class="mal">🗑️ Eliminar materia…</button></div><p id="o-st" class="p27-mut"></p>`, 460);
  md.el.querySelector("#o-ed").onclick = () => { md.cerrar(); formMateria27(m, secciones); };
  md.el.querySelector("#o-as").onclick = async () => {
    const st = md.el.querySelector("#o-st"); st.textContent = "Asignando…";
    const { data: es } = await sb.from("estudiantes").select("id").eq("seccion", m.seccion);
    const { data: ya } = await sb.from("estudiante_materias").select("estudiante_id").eq("materia_id", m.id);
    const s = new Set((ya || []).map(x => x.estudiante_id)), falt = (es || []).filter(e => !s.has(e.id));
    if (falt.length) await sb.from("estudiante_materias").insert(falt.map(e => ({ estudiante_id: e.id, materia_id: m.id })));
    st.textContent = falt.length ? `Listo: se asignó a ${falt.length} estudiante(s).` : "Ya la tenían todos.";
  };
  md.el.querySelector("#o-del").onclick = async () => {
    const [{ count: ni }, { count: np }] = await Promise.all([
      sb.from("indicadores").select("id", { count: "exact", head: true }).eq("materia_id", m.id),
      sb.from("programa").select("id", { count: "exact", head: true }).eq("materia_id", m.id)]);
    if ((ni || np) && !confirm(`⚠️ «${m.nombre}» (${m.seccion}) tiene ${ni || 0} indicador(es) y ${np || 0} unidad(es) del programa. Si la elimina se pierden con sus notas.\n\n¿Seguro que quiere eliminarla?`)) return;
    if (!(ni || np) && !confirm(`¿Eliminar «${m.nombre}» (${m.seccion})?`)) return;
    const { error } = await sb.from("materias").delete().eq("id", m.id); if (error) return toast27(error.message, 1);
    md.cerrar(); toast27("Materia eliminada."); renderMaterias27();
  };
}

// ═════════════ Dentro de una materia ═════════════
async function mejorarMateriaDetalle27(materiaId) {
  const wrap = app.querySelector(".wrap"), nav = wrap && wrap.querySelector(".cat-navbar");
  if (!wrap || !nav || wrap.querySelector(".md27")) return;
  const { data: m } = await sb.from("materias").select("*").eq("id", materiaId).maybeSingle(); if (!m) return;
  try { const r = JSON.parse(localStorage.getItem("mat27_recientes") || "[]").filter(x => x !== m.id); r.unshift(m.id); localStorage.setItem("mat27_recientes", JSON.stringify(r.slice(0, 12))); } catch (e) {}
  const color = colorMat27(m);
  // Cabecera con color
  const h1 = wrap.querySelector("h1"), sub = h1 && h1.nextElementSibling;
  const volver = wrap.querySelector('a[href="#/materias"]'); if (volver) volver.remove();
  if (h1) h1.outerHTML = `<div class="md27-cab" style="--mc:${color}"><a href="#/materias" class="md27-volver">← Materias</a><div><span>${esc27(m.seccion)} · ${esc27(NIVEL27(m.seccion))}</span><h1>${esc27(nombreMat27(m))}</h1>${m.nombre_corto ? `<small>${esc27(m.nombre)}</small>` : ""}</div>
    <div class="md27-cab-acc"><button type="button" class="mt27-star ${m.fijada ? "on" : ""}" id="md-star" title="Fijar arriba">★</button></div></div>`;
  if (sub && /Sección/.test(sub.textContent)) sub.remove();
  // Pestañas nuevas
  const renombrar = { temas: "📘 Contenido", indicadores: "📊 Indicadores", avisos: "📎 Material y avisos" };
  nav.querySelectorAll("[data-materia-tab]").forEach(b => { if (renombrar[b.dataset.materiaTab]) b.textContent = renombrar[b.dataset.materiaTab]; });
  nav.insertAdjacentHTML("beforeend", `<button class="cat-navlink" data-materia-tab="estudiantes" type="button">👥 Estudiantes</button><button class="cat-navlink" data-materia-tab="asistencia" type="button">✋ Asistencia</button>`);
  const ultimoPanel = [...wrap.querySelectorAll("[data-materia-panel]")].pop();
  ultimoPanel.insertAdjacentHTML("afterend", `<div data-materia-panel="estudiantes" style="display:none"><div id="md-est"><p class="p27-mut">Cargando…</p></div></div><div data-materia-panel="asistencia" style="display:none"><div id="md-asis"><p class="p27-mut">Cargando…</p></div></div>`);
  if (typeof pestanasEval27 === "function") pestanasEval27(m, nav, ultimoPanel);
  const abrir = k => {
    nav.querySelectorAll("[data-materia-tab]").forEach(b => b.classList.toggle("active", b.dataset.materiaTab === k));
    wrap.querySelectorAll("[data-materia-panel]").forEach(p => p.style.display = p.dataset.materiaPanel === k ? "" : "none");
    try { sessionStorage.setItem("mat27_ult_" + m.id, k); } catch (e) {}
    if (k === "estudiantes" || k === "asistencia") cargarEstAsis27(m, color);
    if ((k === "plan-ev" || k === "calif" || k === "evid") && typeof cargarTabEval27 === "function") cargarTabEval27(k, m);
    const lay = wrap.querySelector(".md27"); if (lay) lay.classList.toggle("md27-ancho", k !== "temas");
  };
  nav.querySelectorAll("[data-materia-tab]").forEach(b => b.addEventListener("click", () => abrir(b.dataset.materiaTab)));
  // Índice lateral + contenido
  const lay = document.createElement("div"); lay.className = "md27"; lay.style.setProperty("--mc", color);
  lay.innerHTML = `<aside class="md27-ind" style="--mc:${color}"><div class="md27-ind-cab"><b>Temas</b><button type="button" id="md-pleg" title="Abrir o cerrar todo">⇕</button></div><div id="md-ind"><p class="p27-mut">Cargando…</p></div></aside><div class="md27-main"></div>`;
  nav.before(lay);
  const main = lay.querySelector(".md27-main");
  wrap.querySelectorAll("[data-materia-panel]").forEach(n => main.appendChild(n));
  // Las pestañas van dentro de la franja del título; «Material y avisos» se quita de la vista (no se borra nada).
  const cab = wrap.querySelector(".md27-cab"); if (cab) cab.appendChild(nav);
  const av = nav.querySelector('[data-materia-tab="avisos"]'); if (av) av.remove();
  // «Indicadores» se unió al 📑 Plan de evaluación (🧰 Herramientas de cada indicador); su panel queda oculto.
  const tInd = nav.querySelector('[data-materia-tab="indicadores"]'); if (tInd && nav.querySelector('[data-materia-tab="plan-ev"]')) tInd.remove();
  document.getElementById("md-star").onclick = async e => { m.fijada = !m.fijada; e.target.classList.toggle("on", m.fijada); await sb.from("materias").update({ fijada: m.fijada }).eq("id", m.id); };
  let tab = null; try { tab = sessionStorage.getItem("mat27_tab"); sessionStorage.removeItem("mat27_tab"); tab = tab || sessionStorage.getItem("mat27_ult_" + m.id); } catch (e) {}
  if (tab === "avisos") tab = "temas";
  if (tab === "indicadores" && nav.querySelector('[data-materia-tab="plan-ev"]')) tab = "plan-ev";
  if (tab && wrap.querySelector(`[data-materia-panel="${tab}"]`)) abrir(tab);
  temas27(m, abrir);
}
const ESTASIS27 = {};
async function cargarEstAsis27(m, color) {
  const e1 = document.getElementById("md-est"), e2 = document.getElementById("md-asis");
  if (ESTASIS27[m.id] && e1.dataset.ok) return;
  let d; try { d = ESTASIS27[m.id] || (ESTASIS27[m.id] = await datosMateria27(m.id)); } catch (e) { e1.innerHTML = e2.innerHTML = `<p class="p27-mal">${esc27(e.message)}</p>`; return; }
  e1.dataset.ok = 1;
  const F = [...d.filas].sort((a, b) => nom27(a.est).localeCompare(nom27(b.est)));
  const pill = f => `<span class="r27 r27-${f.riesgo}">${f.riesgo === "alto" ? "Riesgo alto" : f.riesgo === "medio" ? "Atención" : "Al día"}</span>`;
  const enRiesgo = F.filter(f => f.riesgo !== "bien").length, conNota = F.filter(f => f.nota != null);
  const prom = conNota.length ? r1(conNota.reduce((a, f) => a + f.nota, 0) / conNota.length) : null;
  e1.innerHTML = `<div class="p27-kpis"><div class="b-c"><div class="b-m">Estudiantes</div><div class="b-n">${F.length}</div></div><div class="b-c"><div class="b-m">Promedio en curso</div><div class="b-n">${prom ?? "—"}</div></div><div class="b-c"><div class="b-m">En riesgo</div><div class="b-n" style="color:${enRiesgo ? "#c2410c" : "#15803d"}">${enRiesgo}</div></div></div>
    <div class="t27-scroll"><table class="t27"><thead><tr><th>Estudiante</th><th class="n">Nota en curso</th>${Object.keys(F[0] ? F[0].comps : {}).map(k => `<th class="n">${esc27(k)}</th>`).join("")}<th>Estado</th></tr></thead><tbody>
    ${F.map(f => `<tr><td><a href="#/perfil/${encodeURIComponent(f.est.id)}">${esc27(nom27(f.est))}</a></td><td class="n"><b>${f.nota ?? "—"}</b></td>${Object.values(f.comps).map(v => `<td class="n">${v ?? "—"}</td>`).join("")}<td>${pill(f)}${f.motivos.length ? `<br><small class="p27-mut">${esc27(f.motivos.join(" · "))}</small>` : ""}</td></tr>`).join("") || `<tr><td colspan="4">No hay estudiantes asignados. Use ⋯ → «Asignar a todos» en Materias.</td></tr>`}</tbody></table></div>
    <p><a class="btn secondary" href="#/evaluacion">📑 Evaluación por sección</a> <a class="btn secondary" href="#/notas-periodo">📄 Notas por período</a> <a class="btn secondary" href="#/alertas" onclick="sessionStorage.setItem('al27_m','${m.id}')">⚠️ Alerta temprana</a></p>`;
  e2.innerHTML = `<div class="p27-kpis"><div class="b-c"><div class="b-m">Lecciones con asistencia</div><div class="b-n">${d.impartidas}</div></div><div class="b-c"><div class="b-m">Ausencias injustificadas</div><div class="b-n">${F.reduce((a, f) => a + f.ausIn, 0)}</div></div><div class="b-c"><div class="b-m">Tardías</div><div class="b-n">${F.reduce((a, f) => a + f.tard, 0)}</div></div></div>
    <p><a class="btn" href="#/asistencia">✋ Pasar lista</a> <a class="btn secondary" href="#/justificaciones">🧾 Justificaciones</a> <a class="btn secondary" href="asistencia-red-docente.html">📶 Asistencia por Wi-Fi</a></p>
    <div class="t27-scroll"><table class="t27"><thead><tr><th>Estudiante</th><th class="n">Ausencias inj.</th><th class="n">Tardías</th><th class="n">% asistencia</th><th class="n">Días sin entrar</th></tr></thead><tbody>
    ${[...F].sort((a, b) => b.ausIn - a.ausIn || b.tard - a.tard).map(f => `<tr><td>${esc27(nom27(f.est))}</td><td class="n" style="${f.ausIn >= 3 ? "color:#c2410c;font-weight:700" : ""}">${f.ausIn}</td><td class="n">${f.tard}</td><td class="n">${f.comps.Asistencia ?? "—"}</td><td class="n">${f.diasSin ?? "—"}</td></tr>`).join("")}</tbody></table></div>`;
}

(function () {
  const rd = renderMateriaDetalle;
  renderMateriaDetalle = async function (id) { await rd.apply(this, arguments); try { await mejorarMateriaDetalle27(id); } catch (e) { console.error(e); } };
})();

// ═════════════ Temas: lector + tablero (pedido del docente, 30-11-2026) ═════════════
// El índice de la izquierda lista los temas por cuadro (o por unidad). Al tocar uno se abre
// aquí mismo: en modo 📖 Lector a la derecha; en modo 🗂️ Tablero en un panel lateral.
// El tablero mueve cada tema entre Por dar · En curso · Impartido (publicaciones.estado_clase).
const ESTADOS27 = [["por_dar", "Por dar", "#94a3b8"], ["en_curso", "En curso", "#f59e0b"], ["impartido", "Impartido", "#16a34a"]];
if (/[?&]embed=1/.test(location.search)) document.documentElement.classList.add("embed27");
async function temas27(m, abrirTab) {
  const { data: prog } = await sb.from("programa").select("id,unidad,resultados_aprendizaje(id,resultado,saberes,impartido)").eq("materia_id", m.id).order("id");
  const RA = (prog || []).flatMap(p => (p.resultados_aprendizaje || []).map(r => ({ ...r, unidad: p.unidad })));
  const [{ data: aps }, { data: cuad }] = await Promise.all([
    RA.length ? sb.from("publicaciones").select("id,titulo,resultado_id,habilitado,cuadro_id,estado_clase,orden_tema").in("resultado_id", RA.map(r => r.id)).eq("tipo", "apartado").order("id") : { data: [] },
    sb.from("materia_cuadros").select("id,titulo,orden").eq("materia_id", m.id).order("orden").order("creado_en")]);
  const T = (aps || []).map(a => { const r = RA.find(x => x.id === a.resultado_id) || {}; return { ...a, estado_clase: a.estado_clase || "por_dar", ra: r.resultado || "", unidad: r.unidad || "" }; });
  const C = cuad || [];
  // Grupos: por cuadro si hay cuadros; si no, por unidad del programa.
  const grupos = C.length ? [...C.map(c => ({ k: "c" + c.id, t: c.titulo, L: T.filter(x => x.cuadro_id === c.id) })), { k: "sin", t: "Sin cuadro", L: T.filter(x => !C.some(c => c.id === x.cuadro_id)) }].filter(g => g.L.length)
    : [...new Set(T.map(x => x.unidad))].map(u => ({ k: "u" + u, t: "Unidad " + u, L: T.filter(x => x.unidad === u) }));
  const orden = grupos.flatMap(g => g.L); orden.forEach((x, i) => x.n = i + 1);
  const est = k => ESTADOS27.find(e => e[0] === k) || ESTADOS27[0];
  const ind = document.getElementById("md-ind"); if (!ind) return;
  let sel = Number(localStorage.getItem("tm27_sel_" + m.id)) || (orden[0] && orden[0].id);
  let modo = localStorage.getItem("tm27_modo3") || "tablero";
  let abiertos = {}; try { abiertos = JSON.parse(localStorage.getItem("mat27_ind_" + m.id) || "{}"); } catch (e) {}

  // Panel Contenido: vista nueva arriba; lo anterior queda en «Organizar cuadros».
  const panel = document.querySelector('[data-materia-panel="temas"]');
  const viejo = document.getElementById("materia-apartados");
  panel.insertAdjacentHTML("afterbegin", `<div id="tm27"><div class="tm27-barra"><div class="mt27-vista"><button type="button" data-modo="tablero">🗂️ Tablero</button><button type="button" data-modo="lector">📋 Lista</button></div>
    <span class="p27-mut" id="tm27-cuenta"></span></div><div id="tm27-vista"></div></div>
    <details class="tm27-org"><summary>⚙️ Organizar cuadros y temas (crear cuadros, asignar temas, habilitar)</summary><div id="tm27-org"></div></details>`);
  if (viejo) document.getElementById("tm27-org").appendChild(viejo);

  const pintarIndice = () => {
    if (!T.length) { ind.innerHTML = `<p class="p27-mut">Todavía no hay temas. Créelos en <a href="#/programa">Programa</a> o en «Organizar cuadros» de la pestaña Contenido.</p>`; return; }
    ind.innerHTML = grupos.map((g, i) => `<details class="md27-u" data-u="${esc27(g.k)}" ${(abiertos[g.k] ?? (i === 0 || g.L.some(x => x.id === sel))) ? "open" : ""}><summary><span>${esc27(g.t)}</span><small>${g.L.filter(x => x.estado_clase === "impartido").length}/${g.L.length}</small></summary>
      ${g.L.map(x => `<button type="button" class="tm27-it ${x.id === sel ? "on" : ""} ${x.habilitado ? "" : "off"}" data-t="${x.id}" title="${esc27(x.ra)}"><i style="background:${est(x.estado_clase)[2]}"></i><span>${x.n}. ${esc27(x.titulo || x.ra)}</span></button>`).join("")}</details>`).join("");
    ind.querySelectorAll("details").forEach(d => d.addEventListener("toggle", () => { abiertos[d.dataset.u] = d.open; try { localStorage.setItem("mat27_ind_" + m.id, JSON.stringify(abiertos)); } catch (e) {} }));
    ind.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { abrirTab("temas"); abrirTema(Number(b.dataset.t)); });
    const pl = document.getElementById("md-pleg"); if (pl) pl.onclick = () => { const D = [...ind.querySelectorAll("details")], ab = D.some(d => !d.open); D.forEach(d => d.open = ab); };
    const cnt = document.getElementById("tm27-cuenta"); if (cnt) cnt.textContent = `${T.length} tema${T.length === 1 ? "" : "s"} · ${T.filter(x => x.estado_clase === "impartido").length} impartido(s) · ${T.filter(x => x.estado_clase === "en_curso").length} en curso`;
  };
  const cambiarEstado = async (id, k) => {
    const x = T.find(y => y.id === id); if (!x || x.estado_clase === k) return;
    x.estado_clase = k; pintarIndice(); pintarVista();
    const { error } = await sb.from("publicaciones").update({ estado_clase: k }).eq("id", id); if (error) toast27(error.message, 1);
  };
  // Al escoger un tema se abre en pantalla completa, con ← Volver, 🏠 Inicio y ‹ › entre temas.
  // Al escoger un tema (desde el tablero, la lista o el índice) se abre en pantalla completa con su
  // ruta de 5 fases: Inicio · Desarrollo · Práctica · Evaluación · Cierre.
  function abrirTema(id) {
    sel = id; try { localStorage.setItem("tm27_sel_" + m.id, id); } catch (e) {}
    pintarIndice();
    const x = T.find(y => y.id === id); if (!x) return;
    let c = document.querySelector(".tm27-full");
    if (!c) {
      c = document.createElement("div"); c.className = "tm27-full"; document.body.appendChild(c); document.body.classList.add("tm27-abierto");
      try { history.pushState({ tm27: id }, "", location.hash); } catch (e) {}
    }
    c.style.setProperty("--mc", colorMat27(m));
    const i = orden.indexOf(x), ant = orden[i - 1], sig = orden[i + 1];
    c.innerHTML = `<div class="tm27-fbar"><button type="button" class="tm27-fbtn" data-volver title="Volver a la materia">← <span>${esc27(nombreMat27(m))}</span></button>
      <a class="tm27-fbtn" href="#/" data-inicio title="Inicio de la plataforma">🏠 <span>Inicio</span></a>
      <div class="tm27-ltit"><small>${esc27(m.seccion)} · ${esc27(grupos.find(g => g.L.includes(x)).t)} · Tema ${x.n} de ${orden.length}${x.habilitado ? "" : " · 🔒 no habilitado"}</small><b>${esc27(x.titulo || x.ra)}</b></div>
      <select class="tm27-est" data-est="${x.id}">${ESTADOS27.map(([k, t]) => `<option value="${k}" ${x.estado_clase === k ? "selected" : ""}>${t}</option>`).join("")}</select>
      <button type="button" class="tm27-nav" data-ir="${ant ? ant.id : ""}" ${ant ? "" : "disabled"} title="Tema anterior">‹</button>
      <button type="button" class="tm27-nav" data-ir="${sig ? sig.id : ""}" ${sig ? "" : "disabled"} title="Tema siguiente">›</button></div>
      <div class="tm27-fbody"></div>`;
    c.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => b.dataset.ir && abrirTema(Number(b.dataset.ir)));
    const selEst = c.querySelector("[data-est]"); selEst.onchange = () => cambiarEstado(x.id, selEst.value);
    c.querySelector("[data-volver]").onclick = () => history.back();
    c.querySelector("[data-inicio]").onclick = () => cerrarFull();
    rutaTema27({ m, x, RA, cuerpo: c.querySelector(".tm27-fbody"), irTab: k => { history.back(); abrirTab(k); },
      estadoTema: k => { if (x.estado_clase !== k) { cambiarEstado(x.id, k); selEst.value = k; } } });
  }
  function cerrarFull() { document.querySelector(".tm27-full")?.remove(); document.body.classList.remove("tm27-abierto"); }
  window.addEventListener("popstate", () => { if (document.querySelector(".tm27-full")) cerrarFull(); });
  function pintarVista() {
    document.querySelectorAll("[data-modo]").forEach(b => b.classList.toggle("on", b.dataset.modo === modo));
    const v = document.getElementById("tm27-vista"); if (!v) return;
    if (!T.length) { v.innerHTML = `<div class="p27-vacio">Esta materia todavía no tiene temas.</div>`; return; }
    if (modo === "lector") {
      v.innerHTML = grupos.map(g => `<div class="tm27-gr"><div class="tm27-grcab">${esc27(g.t)}<small>${g.L.filter(x => x.estado_clase === "impartido").length} de ${g.L.length} impartidos</small></div>
        ${g.L.map(x => `<button type="button" class="tm27-fila ${x.id === sel ? "on" : ""}" data-fila="${x.id}"><span class="tm27-num">${x.n}</span><span class="tm27-ftx"><b>${esc27(x.titulo || x.ra)}</b>${x.titulo && x.ra && x.titulo !== x.ra ? `<small>${esc27(x.ra)}</small>` : ""}</span>
          <span class="tm27-pill" style="--ec:${est(x.estado_clase)[2]}">${est(x.estado_clase)[1]}</span>${x.habilitado ? "" : '<span title="No habilitado para estudiantes">🔒</span>'}<span class="tm27-abrir">Abrir ⤢</span></button>`).join("")}</div>`).join("");
      v.querySelectorAll("[data-fila]").forEach(b => b.onclick = () => abrirTema(Number(b.dataset.fila)));
      return;
    }
    v.dataset.t = "";
    v.innerHTML = `<div class="tm27-tab">${ESTADOS27.map(([k, t, c]) => { const L = orden.filter(x => x.estado_clase === k);
      return `<div class="tm27-col" data-col="${k}"><div class="tm27-colcab"><i style="background:${c}"></i>${t}<small>${L.length}</small></div>
        ${L.map(x => `<div class="tm27-card ${x.id === sel ? "on" : ""}" draggable="true" data-card="${x.id}"><small>${esc27(grupos.find(g => g.L.includes(x)).t)}</small><b>${x.n}. ${esc27(x.titulo || x.ra)}</b>
          <div class="tm27-mover">${ESTADOS27.filter(e => e[0] !== k).map(([k2, t2]) => `<button type="button" data-mv="${k2}" title="Mover a ${t2}">${k2 === "impartido" ? "✓" : k2 === "en_curso" ? "▶" : "↺"} ${t2}</button>`).join("")}</div></div>`).join("") || `<div class="tm27-vaciocol">Arrastre un tema aquí</div>`}</div>`; }).join("")}</div>`;
    v.querySelectorAll(".tm27-card").forEach(k => {
      const id = Number(k.dataset.card);
      k.addEventListener("dragstart", e => { e.dataTransfer.setData("text/plain", id); k.classList.add("arr"); });
      k.addEventListener("dragend", () => k.classList.remove("arr"));
      k.addEventListener("click", e => { if (e.target.closest("[data-mv]")) return; abrirTema(id); });
      k.querySelectorAll("[data-mv]").forEach(b => b.onclick = () => cambiarEstado(id, b.dataset.mv));
    });
    v.querySelectorAll(".tm27-col").forEach(col => {
      col.addEventListener("dragover", e => { e.preventDefault(); col.classList.add("sobre"); });
      col.addEventListener("dragleave", () => col.classList.remove("sobre"));
      col.addEventListener("drop", e => { e.preventDefault(); col.classList.remove("sobre"); cambiarEstado(Number(e.dataTransfer.getData("text/plain")), col.dataset.col); });
    });
  }
  document.querySelectorAll("[data-modo]").forEach(b => b.onclick = () => { modo = b.dataset.modo; try { localStorage.setItem("tm27_modo3", modo); } catch (e) {} pintarVista(); });
  window.addEventListener("hashchange", () => cerrarFull(), { once: true });
  pintarIndice(); pintarVista();
}

// ═════════════ 🛤️ Ruta del tema en 5 fases (opción B, 30-11-2026): se abre al escoger un tema del tablero ═════════════
// Inicio → Desarrollo → Práctica → Evaluación → Cierre. Desarrollo, Práctica y Evaluación se llenan solos
// con los temas, subtemas, trabajos e indicadores ligados al RA; en todas el docente agrega notas o enlaces.
// Cada fase tiene su estado (Pendiente / En curso / Hecha), guardado en ruta_fases.
const FASES27 = [
  ["inicio", "🌱", "Inicio", "Activar ideas previas y presentar el tema."],
  ["desarrollo", "📘", "Desarrollo", "Subtemas del tema."],
  ["practica", "🛠️", "Práctica", "Trabajos cotidianos y ejercicios del tema."],
  ["evaluacion", "📊", "Evaluación", "Indicadores con los que se evalúa el RA."],
  ["cierre", "🏁", "Cierre", "Repaso, conclusiones y retroalimentación."]];
const EST_FASE27 = [["pendiente", "Pendiente", "#94a3b8"], ["en_curso", "En curso", "#f59e0b"], ["hecha", "Hecha", "#16a34a"]];
async function rutaTema27({ m, x, RA, cuerpo, irTab, estadoTema }) {
  cuerpo.innerHTML = `<p class="p27-mut" style="padding:20px">Cargando la ruta del tema…</p>`;
  const r = RA.find(y => y.id === x.resultado_id) || { resultado: x.ra, unidad: x.unidad };
  const [{ data: subs }, { data: indRA }, { data: filas }, { data: pub }] = await Promise.all([
    sb.from("subtemas").select("id,titulo,orden").eq("publicacion_id", x.id).order("orden"),
    x.resultado_id ? sb.from("indicadores").select("id,letra,descripcion,categoria,fecha_evaluacion").eq("materia_id", m.id).eq("resultado_id", x.resultado_id) : { data: [] },
    sb.from("ruta_fases").select("*").eq("publicacion_id", x.id),
    sb.from("publicaciones").select("contenido").eq("id", x.id).maybeSingle()]);
  const subIds = (subs || []).map(s => s.id);
  const { data: trab } = subIds.length ? await sb.from("trabajos_cotidianos").select("id,titulo,subtema_id,indicador_id,fecha").in("subtema_id", subIds) : { data: [] };
  const { data: indTema } = await sb.from("indicadores").select("id,letra,descripcion,categoria,fecha_evaluacion").eq("publicacion_id", x.id);
  (indTema || []).forEach(i => { if (!(indRA || []).some(y => y.id === i.id)) (indRA || []).push(i); });
  const extraInd = [...new Set((trab || []).map(t => t.indicador_id).filter(id => id && !(indRA || []).some(i => i.id === id)))];
  const { data: indTr } = extraInd.length ? await sb.from("indicadores").select("id,letra,descripcion,categoria,fecha_evaluacion").in("id", extraInd) : { data: [] };
  const inds = [...(indRA || []), ...(indTr || [])];
  const F = {}; (filas || []).forEach(f => F[f.fase] = f);
  const fila = k => F[k] || { estado: "pendiente", items: [] };
  const hechas = () => FASES27.filter(([k]) => fila(k).estado === "hecha").length;
  // Ver una página del tema (introducción, subtema con sus trabajos) dentro de esta misma pantalla.
  const verPagina = (hash, titulo) => {
    cuerpo.innerHTML = `<div class="ru27-sub"><button type="button" class="btn small secondary" id="ru-atras">← Volver a la ruta del tema</button><b>${esc27(titulo || "")}</b></div>
      <iframe class="tm27-frame" src="${location.pathname}?embed=1${hash}" title="${esc27(titulo || "")}"></iframe>`;
    cuerpo.querySelector("#ru-atras").onclick = pintar;
  };
  const guardarFase = async (fase, cambios) => {
    const a = fila(fase), nueva = { materia_id: m.id, publicacion_id: x.id, resultado_id: x.resultado_id || null, fase, estado: a.estado, items: a.items || [], ...cambios, actualizado_en: new Date().toISOString() };
    F[fase] = nueva; pintar();
    const { error } = await sb.from("ruta_fases").upsert(nueva, { onConflict: "publicacion_id,fase" }); if (error) return toast27(error.message, 1);
    // El estado del tema sigue a sus fases: todas hechas → Impartido; alguna empezada → En curso.
    if (hechas() === 5) estadoTema("impartido");
    else if (FASES27.some(([k]) => fila(k).estado !== "pendiente") && x.estado_clase !== "en_curso") estadoTema("en_curso");
  };
  function pintar() {
    const auto = {
      inicio: [{ ic: "📖", t: "Introducción del tema", sub: "Resultado de aprendizaje del programa, introducción, presentaciones, libros, PDF y videos", go: () => introTema27({ m, x, cuerpo, volver: pintar }) }],
      desarrollo: (subs || []).map(s => ({ ic: "📄", t: s.titulo, sub: "Subtema", go: () => verPagina("#/subtema/" + s.id, s.titulo) })),
      practica: (trab || []).map(t => ({ ic: "🛠️", t: t.titulo || "Trabajo", sub: ((subs || []).find(s => s.id === t.subtema_id) || {}).titulo || "", go: () => verPagina("#/subtema/" + t.subtema_id, t.titulo) })),
      evaluacion: inds.map(i => ({ ic: i.categoria === "Pruebas" ? "🧪" : "📊", t: (i.letra ? i.letra + ". " : "") + i.descripcion, sub: i.categoria + (i.fecha_evaluacion ? " · " + i.fecha_evaluacion : "") + " · tocar para calificar", go: () => calificarIndicador27(m, i.id) })),
      cierre: []};
    const vacio = { inicio: "Agregue una pregunta generadora o una actividad para arrancar.", desarrollo: "Este tema no tiene subtemas. Créelos desde la introducción del tema (pestaña Subtemas).", practica: "No hay trabajos cotidianos en los subtemas de este tema.", evaluacion: "Todavía no hay evaluación para este tema. Toque «➕ Crear evaluación de este tema».", cierre: "Agregue un repaso, una conclusión o una actividad de cierre." };
    cuerpo.innerHTML = `<div class="ru27-wrap"><div class="ru27-cab"><small>Unidad ${esc27(r.unidad || "")} · Resultado de aprendizaje</small><h3>${esc27(r.resultado || "")}</h3>
        ${r.saberes ? `<details><summary>Saberes esenciales</summary><div class="ru27-sab">${String(r.saberes).replace(/<script/gi, "")}</div></details>` : ""}
        <div class="ru27-prog"><span class="mt27-bar"><i style="width:${hechas() / 5 * 100}%"></i></span><b>${hechas()} de 5 fases hechas</b>
          <button type="button" class="btn small secondary" id="ru-pag">📄 Página completa del tema</button></div></div>
      <ol class="ru27-fases">${FASES27.map(([fk, ic, nombre, desc], i) => { const f = fila(fk), e = EST_FASE27.find(y => y[0] === f.estado) || EST_FASE27[0], A = auto[fk], P = f.items || [];
        return `<li class="ru27-f" style="--fc:${e[2]}"><div class="ru27-pt">${f.estado === "hecha" ? "✓" : i + 1}</div><div class="ru27-fc">
          <div class="ru27-fcab"><span class="ru27-fn">${ic} ${nombre}</span><small>${desc}</small>
            <div class="ru27-est">${EST_FASE27.map(([ek, et]) => `<button type="button" class="${f.estado === ek ? "on" : ""}" data-fe="${fk}" data-ev="${ek}">${et}</button>`).join("")}</div></div>
          <div class="ru27-items">${A.map((y, j) => `<button type="button" class="ru27-it" data-auto="${fk}:${j}"><span>${y.ic}</span><span><b>${esc27(y.t)}</b>${y.sub ? `<small>${esc27(y.sub)}</small>` : ""}</span><span class="tm27-abrir">Abrir ⤢</span></button>`).join("")}
            ${P.map((y, j) => `<div class="ru27-it ru27-mio"><span>${y.url ? "🔗" : "📝"}</span><span><b>${esc27(y.titulo || "Nota")}</b>${y.texto ? `<small class="ru27-txt">${esc27(y.texto)}</small>` : ""}</span>
              <span class="ru27-acc">${y.url ? `<a href="${esc27(y.url)}" target="_blank" rel="noopener" class="tm27-abrir">Abrir ↗</a>` : ""}<button type="button" data-quitar="${fk}:${j}" title="Quitar">✕</button></span></div>`).join("")}
            ${!A.length && !P.length ? `<p class="p27-mut ru27-vac">${vacio[fk]}</p>` : ""}</div>
          <div class="ru27-add">${fk === "evaluacion" ? `<button type="button" class="btn small" data-crear-ev>➕ Crear evaluación de este tema</button>` : ""}<button type="button" class="btn small secondary" data-add="${fk}">＋ Nota o enlace</button>${["inicio", "practica", "cierre"].includes(fk) ? `<button type="button" class="btn small secondary" data-ia="${fk}">✨ Sugerir con IA</button>` : ""}</div></div></li>`; }).join("")}</ol></div>`;
    cuerpo.querySelector("#ru-pag").onclick = () => verPagina("#/apartado/" + x.id, x.titulo);
    const ce = cuerpo.querySelector("[data-crear-ev]"); if (ce) ce.onclick = () => crearEvaluacion27(m, { resultado_id: x.resultado_id, publicacion_id: x.id, tema: x.titulo }, () => rutaTema27({ m, x, RA, cuerpo, irTab, estadoTema }));
    cuerpo.querySelectorAll("[data-fe]").forEach(b => b.onclick = () => guardarFase(b.dataset.fe, { estado: b.dataset.ev }));
    cuerpo.querySelectorAll("[data-auto]").forEach(b => b.onclick = () => { const [fk, j] = b.dataset.auto.split(":"); auto[fk][j].go(); });
    cuerpo.querySelectorAll("[data-quitar]").forEach(b => b.onclick = () => { const [fk, j] = b.dataset.quitar.split(":"); if (!confirm("¿Quitar esta nota de la ruta?")) return; const L = [...(fila(fk).items || [])]; L.splice(Number(j), 1); guardarFase(fk, { items: L }); });
    cuerpo.querySelectorAll("[data-add]").forEach(b => b.onclick = () => notaFase27(r, b.dataset.add, null, it => guardarFase(b.dataset.add, { items: [...(fila(b.dataset.add).items || []), it] })));
    cuerpo.querySelectorAll("[data-ia]").forEach(b => b.onclick = async () => {
      const fk = b.dataset.ia, nombre = FASES27.find(y => y[0] === fk)[2]; b.disabled = true; b.textContent = "✨ Pensando…";
      try {
        const res = await api27("profe-ia", { accion: "asistente", docente: session.nombre, contexto: `Materia: ${m.nombre}, sección ${m.seccion}. Tema: ${x.titulo}. RA: ${r.resultado}. Saberes: ${String(r.saberes || "").replace(/<[^>]+>/g, " ").slice(0, 1500)}. Subtemas: ${(subs || []).map(s => s.titulo).join("; ")}.`,
          mensajes: [{ role: "user", content: `Proponé UNA actividad para la fase de ${nombre} de este tema (lección de 40 a 80 minutos, ETP del MEP). Respondé solo con dos partes: TITULO| (máximo 10 palabras) y TEXTO| (pasos breves, materiales y producto esperado, máximo 120 palabras).` }] });
        const t = res.texto.match(/TITULO\|\s*(.+)/i), y = res.texto.match(/TEXTO\|\s*([\s\S]+)/i);
        notaFase27(r, fk, { titulo: t ? t[1].trim() : nombre, texto: y ? y[1].trim() : res.texto }, it => guardarFase(fk, { items: [...(fila(fk).items || []), it] }));
      } catch (e) { toast27(e.message, 1); }
      b.disabled = false; b.textContent = "✨ Sugerir con IA";
    });
  }
  pintar();
}
function notaFase27(r, fase, pre, guardar) {
  const nombre = (FASES27.find(x => x[0] === fase) || [])[2] || "";
  const md = modal27(`＋ ${nombre} · nota o enlace`, `<div class="f27">
    <label class="f27-ancho">Título<input name="titulo" value="${esc27((pre && pre.titulo) || "")}" placeholder="ej. Lluvia de ideas: ¿qué debe la empresa?"></label>
    <label class="f27-ancho">Descripción o pasos (opcional)<textarea name="texto" rows="5">${esc27((pre && pre.texto) || "")}</textarea></label>
    <label class="f27-ancho">Enlace (opcional: video, presentación, OneDrive)<input name="url" placeholder="https://…"></label></div>
    <p><button class="btn" id="nf-ok">Agregar a ${esc27(nombre)}</button></p>`, 620);
  md.el.querySelector("#nf-ok").onclick = () => {
    const o = leerForm27(md.el); if (!o.titulo.trim() && !o.texto.trim()) return toast27("Escriba al menos el título.", 1);
    if (o.url && !/^https?:\/\//i.test(o.url.trim())) return toast27("El enlace debe empezar con https://", 1);
    md.cerrar(); guardar({ titulo: o.titulo.trim(), texto: o.texto.trim(), url: o.url.trim() || null });
  };
}

// ═════════════ 📖 Introducción del tema (pedido del docente, 30-11-2026) ═════════════
// (El recuadro del RA se quitó a pedido del docente; los saberes del programa siguen armando las presentaciones.)
// 2) Introducción del tema (editable, con IA).  3) Presentación por cada tema estratégico (saber esencial).
// 4) Libros y documentos (PDF, Word).  5) Videos (YouTube/enlace o archivo).  Todo queda en «materiales».
const MAX_MB27 = 50;
const limpio27 = h => String(h || "").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
// Saberes en el orden del programa. Los renglones que terminan en «:» (p. ej. «Nómina:») son títulos de grupo.
// Se lee con el navegador (DOMParser) para aguantar el HTML que trae Word (estilos mso, viñetas «·» en Symbol).
function saberesLista27(raw) {
  let html = String(raw || "");
  if (/&lt;\s*\/?\s*(p|li|span|div|br)\b/i.test(html)) { const t = document.createElement("textarea"); t.innerHTML = html; html = t.value; }
  const d = new DOMParser().parseFromString(html, "text/html");
  d.querySelectorAll("style,script,xml,meta,link,title").forEach(e => e.remove());
  // Cada bloque (p, li, div…) y cada <br> es un renglón; el texto suelto entre bloques también cuenta.
  const BLOQ = "li,p,div,h1,h2,h3,h4,h5,h6,td,th,dt,dd,ul,ol,table,tr";
  d.querySelectorAll("br").forEach(e => e.replaceWith("\u2029"));
  d.body.querySelectorAll(BLOQ).forEach(e => { e.before("\u2029"); e.after("\u2029"); });
  let lineas = d.body.textContent.split("\u2029");
  // Texto plano sin párrafos (p. ej. «…extranjera:  Cuentas por pagar.  Impuesto…»): se separa por saltos o dobles espacios.
  if (!d.body.querySelector(BLOQ)) lineas = lineas.flatMap(t => t.split(/\n|\t| {2,}|\u00a0{2,}/)).flatMap(t => /:\s+\S/.test(t) && t.length > 60 ? t.split(/(?<=:)\s+/) : [t]);
  const vistos = new Set(), out = [];
  lineas = lineas.flatMap(t => { const m = String(t).match(/^(.*\.)\s+([A-ZÁÉÍÓÚÑ][^.]{2,60}:\s*)$/); return m ? [m[1], m[2]] : [t]; });
  lineas.forEach(t => {
    t = t.replace(/\u00a0/g, " ").replace(/\s+/g, " ").replace(/^[\s•·§▪■●◦\-–—*]+/, "").replace(/\s[•·]\s/g, " ").trim();
    if (t.length < 3 || /^[\W\d]+$/.test(t)) return;
    const grupo = /:$/.test(t); t = t.replace(/:$/, "").trim();
    if (!grupo && vistos.has(t.toLowerCase())) return; vistos.add(t.toLowerCase());
    out.push({ t, grupo });
  });
  return out.slice(0, 60);
}
const claveSaber27 = t => t.toLowerCase().normalize("NFD").replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
const urlMat27 = x => x.tipo === "link" ? x.ruta : sb.storage.from("materiales").getPublicUrl(x.ruta).data.publicUrl;
const ytId27 = u => { const m = String(u || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/); return m ? m[1] : null; };
async function introTema27({ m, x, cuerpo, volver }) {
  cuerpo.innerHTML = `<p class="p27-mut" style="padding:20px">Cargando…</p>`;
  const [{ data: ra }, { data: pub }, { data: mats }] = await Promise.all([
    x.resultado_id ? sb.from("resultados_aprendizaje").select("*").eq("id", x.resultado_id).maybeSingle() : { data: null },
    sb.from("publicaciones").select("id,titulo,contenido").eq("id", x.id).maybeSingle(),
    sb.from("materiales").select("*").eq("publicacion_id", x.id).is("subtema_id", null).order("creado_en")]);
  const { data: prog } = ra && ra.programa_id ? await sb.from("programa").select("unidad,subarea,nivel,tiempo_estimado").eq("id", ra.programa_id).maybeSingle() : { data: null };
  let M = mats || [];
  const saberes = saberesLista27(ra && ra.saberes);
  const cat = x => x.categoria || (/video|mp4|webm/i.test(x.tipo || "") || ytId27(x.ruta) ? "video" : /presentation|powerpoint|pptx?$/i.test((x.tipo || "") + x.nombre) ? "presentacion" : "documento");
  const icono = x => ({ video: "🎬", presentacion: "🎞️", libro: "📚", documento: "📄" }[cat(x)] || "📎");
  const verUrl = x => { const u = urlMat27(x); return /\.(pptx?|docx?|xlsx?)$/i.test(x.ruta || "") && x.tipo !== "link" ? "https://view.officeapps.live.com/op/view.aspx?src=" + encodeURIComponent(u) : u; };
  const filaMat = x => `<div class="in27-mat"><span>${icono(x)}</span><span class="in27-mt"><b>${esc27(x.nombre || "Recurso")}</b><small>${x.tipo === "link" ? "Enlace" : (x.tamano_bytes ? (x.tamano_bytes / 1048576).toFixed(1) + " MB" : "Archivo")}</small></span>
    <a href="${esc27(verUrl(x))}" target="_blank" rel="noopener" class="btn small secondary">Ver ↗</a><button type="button" class="in27-x" data-borrar="${x.id}" title="Quitar">✕</button></div>`;
  const videoHTML = x => { const id = ytId27(x.ruta); if (id) return `<div class="in27-vid"><iframe src="https://www.youtube.com/embed/${id}" title="${esc27(x.nombre)}" allowfullscreen loading="lazy"></iframe><div class="in27-vcab"><b>${esc27(x.nombre)}</b><button type="button" class="in27-x" data-borrar="${x.id}">✕</button></div></div>`;
    if (x.tipo !== "link") return `<div class="in27-vid"><video src="${esc27(urlMat27(x))}" controls preload="metadata"></video><div class="in27-vcab"><b>${esc27(x.nombre)}</b><button type="button" class="in27-x" data-borrar="${x.id}">✕</button></div></div>`;
    return filaMat(x); };
  const subidor = (k, acepta, txt) => `<div class="in27-sub"><label class="btn small">⬆️ ${txt}<input type="file" hidden data-subir="${k}" accept="${acepta}"></label>
    <button type="button" class="btn small secondary" data-enlace="${k}">🔗 Agregar enlace</button><span class="p27-mut" data-est="${k}"></span></div>`;
  const pintar = () => {
    const pres = M.filter(y => cat(y) === "presentacion"), libros = M.filter(y => ["libro", "documento"].includes(cat(y)) && !y.saber), videos = M.filter(y => cat(y) === "video");
    const items = saberes.filter(z => !z.grupo);
    const porSaber = k => pres.filter(y => y.saber === k), presSueltas = pres.filter(y => !y.saber || !items.some(z => claveSaber27(z.t) === y.saber));
    cuerpo.innerHTML = `<div class="ru27-sub"><button type="button" class="btn small secondary" id="in-atras">← Volver a la ruta del tema</button><b>📖 Introducción · ${esc27(x.titulo || "")}</b></div>
    <div class="ru27-wrap in27">
      <section class="in27-sec"><div class="in27-scab"><h3>📖 Introducción al tema</h3><span><button type="button" class="btn small secondary" id="in-ia">✨ Redactar con IA</button><button type="button" class="btn small" id="in-guardar">💾 Guardar</button></span></div>
        <div class="in27-intro roa-editable roa-html" contenteditable="true" id="in-texto">${pub && pub.contenido ? pub.contenido : ""}</div><small class="p27-mut" id="in-msg">Escriba aquí la introducción que verán los estudiantes.</small></section>
      <section class="in27-sec"><div class="in27-scab"><h3>🎞️ Presentaciones por tema estratégico</h3><small class="p27-mut">Una o más por cada saber esencial del programa</small></div>
        ${items.length ? `<div class="in27-saberes">${(() => { let n = 0; return saberes.map((z, i) => { if (z.grupo) return `<div class="in27-grupo">${esc27(z.t)}</div>`; n++; const k = claveSaber27(z.t), L = porSaber(k);
          return `<div class="in27-saber ${L.length ? "ok" : ""}"><div class="in27-scab2"><span class="in27-num">${L.length ? "✓" : n}</span><b>${esc27(z.t)}</b>${subidor("pres:" + i, ".ppt,.pptx,.pdf,.key,.odp", "Subir presentación")}</div>${L.map(filaMat).join("")}</div>`; }).join(""); })()}</div>`
          : `<p class="p27-mut">El resultado no tiene saberes esenciales en el programa. Puede subir presentaciones generales:</p>`}
        ${presSueltas.length ? `<h4 class="in27-h4">Otras presentaciones</h4>${presSueltas.map(filaMat).join("")}` : ""}
        ${!items.length ? subidor("pres:-1", ".ppt,.pptx,.pdf,.key,.odp", "Subir presentación") : ""}</section>
      <section class="in27-sec"><div class="in27-scab"><h3>📚 Libros y documentos</h3><small class="p27-mut">PDF, Word o libros digitales (máx. ${MAX_MB27} MB por archivo)</small></div>
        ${libros.map(filaMat).join("") || `<p class="p27-mut">Todavía no hay libros ni documentos.</p>`}${subidor("libro", ".pdf,.doc,.docx,.epub,.txt,.xls,.xlsx", "Subir libro o PDF")}</section>
      <section class="in27-sec"><div class="in27-scab"><h3>🎬 Videos</h3><small class="p27-mut">Pegue un enlace de YouTube (recomendado) o suba un video corto (máx. ${MAX_MB27} MB)</small></div>
        <div class="in27-vids">${videos.map(videoHTML).join("")}</div>${!videos.length ? `<p class="p27-mut">Todavía no hay videos.</p>` : ""}${subidor("video", "video/*", "Subir video")}</section>
    </div>`;
    cuerpo.querySelector("#in-atras").onclick = volver;
    cuerpo.querySelector("#in-guardar").onclick = async () => {
      const html = cuerpo.querySelector("#in-texto").innerHTML;
      const { error } = await sb.from("publicaciones").update({ contenido: html }).eq("id", x.id);
      cuerpo.querySelector("#in-msg").textContent = error ? "❌ " + error.message : "✅ Introducción guardada.";
      if (pub) pub.contenido = html;
    };
    cuerpo.querySelector("#in-ia").onclick = async e => {
      const b = e.target; if (!ra) return toast27("Este tema no tiene resultado de aprendizaje ligado.", 1);
      if (limpio27(cuerpo.querySelector("#in-texto").innerHTML) && !confirm("¿Reemplazar la introducción escrita por un borrador de la IA? (Puede revisarlo antes de guardar.)")) return;
      b.disabled = true; b.textContent = "✨ Redactando…";
      try {
        const r = await fetch("/api/generar-introduccion", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ resultado: ra.resultado, saberes: ra.saberes, estrategias: ra.estrategias, evidencias: ra.evidencias, instrucciones: "Tema: " + (x.titulo || "") }) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error || "Error");
        cuerpo.querySelector("#in-texto").innerHTML = String(j.texto || "").split(/\n{2,}/).map(p => `<p>${esc27(p).replace(/\n/g, "<br>")}</p>`).join("");
        cuerpo.querySelector("#in-msg").textContent = "Borrador de la IA: revíselo y toque 💾 Guardar.";
      } catch (err) { toast27(err.message, 1); }
      b.disabled = false; b.textContent = "✨ Redactar con IA";
    };
    const destino = k => { const [c, i] = k.split(":"); return c === "pres" ? { categoria: "presentacion", saber: Number(i) >= 0 ? claveSaber27(saberes[Number(i)].t) : null } : { categoria: c, saber: null }; };
    cuerpo.querySelectorAll("[data-subir]").forEach(inp => inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return; const k = inp.dataset.subir, st = cuerpo.querySelector(`[data-est="${k}"]`);
      if (f.size > MAX_MB27 * 1048576) { st.textContent = `❌ Pesa ${(f.size / 1048576).toFixed(0)} MB; el máximo es ${MAX_MB27} MB. Súbalo a YouTube u OneDrive y agregue el enlace.`; inp.value = ""; return; }
      st.textContent = "Subiendo…";
      const ruta = `${x.id}/${Date.now()}-${f.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error: e1 } = await sb.storage.from("materiales").upload(ruta, f, { contentType: f.type || undefined });
      if (e1) { st.textContent = "❌ No se pudo subir: " + e1.message; return; }
      const { data: fila, error: e2 } = await sb.from("materiales").insert({ publicacion_id: x.id, nombre: f.name, ruta, tipo: f.type || null, tamano_bytes: f.size, ...destino(k) }).select("*").maybeSingle();
      if (e2) { st.textContent = "❌ " + e2.message; return; }
      M.push(fila); pintar(); toast27("Archivo subido.");
    });
    cuerpo.querySelectorAll("[data-enlace]").forEach(b => b.onclick = () => {
      const k = b.dataset.enlace, md = modal27("🔗 Agregar enlace", `<div class="f27"><label class="f27-ancho">Nombre<input name="nombre" placeholder="${k === "video" ? "Video: ¿qué es un pasivo?" : "Presentación en Canva / Google Slides"}"></label>
        <label class="f27-ancho">Enlace<input name="url" placeholder="https://…"></label></div><p><button class="btn" id="en-ok">Agregar</button></p>`, 560);
      md.el.querySelector("#en-ok").onclick = async () => {
        const o = leerForm27(md.el); let u = o.url.trim(); if (!u) return toast27("Pegue el enlace.", 1); if (!/^https?:\/\//i.test(u)) u = "https://" + u;
        const { data: fila, error } = await sb.from("materiales").insert({ publicacion_id: x.id, nombre: o.nombre.trim() || u, ruta: u, tipo: "link", tamano_bytes: null, ...destino(k) }).select("*").maybeSingle();
        if (error) return toast27(error.message, 1);
        md.cerrar(); M.push(fila); pintar();
      };
    });
    cuerpo.querySelectorAll("[data-borrar]").forEach(b => b.onclick = async () => {
      const y = M.find(z => String(z.id) === b.dataset.borrar); if (!y || !confirm(`¿Quitar «${y.nombre}» de este tema?`)) return;
      const { error } = await sb.from("materiales").delete().eq("id", y.id); if (error) return toast27(error.message, 1);
      if (y.tipo !== "link") await sb.storage.from("materiales").remove([y.ruta]);
      M = M.filter(z => z.id !== y.id); pintar();
    });
  };
  pintar();
}

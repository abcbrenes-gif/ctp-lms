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
    const acc = m => `<a href="#/materia/${m.id}" data-tab="temas" title="Contenido">📘</a><a href="#/materia/${m.id}" data-tab="indicadores" title="Indicadores">📊</a><a href="#/materia/${m.id}" data-tab="estudiantes" title="Estudiantes">👥</a><a href="#/materia/${m.id}" data-tab="asistencia" title="Asistencia">✋</a>`;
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
  const abrir = k => {
    nav.querySelectorAll("[data-materia-tab]").forEach(b => b.classList.toggle("active", b.dataset.materiaTab === k));
    wrap.querySelectorAll("[data-materia-panel]").forEach(p => p.style.display = p.dataset.materiaPanel === k ? "" : "none");
    try { sessionStorage.setItem("mat27_ult_" + m.id, k); } catch (e) {}
    if (k === "estudiantes" || k === "asistencia") cargarEstAsis27(m, color);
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
  document.getElementById("md-star").onclick = async e => { m.fijada = !m.fijada; e.target.classList.toggle("on", m.fijada); await sb.from("materias").update({ fijada: m.fijada }).eq("id", m.id); };
  let tab = null; try { tab = sessionStorage.getItem("mat27_tab"); sessionStorage.removeItem("mat27_tab"); tab = tab || sessionStorage.getItem("mat27_ult_" + m.id); } catch (e) {}
  if (tab === "avisos") tab = "temas";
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
  let modo = localStorage.getItem("tm27_modo2") || "ruta";
  let abiertos = {}; try { abiertos = JSON.parse(localStorage.getItem("mat27_ind_" + m.id) || "{}"); } catch (e) {}

  // Panel Contenido: vista nueva arriba; lo anterior queda en «Organizar cuadros».
  const panel = document.querySelector('[data-materia-panel="temas"]');
  const viejo = document.getElementById("materia-apartados");
  panel.insertAdjacentHTML("afterbegin", `<div id="tm27"><div class="tm27-barra"><div class="mt27-vista"><button type="button" data-modo="ruta">🛤️ Ruta por RA</button><button type="button" data-modo="lector">📋 Lista</button><button type="button" data-modo="tablero">🗂️ Tablero</button></div>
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
      <iframe class="tm27-frame" src="${location.pathname}?embed=1#/apartado/${x.id}" title="${esc27(x.titulo || "Tema")}"></iframe>`;
    c.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => b.dataset.ir && abrirTema(Number(b.dataset.ir)));
    c.querySelectorAll("[data-est]").forEach(s => s.onchange = () => cambiarEstado(Number(s.dataset.est), s.value));
    c.querySelector("[data-volver]").onclick = () => history.back();
    c.querySelector("[data-inicio]").onclick = () => cerrarFull();
  }
  function abrirPagina(hash, titulo, sub) {
    let c = document.querySelector(".tm27-full");
    if (!c) { c = document.createElement("div"); c.className = "tm27-full"; document.body.appendChild(c); document.body.classList.add("tm27-abierto"); try { history.pushState({ tm27: hash }, "", location.hash); } catch (e) {} }
    c.style.setProperty("--mc", colorMat27(m));
    c.innerHTML = `<div class="tm27-fbar"><button type="button" class="tm27-fbtn" data-volver title="Volver a la materia">← <span>${esc27(nombreMat27(m))}</span></button>
      <a class="tm27-fbtn" href="#/" data-inicio title="Inicio de la plataforma">🏠 <span>Inicio</span></a>
      <div class="tm27-ltit"><small>${esc27(sub || "")}</small><b>${esc27(titulo || "")}</b></div></div>
      <iframe class="tm27-frame" src="${location.pathname}?embed=1${hash}" title="${esc27(titulo || "")}"></iframe>`;
    c.querySelector("[data-volver]").onclick = () => history.back();
    c.querySelector("[data-inicio]").onclick = () => cerrarFull();
  }
  function cerrarFull() { document.querySelector(".tm27-full")?.remove(); document.body.classList.remove("tm27-abierto"); }
  window.addEventListener("popstate", () => { if (document.querySelector(".tm27-full")) cerrarFull(); });
  function pintarVista() {
    document.querySelectorAll("[data-modo]").forEach(b => b.classList.toggle("on", b.dataset.modo === modo));
    const v = document.getElementById("tm27-vista"); if (!v) return;
    if (!T.length) { v.innerHTML = `<div class="p27-vacio">Esta materia todavía no tiene temas.</div>`; return; }
    if (modo === "ruta") { v.dataset.t = ""; return rutaRA27({ m, RA, T, v, abrirTema, abrirPagina, irTab: abrirTab }); }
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
  document.querySelectorAll("[data-modo]").forEach(b => b.onclick = () => { modo = b.dataset.modo; try { localStorage.setItem("tm27_modo2", modo); } catch (e) {} pintarVista(); });
  window.addEventListener("hashchange", () => cerrarFull(), { once: true });
  pintarIndice(); pintarVista();
}

// ═════════════ 🛤️ Ruta por RA: cada resultado de aprendizaje en 5 fases (opción B, 30-11-2026) ═════════════
// Inicio → Desarrollo → Práctica → Evaluación → Cierre. Desarrollo, Práctica y Evaluación se llenan solos
// con los temas, subtemas, trabajos e indicadores ligados al RA; en todas el docente agrega notas o enlaces.
// Cada fase tiene su estado (Pendiente / En curso / Hecha), guardado en ruta_fases.
const FASES27 = [
  ["inicio", "🌱", "Inicio", "Activar ideas previas y presentar el resultado de aprendizaje."],
  ["desarrollo", "📘", "Desarrollo", "Temas y subtemas del RA."],
  ["practica", "🛠️", "Práctica", "Trabajos cotidianos y ejercicios del RA."],
  ["evaluacion", "📊", "Evaluación", "Indicadores con los que se evalúa el RA."],
  ["cierre", "🏁", "Cierre", "Repaso, conclusiones y retroalimentación."]];
const EST_FASE27 = [["pendiente", "Pendiente", "#94a3b8"], ["en_curso", "En curso", "#f59e0b"], ["hecha", "Hecha", "#16a34a"]];
async function rutaRA27({ m, RA, T, v, abrirTema, abrirPagina, irTab }) {
  if (!RA.length) { v.innerHTML = `<div class="p27-vacio">Esta materia no tiene resultados de aprendizaje. Cárguelos en <a href="#/programa">Programa</a>.</div>`; return; }
  v.innerHTML = `<p class="p27-mut">Cargando la ruta…</p>`;
  const apIds = T.map(t => t.id), raIds = RA.map(r => r.id);
  const [{ data: subs }, { data: inds }, { data: filas }] = await Promise.all([
    apIds.length ? sb.from("subtemas").select("id,titulo,publicacion_id,orden").in("publicacion_id", apIds).order("orden") : { data: [] },
    sb.from("indicadores").select("id,letra,descripcion,categoria,resultado_id,fecha_evaluacion").eq("materia_id", m.id).in("resultado_id", raIds),
    sb.from("ruta_fases").select("*").eq("materia_id", m.id)]);
  const subIds = (subs || []).map(x => x.id), indIds = (inds || []).map(x => x.id);
  const [{ data: t1 }, { data: t2 }] = await Promise.all([
    subIds.length ? sb.from("trabajos_cotidianos").select("id,titulo,subtema_id,indicador_id,fecha").in("subtema_id", subIds) : { data: [] },
    indIds.length ? sb.from("trabajos_cotidianos").select("id,titulo,subtema_id,indicador_id,fecha").in("indicador_id", indIds) : { data: [] }]);
  const trabajos = [...new Map([...(t1 || []), ...(t2 || [])].map(x => [x.id, x])).values()];
  const F = {}; (filas || []).forEach(f => F[f.resultado_id + "|" + f.fase] = f);
  const fila = (r, f) => F[r.id + "|" + f] || { estado: "pendiente", items: [] };
  let selRA = Number(localStorage.getItem("ruta27_" + m.id)) || RA[0].id; if (!RA.some(r => r.id === selRA)) selRA = RA[0].id;
  const hechas = r => FASES27.filter(([k]) => fila(r, k).estado === "hecha").length;
  const guardarFase = async (r, fase, cambios) => {
    const actual = fila(r, fase), nueva = { materia_id: m.id, resultado_id: r.id, fase, estado: actual.estado, items: actual.items || [], ...cambios, actualizado_en: new Date().toISOString() };
    F[r.id + "|" + fase] = nueva; pintar();
    const { error } = await sb.from("ruta_fases").upsert(nueva, { onConflict: "materia_id,resultado_id,fase" }); if (error) toast27(error.message, 1);
  };
  const pintar = () => {
    const r = RA.find(x => x.id === selRA), k = RA.indexOf(r);
    const temas = T.filter(t => t.resultado_id === r.id), tIds = temas.map(t => t.id);
    const misSubs = (subs || []).filter(x => tIds.includes(x.publicacion_id)), misInds = (inds || []).filter(x => x.resultado_id === r.id);
    const misTrab = trabajos.filter(x => misSubs.some(s => s.id === x.subtema_id) || misInds.some(i => i.id === x.indicador_id));
    const auto = {
      inicio: temas.slice(0, 1).map(t => ({ ic: "📖", t: "Introducción: " + (t.titulo || t.ra), go: () => abrirTema(t.id) })),
      desarrollo: [...temas.map(t => ({ ic: "📘", t: t.titulo || t.ra, sub: t.estado_clase === "impartido" ? "Impartido" : t.estado_clase === "en_curso" ? "En curso" : "", go: () => abrirTema(t.id) })),
        ...misSubs.map(s => ({ ic: "📄", t: s.titulo, sub: "Subtema", go: () => abrirPagina("#/subtema/" + s.id, s.titulo, "Subtema · " + nombreMat27(m)) }))],
      practica: misTrab.map(x => ({ ic: "🛠️", t: x.titulo || "Trabajo", sub: x.fecha || "", go: () => x.subtema_id ? abrirPagina("#/subtema/" + x.subtema_id, x.titulo, "Trabajo cotidiano") : irTab("indicadores") })),
      evaluacion: misInds.map(i => ({ ic: "📊", t: (i.letra ? i.letra + ". " : "") + i.descripcion, sub: i.categoria + (i.fecha_evaluacion ? " · " + i.fecha_evaluacion : ""), go: () => irTab("indicadores") })),
      cierre: []};
    const vacio = { inicio: "Agregue una pregunta generadora o una actividad para arrancar.", desarrollo: "Este RA todavía no tiene temas. Créelos en «Organizar cuadros y temas».", practica: "No hay trabajos cotidianos ligados a los subtemas o indicadores de este RA.", evaluacion: "No hay indicadores ligados a este RA. Créelos en la pestaña Indicadores.", cierre: "Agregue un repaso, una conclusión o una actividad de cierre." };
    v.innerHTML = `<div class="ru27-ras">${RA.map((x, i) => `<button type="button" class="ru27-ra ${x.id === selRA ? "on" : ""}" data-ra="${x.id}"><b>RA ${i + 1}</b><span class="mt27-bar"><i style="width:${hechas(x) / 5 * 100}%"></i></span><small>${x.impartido ? "✓ impartido" : hechas(x) + "/5 fases"}</small></button>`).join("")}</div>
      <div class="ru27-cab"><small>Unidad ${esc27(r.unidad || "")} · RA ${k + 1} de ${RA.length}</small><h3>${esc27(r.resultado)}</h3>
        ${r.saberes ? `<details><summary>Saberes esenciales</summary><div class="ru27-sab">${String(r.saberes).replace(/<script/gi, "")}</div></details>` : ""}
        <div class="ru27-prog"><span class="mt27-bar"><i style="width:${hechas(r) / 5 * 100}%"></i></span><b>${hechas(r)} de 5 fases hechas</b>
          <button type="button" class="btn small ${r.impartido ? "secondary" : ""}" id="ru-imp">${r.impartido ? "✓ RA impartido (quitar)" : "Marcar RA como impartido"}</button></div></div>
      <ol class="ru27-fases">${FASES27.map(([fk, ic, nombre, desc], i) => { const f = fila(r, fk), e = EST_FASE27.find(x => x[0] === f.estado) || EST_FASE27[0], A = auto[fk], P = f.items || [];
        return `<li class="ru27-f" style="--fc:${e[2]}"><div class="ru27-pt">${f.estado === "hecha" ? "✓" : i + 1}</div><div class="ru27-fc">
          <div class="ru27-fcab"><span class="ru27-fn">${ic} ${nombre}</span><small>${desc}</small>
            <div class="ru27-est">${EST_FASE27.map(([ek, et]) => `<button type="button" class="${f.estado === ek ? "on" : ""}" data-fe="${fk}" data-ev="${ek}">${et}</button>`).join("")}</div></div>
          <div class="ru27-items">${A.map((x, j) => `<button type="button" class="ru27-it" data-auto="${fk}:${j}"><span>${x.ic}</span><span><b>${esc27(x.t)}</b>${x.sub ? `<small>${esc27(x.sub)}</small>` : ""}</span><span class="tm27-abrir">Abrir ⤢</span></button>`).join("")}
            ${P.map((x, j) => `<div class="ru27-it ru27-mio"><span>${x.url ? "🔗" : "📝"}</span><span><b>${esc27(x.titulo || "Nota")}</b>${x.texto ? `<small class="ru27-txt">${esc27(x.texto)}</small>` : ""}</span>
              <span class="ru27-acc">${x.url ? `<a href="${esc27(x.url)}" target="_blank" rel="noopener" class="tm27-abrir">Abrir ↗</a>` : ""}<button type="button" data-quitar="${fk}:${j}" title="Quitar">✕</button></span></div>`).join("")}
            ${!A.length && !P.length ? `<p class="p27-mut ru27-vac">${vacio[fk]}</p>` : ""}</div>
          <div class="ru27-add"><button type="button" class="btn small secondary" data-add="${fk}">＋ Nota o enlace</button>${["inicio", "practica", "cierre"].includes(fk) ? `<button type="button" class="btn small secondary" data-ia="${fk}">✨ Sugerir con IA</button>` : ""}</div></div></li>`; }).join("")}</ol>`;
    v.querySelectorAll("[data-ra]").forEach(b => b.onclick = () => { selRA = Number(b.dataset.ra); try { localStorage.setItem("ruta27_" + m.id, selRA); } catch (e) {} pintar(); });
    v.querySelectorAll("[data-fe]").forEach(b => b.onclick = () => guardarFase(r, b.dataset.fe, { estado: b.dataset.ev }));
    v.querySelectorAll("[data-auto]").forEach(b => b.onclick = () => { const [fk, j] = b.dataset.auto.split(":"); auto[fk][j].go(); });
    v.querySelectorAll("[data-quitar]").forEach(b => b.onclick = () => { const [fk, j] = b.dataset.quitar.split(":"); if (!confirm("¿Quitar esta nota de la ruta?")) return; const L = [...(fila(r, fk).items || [])]; L.splice(Number(j), 1); guardarFase(r, fk, { items: L }); });
    v.querySelectorAll("[data-add]").forEach(b => b.onclick = () => notaFase27(r, b.dataset.add, null, it => guardarFase(r, b.dataset.add, { items: [...(fila(r, b.dataset.add).items || []), it] })));
    v.querySelectorAll("[data-ia]").forEach(b => b.onclick = async () => {
      const fk = b.dataset.ia, nombre = FASES27.find(x => x[0] === fk)[2]; b.disabled = true; b.textContent = "✨ Pensando…";
      try {
        const res = await api27("profe-ia", { accion: "asistente", docente: session.nombre, contexto: `Materia: ${m.nombre}, sección ${m.seccion}. RA: ${r.resultado}. Saberes: ${String(r.saberes || "").replace(/<[^>]+>/g, " ").slice(0, 1500)}. Temas: ${temas.map(t => t.titulo).join("; ")}.`,
          mensajes: [{ role: "user", content: `Proponé UNA actividad para la fase de ${nombre} de este resultado de aprendizaje (lección de 40 a 80 minutos, ETP del MEP). Respondé solo con dos partes: TITULO| (máximo 10 palabras) y TEXTO| (pasos breves, materiales y producto esperado, máximo 120 palabras).` }] });
        const t = res.texto.match(/TITULO\|\s*(.+)/i), x = res.texto.match(/TEXTO\|\s*([\s\S]+)/i);
        notaFase27(r, fk, { titulo: t ? t[1].trim() : nombre, texto: x ? x[1].trim() : res.texto }, it => guardarFase(r, fk, { items: [...(fila(r, fk).items || []), it] }));
      } catch (e) { toast27(e.message, 1); }
      b.disabled = false; b.textContent = "✨ Sugerir con IA";
    });
    document.getElementById("ru-imp").onclick = async () => {
      const nuevo = !r.impartido;
      if (!confirm(nuevo ? `¿Marcar el RA ${k + 1} como impartido en el programa?` : `¿Quitar la marca de impartido al RA ${k + 1}?`)) return;
      const { error } = await sb.from("resultados_aprendizaje").update({ impartido: nuevo }).eq("id", r.id); if (error) return toast27(error.message, 1);
      r.impartido = nuevo; pintar();
    };
  };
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

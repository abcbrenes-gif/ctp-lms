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
  lay.innerHTML = `<aside class="md27-ind" style="--mc:${color}"><div class="md27-ind-cab"><b>Índice</b><button type="button" id="md-pleg" title="Abrir o cerrar todo">⇕</button></div><div id="md-ind"><p class="p27-mut">Cargando…</p></div></aside><div class="md27-main"></div>`;
  nav.before(lay);
  const main = lay.querySelector(".md27-main");
  [nav, ...wrap.querySelectorAll("[data-materia-panel]")].forEach(n => main.appendChild(n));
  document.getElementById("md-star").onclick = async e => { m.fijada = !m.fijada; e.target.classList.toggle("on", m.fijada); await sb.from("materias").update({ fijada: m.fijada }).eq("id", m.id); };
  let tab = null; try { tab = sessionStorage.getItem("mat27_tab"); sessionStorage.removeItem("mat27_tab"); tab = tab || sessionStorage.getItem("mat27_ult_" + m.id); } catch (e) {}
  if (tab && wrap.querySelector(`[data-materia-panel="${tab}"]`)) abrir(tab);
  indiceMateria27(m);
}
async function indiceMateria27(m) {
  const { data: prog } = await sb.from("programa").select("id,unidad,resultados_aprendizaje(id,resultado,impartido)").eq("materia_id", m.id).order("id");
  const raIds = (prog || []).flatMap(p => (p.resultados_aprendizaje || []).map(r => r.id));
  const { data: aps } = raIds.length ? await sb.from("publicaciones").select("id,titulo,resultado_id,habilitado").in("resultado_id", raIds).eq("tipo", "apartado").order("id") : { data: [] };
  const caja = document.getElementById("md-ind"); if (!caja) return;
  let abiertos = {}; try { abiertos = JSON.parse(localStorage.getItem("mat27_ind_" + m.id) || "{}"); } catch (e) {}
  if (!(prog || []).length) { caja.innerHTML = `<p class="p27-mut">Esta materia no tiene programa cargado. <a href="#/programa">Cargarlo en Programa</a>.</p>`; return; }
  caja.innerHTML = prog.map((p, i) => { const R = p.resultados_aprendizaje || [], hechos = R.filter(r => r.impartido).length;
    return `<details class="md27-u" data-u="${p.id}" ${abiertos[p.id] ?? i === 0 ? "open" : ""}><summary><span>Unidad ${esc27(p.unidad || i + 1)}</span><small>${hechos}/${R.length}</small></summary>
      ${R.map((r, k) => { const A = (aps || []).filter(a => a.resultado_id === r.id);
        return `<div class="md27-ra ${r.impartido ? "ok" : ""}" title="${esc27(r.resultado)}"><span>${r.impartido ? "✓" : "○"}</span><div><b>RA ${k + 1}</b> ${esc27(String(r.resultado).slice(0, 70))}${String(r.resultado).length > 70 ? "…" : ""}
          ${A.map(a => `<a href="#/apartado/${a.id}" class="${a.habilitado ? "" : "off"}">📄 ${esc27(a.titulo)}</a>`).join("")}</div></div>`; }).join("")}</details>`; }).join("");
  caja.querySelectorAll("details").forEach(d => d.addEventListener("toggle", () => { abiertos[d.dataset.u] = d.open; try { localStorage.setItem("mat27_ind_" + m.id, JSON.stringify(abiertos)); } catch (e) {} }));
  const pl = document.getElementById("md-pleg"); if (pl) pl.onclick = () => { const D = [...caja.querySelectorAll("details")], abrir = D.some(d => !d.open); D.forEach(d => d.open = abrir); };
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

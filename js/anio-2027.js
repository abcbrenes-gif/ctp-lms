// ═══════════ 📅 2027 (#/2027) — solo docente ═══════════
// Espacio para preparar el curso lectivo 2027. Aquí se van colocando las
// herramientas y planes nuevos; los estudiantes no ven nada de esto.
// Lista de pendientes guardada en trabajos_cotidianos (habilitado:false, estrategia "plan_2027").
// Lo de «Curso lectivo 2027» quedó repartido en el menú (pedido del docente, 30-11-2026):
//  #/secciones-2027 (Principal) · #/herramientas-2027 (Juegos y simuladores) · #/pendientes (Principal).
const VISTAS_2027 = { secciones: ["🏫 Secciones 2027", "Grupos y materias del curso, qué ven los estudiantes en «Mi curso» y la vista previa."],
  herramientas: ["🎯 Qué usa cada nivel", "Marque en qué nivel o sección usa cada estrategia o simulador; eso es lo que ve cada estudiante en «Mi curso»."],
  pendientes: ["📝 Pendientes e ideas", "Su lista de cosas por hacer e ideas para el curso. Solo la ve usted."] };
async function renderAnio2027(vista) {
  if (session.role !== "docente") { location.hash = "#/"; return; }
  if (!VISTAS_2027[vista]) { location.hash = "#/pendientes"; return; }
  app.innerHTML = `${topbar()}<div class="wrap" id="a27"><h1>${VISTAS_2027[vista][0]}</h1><p>Cargando…</p></div>`;
  bindTopbar();
  const wrap = document.getElementById("a27"), esc = escAC;
  const { data } = await sb.from("trabajos_cotidianos").select("id, contenido_actividad").eq("contenido_actividad->>estrategia", "plan_2027").order("id").limit(1);
  let reg = (data || [])[0] || null;
  let items = ((reg && reg.contenido_actividad.items) || []).slice();
  let secs = ((reg && reg.contenido_actividad.secciones) || []).slice();
  let usos = { ...((reg && reg.contenido_actividad.usos) || {}) };
  let abiertoEst = !!(reg && reg.contenido_actividad.abierto_estudiantes);
  const guardar = async () => {
    const C = { ...((reg && reg.contenido_actividad) || {}), estrategia: "plan_2027", items, secciones: secs, usos, abierto_estudiantes: abiertoEst };
    if (reg) { const { error } = await sb.from("trabajos_cotidianos").update({ contenido_actividad: C }).eq("id", reg.id); if (error) throw error; }
    else { const { data: d, error } = await sb.from("trabajos_cotidianos").insert({ titulo: "Plan 2027 (registro del profe, no borrar)", tipo_actividad: "rubrica_directa", habilitado: false, contenido_actividad: C }).select("id, contenido_actividad").maybeSingle(); if (error) throw error; reg = d; }
  };
  const pintar = () => {
    const V = VISTAS_2027[vista];
    const lista = `<div class="card" style="padding:1rem">
        <div style="display:flex;gap:.5rem;flex-wrap:wrap"><input id="a27-txt" placeholder="Escriba una idea o pendiente para 2027" style="flex:1;min-width:16rem"><button class="btn" id="a27-add">＋ Agregar</button></div>
        <ul style="list-style:none;padding:0;margin:1rem 0 0">${items.map((x, i) => `<li style="display:flex;gap:.6rem;align-items:center;padding:.5rem 0;border-bottom:1px solid var(--paper-line)">
          <input type="checkbox" data-a27h="${i}" ${x.hecho ? "checked" : ""} aria-label="Marcar como hecho">
          <span style="flex:1;${x.hecho ? "text-decoration:line-through;color:var(--text-muted)" : ""}">${esc(x.t)}</span><small style="color:var(--text-muted)">${esc(x.f || "")}</small>
          <button class="btn secondary small" data-a27d="${i}" title="Quitar">✕</button></li>`).join("") || '<li style="color:var(--text-muted)">Sin pendientes todavía.</li>'}</ul>
        <p id="a27-msg" style="color:var(--text-muted)"></p></div>`;
    wrap.innerHTML = `<h1>${V[0]}</h1><p style="color:var(--text-muted);margin-top:-0.6em">${V[1]}</p>
      ${vista === "pendientes" ? lista : `<div class="card" style="padding:1rem">${vista === "herramientas" ? herramientas27(secs, usos) : partes27(secs, usos, abiertoEst, "secciones")}</div><p id="a27-msg" style="color:var(--text-muted)"></p>`}`;
    const msg = t => { document.getElementById("a27-msg").textContent = t; };
    const hacer = async f => { try { f(); await guardar(); pintar(); } catch (e) { msg("❌ No se pudo guardar: " + e.message); } };
    wrap.querySelectorAll("[data-p27]").forEach(b => b.onclick = () => { try { sessionStorage.setItem("a27_parte", b.dataset.p27); } catch (e) { } pintar(); });
    wrap.querySelectorAll("[data-a27f]").forEach(b => b.onclick = () => { try { sessionStorage.setItem("a27_filtro", b.dataset.a27f); } catch (e) { } pintar(); });
    wrap.querySelectorAll("[data-a27u]").forEach(b => b.onclick = () => hacer(() => { const h = b.dataset.a27u, g = b.dataset.g;
      const act = usos[h] || (HERRAMIENTAS_2027.find(x => x[0] === h) || [])[3] || []; usos[h] = act.includes(g) ? act.filter(x => x !== g) : [...act, g]; }));
    const ab = document.getElementById("a27-abrir");
    if (ab) ab.onchange = () => { if (ab.checked && !confirm("Los estudiantes van a ver «Mi curso 2027» en su perfil y podrán abrir el registro, la asistencia, las entregas y la Misión Auditoría. ¿Abrirlo ya?")) { ab.checked = false; return; } hacer(() => { abiertoEst = ab.checked; }); };
    const pvb = document.getElementById("a27-pvb");
    if (pvb) pvb.onclick = () => { document.getElementById("a27-pvbox").innerHTML = panelEstudiante2027HTML(document.getElementById("a27-pv").value, usos, true); };
    const sAdd = document.getElementById("a27-sadd");
    if (sAdd) sAdd.onclick = () => { const g = id => document.getElementById(id).value.trim(); const sec = g("a27-ssec"), mat = g("a27-smat");
      if (!sec || !mat) { msg("Escriba la sección y la materia."); return; } hacer(() => secs.push({ seccion: sec, nivel: g("a27-sniv"), materia: mat, nota: g("a27-snota") })); };
    wrap.querySelectorAll("[data-a27sd]").forEach(b => b.onclick = () => { if (confirm("¿Quitar esta sección de la lista 2027?")) hacer(() => secs.splice(+b.dataset.a27sd, 1)); });
    const jus = document.getElementById("a27-jus"); if (jus) jus.onclick = () => { location.hash = "#/justificaciones"; };
    const fam = document.getElementById("a27-fam"); if (fam) fam.onclick = () => { location.hash = "#/2027/familias"; };
    if (document.getElementById("a27-add")) { document.getElementById("a27-add").onclick = () => { const t = document.getElementById("a27-txt").value.trim(); if (t) hacer(() => items.push({ t, hecho: false, f: new Date().toLocaleDateString("es-CR") })); };
    document.getElementById("a27-txt").onkeydown = e => { if (e.key === "Enter") document.getElementById("a27-add").click(); }; }
    wrap.querySelectorAll("[data-a27h]").forEach(c => c.onchange = () => hacer(() => { items[+c.dataset.a27h].hecho = c.checked; }));
    wrap.querySelectorAll("[data-a27d]").forEach(b => b.onclick = () => { if (confirm("¿Quitar este pendiente?")) hacer(() => items.splice(+b.dataset.a27d, 1)); });
  };
  pintar();
}

// Las cinco partes del curso 2027 (pedido del docente, 23-11-2026):
// Secciones · Estrategias · Simuladores · Evaluación · Padres. Se ve una a la vez.
// Estrategias y simuladores: [enlace, nombre, tipo, niveles sugeridos]. Los niveles son una
// sugerencia según el tema; el docente los cambia y queda guardado en plan_2027.usos.
const HERRAMIENTAS_2027 = [
  ["aula-contable.html", "📒 Aula Contable NIIF", "Simulador", ["Décimo"]],
  ["liquidaciones.html", "💼 Liquidaciones laborales", "Simulador", ["Décimo"]],
  ["planilla-opoly.html", "🎲 Planilla Opoly", "Estrategia", ["Décimo"]],
  ["laboral.html", "⚖️ Ruta Laboral CR", "Estrategia", ["Décimo"]],
  ["contabilidad-basica.html", "🧭 Ruta Contable Básica", "Estrategia", ["Décimo"]],
  ["taller-contable.html", "🧮 Taller del Ciclo Contable", "Simulador", ["Décimo"]],
  ["ciudad-contable.html", "🏙️ Ciudad Contable", "Simulador", ["Décimo"]],
  ["iva-150.html", "🧾 Declaración del IVA · Formulario 150", "Simulador", ["Undécimo"]],
  ["tiradera.html", "🎤 La Tiradera", "Estrategia", ["Undécimo"]],
  ["seguros.html", "🛡️ Misión Seguros", "Estrategia", ["Undécimo"]],
  ["auditoria.html", "🔎 Auditoría (todo en uno: misión, clases, NIA, caso Valle Sereno, AuditPro)", "Simulador", ["Duodécimo"]],
  ["gestion-empresarial-lab.html", "🚀 EmprendeLab: 12 herramientas de Gestión empresarial (ideas, Canvas, mercado, pitch, SICOP, Gantt, Big Data…)", "Simulador", ["Undécimo"]],
  ["memoria.html", "🧠 Memoria Contable", "Estrategia", []],
  ["simulador-b2b.html", "🤝 ContaRed · Simulador B2B", "Simulador", []],
  ["planeamiento.html", "📘 Planeamiento didáctico (del docente)", "Apoyo", []]
];
const NIVELES_2027 = ["Décimo", "Undécimo", "Duodécimo"];
function herramientas27(secs, usos) {
  const esc = escAC, grupos = [...NIVELES_2027, ...secs.map(x => x.seccion).filter(x => x && !NIVELES_2027.includes(x))];
  let f = "todos"; try { f = sessionStorage.getItem("a27_filtro") || f; } catch (e) { }
  const de = h => usos[h] || (HERRAMIENTAS_2027.find(x => x[0] === h) || [])[3] || [];
  const L = HERRAMIENTAS_2027.filter(x => f === "todos" || (f === "sin" ? !de(x[0]).length : de(x[0]).includes(f)));
  const cuenta = g => HERRAMIENTAS_2027.filter(x => de(x[0]).includes(g)).length;
  return `<div style="display:flex;gap:.35rem;flex-wrap:wrap;margin:.4rem 0 .8rem"><span style="color:var(--text-muted);align-self:center">Ver:</span>
    ${[["todos", "Todos (" + HERRAMIENTAS_2027.length + ")"], ...grupos.map(g => [g, g + " (" + cuenta(g) + ")"]), ["sin", "Sin asignar (" + HERRAMIENTAS_2027.filter(x => !de(x[0]).length).length + ")"]].map(([k, t]) => `<button class="btn small ${f === k ? "" : "secondary"}" data-a27f="${esc(k)}">${esc(t)}</button>`).join("")}</div>
    <div style="overflow-x:auto"><table class="grades"><thead><tr><th>Herramienta</th><th>Tipo</th><th>Quién la usa (toque para cambiar)</th></tr></thead><tbody>
    ${L.map(([h, t, tipo]) => `<tr><td><a href="${esc(h)}">${esc(t)}</a></td><td><small>${esc(tipo)}</small></td><td>${grupos.map(g => `<button class="btn small ${de(h).includes(g) ? "" : "secondary"}" data-a27u="${esc(h)}" data-g="${esc(g)}" title="${de(h).includes(g) ? "Quitar" : "Marcar"} ${esc(g)}">${de(h).includes(g) ? "✓ " : ""}${esc(g)}</button>`).join(" ")}</td></tr>`).join("") || '<tr><td colspan="3" style="color:var(--text-muted)">No hay herramientas en este filtro.</td></tr>'}</tbody></table></div>
    <p style="color:var(--text-muted);font-size:.85rem">Los niveles marcados al inicio son una sugerencia según el tema de cada herramienta. Las secciones que agregue en «Secciones» también aparecen aquí para marcarlas.</p>`;
}
const PARTES_2027 = [
  { id: "secciones", ico: "🏫", t: "Secciones", d: "Los grupos y materias de 2027, el registro de inicio de cada estudiante y la asistencia.",
    links: [["registro-docente.html", "📋 Registro de estudiantes y encargados"], ["asistencia-red-docente.html", "📶 Asistencia por Wi-Fi con PIN al correo"], ["#/periodos", "🗓️ Períodos del curso"]] },
  { id: "estrategias", ico: "🎯", t: "Estrategias y simuladores", d: "Juegos, retos y simuladores para mediar los temas del programa. Marque en qué nivel o sección usa cada uno y filtre para ver lo de cada grupo.", herramientas: true },
  { id: "evaluacion", ico: "📝", t: "Evaluación", d: "Entregas, pruebas y justificaciones, siguiendo el Reglamento de Evaluación (Decreto 45509-MEP).",
    links: [["entregas-docente.html", "📤 Entregas de tareas y proyectos (OneDrive)"], ["#/evaluaciones", "📊 Rúbrica y evaluaciones"], ["examen.html", "🧪 Exámenes"], ["#a27-jus", "📝 Justificaciones de ausencias y tardías"]] },
  { id: "padres", ico: "👪", t: "Padres", d: "El Portal de familias: usted decide qué ven los encargados (calificaciones, trabajos, agenda y avisos) y aprueba su registro.",
    links: [["padres-docente.html", "⚙️ Qué ven los encargados: notas, trabajos, agenda y avisos"], ["#a27-fam", "👪 Registro de familias (QR)"], ["/padres", "👀 Ver el Portal de familias"], ["registro-docente.html", "📋 Datos de los encargados (registro de inicio)"]] }
];
function partes27(secs, usos, abiertoEst, fija) {
  const esc = escAC; let act = "secciones"; try { act = sessionStorage.getItem("a27_parte") || act; } catch (e) { }
  if (fija) act = fija;
  if (act === "simuladores") act = "estrategias";
  const P = PARTES_2027.find(x => x.id === act) || PARTES_2027[0];
  const btn = ([h, t]) => h.startsWith("#a27-") ? `<button class="btn" id="${h.slice(1)}">${esc(t)}</button>` : `<a class="btn" href="${esc(h)}"${h === "/padres" ? ' target="_blank" rel="noopener"' : ""}>${esc(t)}</a>`;
  const vistaEst = P.id !== "secciones" ? "" : `<h3 style="margin:1.2rem 0 .4rem">🎒 Lo que ven los estudiantes</h3>
    <p style="color:var(--text-muted);margin:.2rem 0 .5rem">Cada estudiante entra a la plataforma con su cédula y PIN, como siempre. En su perfil le aparece arriba el apartado <b>«Mi curso 2027»</b>: registro de inicio, marcar asistencia, sus entregas y las estrategias y simuladores de su nivel o sección. Se abre solo el <b>1 de febrero de 2027</b>; si quiere, lo abre antes.</p>
    <label style="display:flex;gap:.5rem;align-items:center;margin:.4rem 0"><input type="checkbox" id="a27-abrir" ${abiertoEst ? "checked" : ""}> <b>Abrir «Mi curso 2027» a los estudiantes desde ya</b></label>
    <div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center;margin:.4rem 0"><span>👀 Ver como un estudiante de</span><select id="a27-pv">${[...new Set([...secs.map(x => x.seccion), "10-1", "11-1", "12-1"])].map(x => `<option>${esc(x)}</option>`).join("")}</select><button class="btn small" id="a27-pvb">Ver</button></div>
    <div id="a27-pvbox"></div>`;
  const tablaSec = P.id !== "secciones" ? "" : vistaEst + `<h3 style="margin:1.2rem 0 .4rem">Secciones y materias 2027</h3>
    ${secs.length ? `<div style="overflow-x:auto"><table class="grades"><thead><tr><th>Sección</th><th>Nivel</th><th>Materia</th><th>Nota</th><th></th></tr></thead><tbody>${secs.map((x, i) => `<tr><td><b>${esc(x.seccion)}</b></td><td>${esc(x.nivel || "")}</td><td>${esc(x.materia)}</td><td>${esc(x.nota || "")}</td><td><button class="btn secondary small" data-a27sd="${i}" title="Quitar">✕</button></td></tr>`).join("")}</tbody></table></div>` : '<p style="color:var(--text-muted)">Todavía no hay secciones para 2027. Agréguelas cuando tenga la asignación.</p>'}
    <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.6rem"><input id="a27-ssec" placeholder="Sección (ej. 10-1)" style="width:9rem"><input id="a27-sniv" placeholder="Nivel (ej. Décimo)" style="width:10rem"><input id="a27-smat" placeholder="Materia (ej. Gestión Contable)" style="flex:1;min-width:12rem"><input id="a27-snota" placeholder="Nota (opcional)" style="flex:1;min-width:10rem"><button class="btn" id="a27-sadd">＋ Agregar sección</button></div>`;
  if (fija) return tablaSec.replace(/^<h3 style="margin:1.2rem 0 .4rem">/, '<h3 style="margin:0 0 .4rem">');
  return `<div style="display:flex;gap:.4rem;flex-wrap:wrap;margin:1rem 0 .6rem">${PARTES_2027.map(x => `<button class="btn ${x.id === P.id ? "" : "secondary"}" data-p27="${x.id}">${x.ico} ${esc(x.t)}</button>`).join("")}</div>
    <div class="card" style="padding:1rem;margin:0 0 1rem"><h2 style="margin-top:0">${P.ico} ${esc(P.t)}</h2><p style="color:var(--text-muted);margin-top:-.4rem">${esc(P.d)}</p>
      ${P.herramientas ? herramientas27(secs, usos) : `<div style="display:flex;gap:.6rem;flex-wrap:wrap">${P.links.map(btn).join("")}</div>`}${tablaSec}</div>`;
}


// ═══════════ 🎒 Lo que ve el estudiante en 2027 ═══════════
// Panel «Mi curso 2027» en el perfil del estudiante. Se ve desde el 1 de febrero de 2027
// (o antes si el docente lo abre) y en la vista previa del docente.
// Las estrategias y simuladores salen según el nivel y la sección marcados en «Estrategias y simuladores».
const PAG_ESTUDIANTE_2027 = { "auditoria.html": "mision-auditoria.html" }; // la versión para estudiantes
function nivelDeSeccion(sec) { const n = String(sec || "").split("-")[0]; return { "10": "Décimo", "11": "Undécimo", "12": "Duodécimo" }[n] || ""; }
function panelEstudiante2027HTML(seccion, usos, previa) {
  const esc = escAC, niv = nivelDeSeccion(seccion);
  const de = h => usos[h] || (HERRAMIENTAS_2027.find(x => x[0] === h) || [])[3] || [];
  // (Las estrategias y simuladores ya salen más abajo en el perfil; aquí no se repiten.)
  const mias = HERRAMIENTAS_2027.filter(([h, , tipo]) => tipo !== "Apoyo" && (de(h).includes(niv) || de(h).includes(seccion)));
  const tarjeta = (href, ico, t, d, c) => `<a href="${esc(href)}" style="display:flex;gap:.8rem;align-items:center;text-decoration:none;color:inherit;border:1px solid var(--paper-line);border-radius:14px;padding:.8rem;background:var(--paper,#fff)">
    <span style="width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font-size:1.4rem;background:${c};flex:none">${ico}</span><span><b>${esc(t)}</b><br><small style="color:var(--text-muted)">${esc(d)}</small></span></a>`;
  const grid = h => `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:.6rem">${h}</div>`;
  return `<div class="card" style="padding:1rem;margin-bottom:1rem;border-left:4px solid #1d63e8">
    ${previa ? `<p style="margin:0 0 .5rem;color:#8a6100;background:#fff6dc;border-radius:8px;padding:.4rem .6rem;font-size:.85rem">👀 Vista previa: así ve este apartado un estudiante de ${esc(seccion || "esa sección")}.</p>` : ""}
    <h2 style="margin:0 0 .2rem">🎒 Mi curso 2027</h2><p style="color:var(--text-muted);margin:0 0 .8rem">Sección ${esc(seccion)}${niv ? " · " + niv : ""}</p>
    <h3 style="margin:.4rem 0 .6rem">Primeros pasos</h3>
    <div class="est-cards" style="grid-template-columns:repeat(auto-fit,minmax(250px,1fr))">${[
      ["registro.html", "#5b8def", "Registro de inicio", "Tus datos y los de tu familia (una sola vez, al empezar).", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5V3h6v1.5"/><path d="M8.5 10h7M8.5 13.5h7M8.5 17h4"/></svg>'],
      ["asistencia-red.html", "#f5a04a", "Marcar asistencia", "Conéctate al Wi-Fi del aula y confirma con el PIN de tu correo MEP.", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 9a14 14 0 0 1 19 0"/><path d="M5.5 12.5a9.5 9.5 0 0 1 13 0"/><path d="M8.8 15.8a5 5 0 0 1 6.4 0"/><circle cx="12" cy="19" r="1.2" fill="currentColor"/></svg>'],
      ["entregas.html", "#3fbf7f", "Mis entregas", "Tareas y proyectos: instrucciones, material, entrega por OneDrive y tu nota.", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V4"/><path d="m7.5 8.5 4.5-4.5 4.5 4.5"/><path d="M4 14v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>']
      ["#/mi-portafolio", "#e0558f", "Mis logros", "Tus insignias y las mejores evidencias de tu trabajo.", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="5"/><path d="m8.5 13.5-1.5 7.5 5-3 5 3-1.5-7.5"/></svg>'],
      ["#/repaso", "#7c3aed", "Temas de estudio", "Resúmenes por tema de las antologías y práctica con preguntas del MEP.", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/></svg>'],
    ].map(([href, c, t, sub, svg]) => `<a class="est-card" href="${esc(href)}" style="--c:${c}"><span class="est-card-deco" aria-hidden="true"></span><span class="est-card-dot" aria-hidden="true"></span><span class="est-card-t">${esc(t)}</span><span class="est-card-s">${esc(sub)}</span><span class="est-card-ic">${svg}</span></a>`).join("")}</div>
  </div>`;
}
async function planDatos2027() {
  const { data } = await sb.from("trabajos_cotidianos").select("contenido_actividad").eq("contenido_actividad->>estrategia", "plan_2027").order("id").limit(1);
  return ((data || [])[0] || {}).contenido_actividad || {};
}
async function pintarPanel2027(s, previa) {
  const box = document.getElementById("panel-2027"); if (!box) return;
  try {
    const C = await planDatos2027();
    const abierto = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Costa_Rica" }) >= "2027-02-01" || !!C.abierto_estudiantes;
    if (!abierto && !previa) return;
    box.innerHTML = panelEstudiante2027HTML(s.seccion, C.usos || {}, previa && !abierto);
  } catch (e) { }
}

// ═══════════ 👪 Registro de familias 2027 ═══════════
// Enlace y código QR públicos (registro-familias.html). Cada registro llega
// «pendiente» (estrategia "registro_encargado"); al aprobarlo pasa al registro
// de encargados que usa #/justificaciones. El servidor firma cada registro
// para saber que salió de verdad del formulario.
const REG_URL = location.origin + "/registro-familias";
function cargarQR() {
  if (window.qrcode) return Promise.resolve();
  return new Promise((ok, mal) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"; s.onload = ok; s.onerror = () => mal(new Error("No se pudo cargar el generador de QR")); document.head.appendChild(s); });
}
function qrSVG(txt, cel) { const q = qrcode(0, "M"); q.addData(txt); q.make(); return q.createSvgTag({ cellSize: cel || 6, margin: 2, scalable: true }); }
async function renderRegistroFamilias() {
  if (session.role !== "docente") { location.hash = "#/"; return; }
  app.innerHTML = `${topbar()}<div class="wrap" id="rf"><p>Cargando…</p></div>`;
  bindTopbar();
  const wrap = document.getElementById("rf"), esc = escAC;
  const [{ data: regs0 }, { data: encs }] = await Promise.all([
    sb.from("trabajos_cotidianos").select("id, contenido_actividad").eq("contenido_actividad->>estrategia", "registro_encargado").order("id", { ascending: false }).limit(500),
    sb.from("trabajos_cotidianos").select("id, contenido_actividad").eq("contenido_actividad->>estrategia", "encargados").order("id").limit(1)]);
  const regs = (regs0 || []).map(x => ({ id: x.id, ...x.contenido_actividad }));
  let regEnc = (encs || [])[0] || null; const ENC = { ...((regEnc && regEnc.contenido_actividad.datos) || {}) };
  let validas = [];
  try { const r = await fetch("/api/padres", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ accion: "validar_registros", registros: regs }) }); validas = (await r.json()).validas || []; } catch (e) { }
  let qr = ""; try { await cargarQR(); qr = qrSVG(REG_URL, 6); } catch (e) { qr = `<p style="color:var(--text-muted)">${esc(e.message)}</p>`; }
  const pend = regs.filter(r => r.estado === "pendiente"), resto = regs.filter(r => r.estado !== "pendiente");
  const fila = (r, conBotones) => { const i = regs.indexOf(r), ok = validas[i];
    return `<tr><td><b>${esc(r.estNombre)}</b><br><small>${esc(r.est)} · ${esc(r.nivel)}</small></td>
      <td>${esc(r.nombre)}<br><small>${esc(r.parentesco)} · céd. ${esc(r.cedula)}</small></td>
      <td>${esc(r.telefono)}<br><small>${esc(r.correo)}</small></td>
      <td>${r.nombre2 ? `${esc(r.nombre2)}<br><small>${esc(r.parentesco2)} · ${esc(r.telefono2)}</small>` : "—"}</td>
      <td><small>${new Date(r.enviado).toLocaleString("es-CR")}<br>${esc(r.dispositivo || "")}</small><br>${ok ? '<span style="color:#1f8f55">✔ del formulario</span>' : '<span style="color:#c2410c">⚠ sin firma válida</span>'}</td>
      <td>${conBotones ? `<button class="btn small" data-rfa="${r.id}">✅ Aprobar</button> <button class="btn secondary small" data-rfr="${r.id}">✕ Rechazar</button>` : (r.estado === "aprobado" ? "✅ Aprobado" : "✕ Rechazado")}</td></tr>`; };
  const tabla = (L, b) => L.length ? `<div style="overflow-x:auto"><table class="grades"><thead><tr><th>Estudiante</th><th>Encargado</th><th>Contacto</th><th>2.º contacto</th><th>Enviado</th><th></th></tr></thead><tbody>${L.map(r => fila(r, b)).join("")}</tbody></table></div>` : '<p style="color:var(--text-muted)">Ninguno.</p>';
  wrap.innerHTML = `<p><button class="btn secondary small" id="rf-volver">← 2027</button></p>
    <h1>👪 Registro de familias 2027</h1>
    <p style="color:var(--text-muted);margin-top:-0.6em">Comparta el código QR o el enlace con los encargados. Cada registro llega aquí como pendiente y solo se activa cuando usted lo aprueba.</p>
    <div class="card" style="padding:1rem;display:flex;gap:1.2rem;flex-wrap:wrap;align-items:center">
      <div style="width:170px;height:170px;background:#fff;border-radius:12px;padding:6px">${qr}</div>
      <div style="flex:1;min-width:16rem"><p style="margin:0 0 .4rem"><b>Enlace:</b> <a href="${esc(REG_URL)}" target="_blank" rel="noopener">${esc(REG_URL)}</a></p>
        <div style="display:flex;gap:.5rem;flex-wrap:wrap"><button class="btn small" id="rf-copiar">📋 Copiar enlace</button><button class="btn small" id="rf-imp">🖨️ Imprimir hoja con QR</button></div>
        <p id="rf-msg" style="color:var(--text-muted);margin:.4rem 0 0"></p></div></div>
    <div class="card" style="padding:1rem"><h2 style="margin-top:0">⏳ Pendientes (${pend.length})</h2>${tabla(pend, true)}</div>
    <div class="card" style="padding:1rem"><h2 style="margin-top:0">📁 Revisados (${resto.length})</h2>${tabla(resto, false)}</div>`;
  const msg = t => { document.getElementById("rf-msg").textContent = t; };
  document.getElementById("rf-volver").onclick = () => { location.hash = "#/secciones-2027"; };
  document.getElementById("rf-copiar").onclick = async () => { try { await navigator.clipboard.writeText(REG_URL); msg("✅ Enlace copiado."); } catch (e) { msg(REG_URL); } };
  document.getElementById("rf-imp").onclick = () => {
    const w = window.open("", "_blank"); if (!w) { msg("Permita ventanas emergentes para imprimir."); return; }
    w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Registro de familias 2027</title><style>body{font-family:Arial,sans-serif;text-align:center;color:#14213d;padding:30px}h1{margin:0 0 4px;font-size:28px}.q{width:320px;height:320px;margin:24px auto}.q svg{width:100%;height:100%}p{font-size:17px;max-width:560px;margin:8px auto}.u{font-family:monospace;font-size:16px;background:#eef3fb;padding:8px 12px;border-radius:8px;display:inline-block}</style></head><body>
      <h1>Registro de familias · Contabilidad 2027</h1><p>CTP Mercedes Norte</p><div class="q">${qrSVG(REG_URL, 10)}</div>
      <p><b>Madre, padre o encargado:</b> escanee este código con la cámara del celular y complete sus datos. Toma unos 3 minutos.</p>
      <p>Si no puede escanearlo, escriba esta dirección:</p><p class="u">${esc(REG_URL)}</p>
      <p style="font-size:14px;color:#5b6b80;margin-top:24px">El registro lo llena el encargado, no el estudiante. El docente confirma cada registro.</p>
      <script>window.onload=()=>setTimeout(()=>window.print(),300)<\/script></body></html>`);
    w.document.close();
  };
  const marcar = async (id, estado) => { const r = regs.find(x => x.id === id); const C = { ...r }; delete C.id; C.estado = estado; C.revisado = new Date().toISOString();
    const { error } = await sb.from("trabajos_cotidianos").update({ contenido_actividad: C }).eq("id", id); if (error) throw error; };
  wrap.querySelectorAll("[data-rfa]").forEach(b => b.onclick = async () => {
    const r = regs.find(x => x.id === +b.dataset.rfa), i = regs.indexOf(r);
    if (!validas[i] && !confirm("Este registro no tiene una firma válida del formulario (pudo haberse creado por otro medio). ¿Aprobarlo de todos modos?")) return;
    const ant = ENC[r.est];
    if (ant && (ant.nombre || ant.telefono || ant.correo) && !confirm(`${r.estNombre} ya tiene encargado registrado:\n${ant.nombre || "—"} · ${ant.telefono || "—"} · ${ant.correo || "—"}\n\n¿Reemplazarlo por ${r.nombre}? (Si es un segundo encargado, cancele y rechace este registro o agréguelo a mano.)`)) return;
    try {
      ENC[r.est] = { ...(ant || {}), nombre: r.nombre, telefono: r.telefono, correo: r.correo, cedula: r.cedula, parentesco: r.parentesco, estNombre: r.estNombre, nivel: r.nivel,
        contacto2: r.nombre2 ? { nombre: r.nombre2, parentesco: r.parentesco2, telefono: r.telefono2 } : (ant && ant.contacto2) || null, registro: r.id };
      const C = { estrategia: "encargados", datos: ENC };
      const q = regEnc ? await sb.from("trabajos_cotidianos").update({ contenido_actividad: C }).eq("id", regEnc.id)
        : await sb.from("trabajos_cotidianos").insert({ titulo: "Encargados de los estudiantes (registro del profe, no borrar)", tipo_actividad: "rubrica_directa", habilitado: false, contenido_actividad: C });
      if (q.error) throw q.error;
      await marcar(r.id, "aprobado"); renderRegistroFamilias();
    } catch (e) { msg("❌ " + e.message); }
  });
  wrap.querySelectorAll("[data-rfr]").forEach(b => b.onclick = async () => {
    if (!confirm("¿Rechazar este registro? No se agrega a los encargados.")) return;
    try { await marcar(+b.dataset.rfr, "rechazado"); renderRegistroFamilias(); } catch (e) { msg("❌ " + e.message); }
  });
}

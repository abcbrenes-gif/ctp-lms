// Plataforma 2027 · 📖 Temas de estudio (pedido del docente, 03-12-2026).
// Las antologías (Fundamentos, Normativa legal, Auditoría y control interno, Presupuesto,
// Estadística y Salud ocupacional) divididas por temas. Cada tema trae introducción, resumen,
// conceptos clave, ejemplo resuelto y preguntas de práctica (tabla repaso_temas).
//  · Estudiante: #/repaso → áreas y temas; al abrir un tema puede «🎯 Practicar» con preguntas del
//    banco MEP del mismo tema del temario (respuesta y justificación visibles al responder).
//  · Profesor: #/repaso → lo mismo, más 👁️ ocultar/mostrar cada tema a los estudiantes.
// Requiere js/profe-2027.js (esc27, toast27).

const AREAS_REP27 = ["Fundamentos de contabilidad", "Sistemas contables", "Contabilidades especiales", "Normativa legal", "Gestión tributaria", "Auditoría y control interno", "Presupuesto", "Estadística", "Salud ocupacional"];
const ICO_REP27 = { "Fundamentos de contabilidad": "📗", "Normativa legal": "⚖️", "Auditoría y control interno": "🔍", "Presupuesto": "📊", "Estadística": "📈", "Salud ocupacional": "🦺", "Sistemas contables": "🗂️", "Contabilidades especiales": "🌾", "Gestión tributaria": "🧾" };

function esProfeRep27() { return typeof session !== "undefined" && session && session.role === "docente" && !(typeof previewEstudianteId !== "undefined" && previewEstudianteId); }

async function renderRepaso27() {
  const profe = esProfeRep27();
  app.innerHTML = `${topbar()}<div class="wrap p27 rep27">${profe ? "" : `<a href="#/" class="btn secondary small">&larr; Volver</a>`}
    <div class="p27-cab"><h1>📖 Temas de estudio</h1><p>Repasa por temas: cada uno trae un resumen, los conceptos clave, un ejemplo resuelto y preguntas de práctica. Con «🎯 Practicar» respondes preguntas de pruebas nacionales del MEP sobre ese tema.</p></div>
    <div id="rep27-box"><p class="p27-mut">Cargando…</p></div></div>`;
  if (typeof bindTopbar === "function") bindTopbar();
  const box = document.getElementById("rep27-box");
  let q = sb.from("repaso_temas").select("id,area,orden,titulo,codigos,publicado").order("orden");
  if (!profe) q = q.eq("publicado", true);
  const { data, error } = await q;
  if (error) { box.innerHTML = `<p class="p27-mal">No se pudieron cargar los temas: ${esc27(error.message)}</p>`; return; }
  const L = data || [];
  if (!L.length) { box.innerHTML = `<div class="p27-vacio">Todavía no hay temas publicados.</div>`; return; }
  const areas = [...AREAS_REP27.filter(a => L.some(t => t.area === a)), ...[...new Set(L.map(t => t.area))].filter(a => !AREAS_REP27.includes(a))];
  let sel = sessionStorage.getItem("rep27_area"); if (!areas.includes(sel)) sel = areas[0];
  const pintar = () => {
    const T = L.filter(t => t.area === sel);
    box.innerHTML = `<div class="vc27-chips rep27-areas">${areas.map(a => `<button type="button" class="${a === sel ? "on" : ""}" data-a="${esc27(a)}">${ICO_REP27[a] || "📘"} ${esc27(a)} <small>${L.filter(t => t.area === a).length}</small></button>`).join("")}</div>
      <div class="rep27-lista">${T.map((t, i) => `<div class="rep27-item${t.publicado ? "" : " oculto"}">
        <button type="button" class="rep27-abrir" data-t="${t.id}"><span class="rep27-n">${i + 1}</span><span>${esc27(t.titulo)}${t.publicado ? "" : ` <small class="p27-mut">(oculto a estudiantes)</small>`}</span><span class="rep27-ir">Abrir →</span></button>
        ${profe ? `<button type="button" class="btn secondary small" data-ver="${t.id}" title="${t.publicado ? "Ocultar a los estudiantes" : "Mostrar a los estudiantes"}">${t.publicado ? "👁️ Visible" : "🙈 Oculto"}</button>` : ""}</div>`).join("")}</div>`;
    box.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { sel = b.dataset.a; try { sessionStorage.setItem("rep27_area", sel); } catch (e) {} pintar(); });
    box.querySelectorAll("[data-t]").forEach(b => b.onclick = () => abrirTemaRep27(+b.dataset.t, T, pintar));
    box.querySelectorAll("[data-ver]").forEach(b => b.onclick = async () => {
      const t = L.find(x => x.id === +b.dataset.ver); t.publicado = !t.publicado;
      const { error: e } = await sb.from("repaso_temas").update({ publicado: t.publicado }).eq("id", t.id);
      if (e) { t.publicado = !t.publicado; return toast27(e.message, 1); }
      toast27(t.publicado ? "Tema visible para los estudiantes." : "Tema oculto para los estudiantes."); pintar();
    });
  };
  pintar();
}

async function abrirTemaRep27(id, T, volver) {
  const box = document.getElementById("rep27-box");
  box.innerHTML = `<p class="p27-mut">Abriendo…</p>`;
  const { data: t, error } = await sb.from("repaso_temas").select("*").eq("id", id).maybeSingle();
  if (error || !t) { box.innerHTML = `<p class="p27-mal">No se pudo abrir el tema.</p>`; return; }
  const i = T.findIndex(x => x.id === id), ant = T[i - 1], sig = T[i + 1];
  box.innerHTML = `<div class="rep27-barra"><button type="button" class="btn secondary small" id="rep27-volver">&larr; Temas de ${esc27(t.area)}</button>
      <span><button type="button" class="btn small" id="rep27-pr">🎯 Practicar este tema</button> <button type="button" class="btn secondary small" id="rep27-imp" title="Imprimir o guardar en PDF">🖨️</button></span></div>
    <article class="rep27-tema"><p class="rep27-area">${ICO_REP27[t.area] || "📘"} ${esc27(t.area)} · Tema ${i + 1}</p><h2>${esc27(t.titulo)}</h2>${t.contenido}
      <p class="rep27-fuente">Fuente: ${esc27(t.fuente || "")}</p></article>
    <div id="rep27-practica"></div>
    <div class="rep27-nav">${ant ? `<button type="button" class="btn secondary small" data-ir="${ant.id}">← ${esc27(ant.titulo)}</button>` : "<span></span>"}${sig ? `<button type="button" class="btn secondary small" data-ir="${sig.id}">${esc27(sig.titulo)} →</button>` : ""}</div>`;
  window.scrollTo(0, 0);
  document.getElementById("rep27-volver").onclick = volver;
  box.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => abrirTemaRep27(+b.dataset.ir, T, volver));
  document.getElementById("rep27-imp").onclick = () => {
    const w = window.open("", "_blank"); if (!w) return toast27("El navegador bloqueó la ventana. Permita ventanas emergentes.", 1);
    w.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${esc27(t.titulo)}</title><style>body{font:15px/1.5 Arial,sans-serif;max-width:800px;margin:24px auto;padding:0 16px;color:#222}table{border-collapse:collapse;width:100%;margin:.5rem 0}th,td{border:1px solid #bbb;padding:5px 7px;text-align:left;vertical-align:top}th{background:#eef}h3{color:#3b3bb3;margin-top:1.2rem}details{margin:.4rem 0}details>p{margin:.2rem 0 .2rem 1rem;color:#225}</style></head><body><p style="color:#777">${esc27(t.area)}</p><h1>${esc27(t.titulo)}</h1>${t.contenido}<p style="color:#777;font-size:12px">Fuente: ${esc27(t.fuente || "")} · CTP Mercedes Norte, Contabilidad</p><script>document.querySelectorAll("details").forEach(d=>d.open=true);setTimeout(()=>print(),300)<\/script></body></html>`);
    w.document.close();
  };
  document.getElementById("rep27-pr").onclick = () => practicaRep27(t);
}

// Práctica: 10 preguntas al azar del banco MEP con el mismo código de tema (respuesta visible al responder).
async function practicaRep27(t) {
  const caja = document.getElementById("rep27-practica");
  const cods = (t.codigos || []).filter(c => c && c !== "OT");
  if (!cods.length) { caja.innerHTML = `<div class="p27-vacio">Este tema no tiene preguntas del banco todavía. Repasa las preguntas de práctica del tema.</div>`; return; }
  caja.innerHTML = `<p class="p27-mut">Buscando preguntas…</p>`;
  const { data, error } = await sb.from("banco_items").select("id,tema,enunciado,opciones,respuesta,justificacion,fuente").eq("tipo", "seleccion").or(cods.map(c => `tema.ilike.${c} ·*`).join(","));
  if (error) { caja.innerHTML = `<p class="p27-mal">${esc27(error.message)}</p>`; return; }
  const P = (data || []).filter(x => (x.opciones || []).length === 4).sort(() => Math.random() - 0.5).slice(0, 10);
  if (!P.length) { caja.innerHTML = `<div class="p27-vacio">Todavía no hay preguntas del banco para este tema.</div>`; return; }
  let bien = 0, hechas = 0;
  caja.innerHTML = `<h3>🎯 Práctica: ${P.length} preguntas de pruebas del MEP</h3><p class="p27-mut">Toca una opción: verás de inmediato si es correcta y por qué. No cuenta para la nota.</p>
    ${P.map((p, n) => `<div class="rep27-p" data-p="${n}"><p><b>${n + 1}.</b> ${esc27(p.enunciado).replace(/\n/g, "<br>")}</p>
      <div class="rep27-ops">${p.opciones.map((o, k) => `<button type="button" data-k="${k}"><b>${"ABCD"[k]})</b> ${esc27(o)}</button>`).join("")}</div><div class="rep27-just"></div></div>`).join("")}
    <p id="rep27-score" class="rep27-score"></p><p><button type="button" class="btn secondary small" id="rep27-otra">🔄 Otras preguntas</button></p>`;
  caja.querySelectorAll(".rep27-p").forEach(div => {
    const p = P[+div.dataset.p], ok = "ABCD".indexOf(String(p.respuesta || "").trim().charAt(0).toUpperCase());
    div.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      if (div.classList.contains("hecha")) return;
      div.classList.add("hecha"); hechas++;
      const k = +b.dataset.k; if (k === ok) bien++;
      div.querySelectorAll("[data-k]").forEach(x => { const kk = +x.dataset.k; if (kk === ok) x.classList.add("ok"); else if (kk === k) x.classList.add("mal"); x.disabled = true; });
      div.querySelector(".rep27-just").innerHTML = `<p>${k === ok ? "✅ ¡Correcto!" : `❌ La respuesta correcta es la <b>${"ABCD"[ok] || "?"}</b>.`} ${esc27(p.justificacion || "")}</p><p class="p27-mut" style="font-size:.8rem">${esc27(p.fuente || "")}</p>`;
      document.getElementById("rep27-score").textContent = `Llevas ${bien} de ${hechas} correctas.`;
    });
  });
  document.getElementById("rep27-otra").onclick = () => practicaRep27(t);
  caja.scrollIntoView({ behavior: "smooth", block: "start" });
}

(function () {
  if (document.getElementById("rep27-css")) return;
  const s = document.createElement("style"); s.id = "rep27-css";
  s.textContent = `.rep27-areas{flex-wrap:wrap;margin:.3rem 0 .8rem}
  .rep27-lista{display:flex;flex-direction:column;gap:.45rem}
  .rep27-item{display:flex;gap:.5rem;align-items:center}
  .rep27-item.oculto{opacity:.6}
  .rep27-abrir{flex:1;display:flex;align-items:center;gap:.7rem;text-align:left;background:var(--card,#fff);border:1px solid var(--border,#e3e3ee);border-radius:12px;padding:.7rem .9rem;cursor:pointer;font:inherit;color:#1f2330;background:#fff}
  .rep27-abrir:hover{border-color:#5b5bf0;box-shadow:0 2px 10px rgba(91,91,240,.12)}
  .rep27-n{display:inline-grid;place-items:center;min-width:1.9rem;height:1.9rem;border-radius:50%;background:#eef0ff;color:#3b3bb3;font-weight:700}
  .rep27-ir{margin-left:auto;color:#5b5bf0;font-size:.85rem;white-space:nowrap}
  .rep27-barra{display:flex;justify-content:space-between;gap:.5rem;flex-wrap:wrap;margin-bottom:.6rem}
  .rep27-tema{background:#fff;color:#1f2330;border:1px solid var(--border,#e3e3ee);border-radius:14px;padding:1rem 1.2rem;line-height:1.55}
  .rep27-tema h2{margin:.1rem 0 .6rem;color:#1f2330}.rep27-tema b,.rep27-tema strong,.rep27-tema summary{color:#1f2330}.rep27-tema h3{color:#3b3bb3;margin:1.1rem 0 .4rem}
  .rep27-tema table{border-collapse:collapse;width:100%;margin:.4rem 0;font-size:.92rem}
  .rep27-tema th,.rep27-tema td{border:1px solid var(--border,#dcdcea);padding:.35rem .5rem;text-align:left;vertical-align:top}
  .rep27-tema th{background:rgba(91,91,240,.08)}
  .rep27-tema details{border:1px solid var(--border,#e3e3ee);border-radius:10px;padding:.45rem .7rem;margin:.35rem 0}
  .rep27-tema summary{cursor:pointer;font-weight:600}
  .rep27-tema details>p{margin:.4rem 0 .1rem;color:#1e7a4f}
  .rep27-area{color:#777;font-size:.85rem;margin:0}.rep27-fuente{color:#888;font-size:.8rem;margin-top:1rem}
  .rep27-nav{display:flex;justify-content:space-between;gap:.5rem;margin:1rem 0;flex-wrap:wrap}
  #rep27-practica{margin-top:1rem}
  .rep27-p{background:#fff;color:#1f2330;border:1px solid var(--border,#e3e3ee);border-radius:12px;padding:.7rem .9rem;margin:.6rem 0}
  .rep27-ops{display:grid;gap:.35rem}
  .rep27-ops button{text-align:left;background:transparent;border:1px solid var(--border,#d7d7e6);border-radius:9px;padding:.45rem .6rem;cursor:pointer;font:inherit;color:#1f2330}
  .rep27-ops button.ok{background:#e3f7ec;border-color:#1e9e5a}.rep27-ops button.mal{background:#fde8e8;border-color:#d64545}
  .rep27-just p{margin:.45rem 0 0}.rep27-score{font-weight:700}`;
  document.head.appendChild(s);
})();

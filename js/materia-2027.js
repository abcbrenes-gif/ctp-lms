// Plataforma 2027 · 📚 Materia a impartir (pedido del docente, 03-12-2026). Solo el profesor.
// Combina «Contabilidad financiera» y «Contabilidad para no contadores» (Guajardo y Andrade)
// con el programa MEP de 10.º (Gestión contable): capítulos divididos en partes, redactadas con
// explicación, ejemplo y ejercicio con solución, más la referencia al libro y al programa.
// Tabla materia_partes. El profesor puede marcar cada parte como «impartida» (fecha).
// Requiere js/profe-2027.js (esc27, toast27).

function esProfeMat27() { return typeof session !== "undefined" && session && session.role === "docente" && !(typeof previewEstudianteId !== "undefined" && previewEstudianteId); }

async function renderMateria27() {
  if (!esProfeMat27()) { location.hash = "#/"; return; }
  app.innerHTML = `${topbar()}<div class="wrap p27 mat27">
    <div class="p27-cab"><h1>📚 Materia a impartir</h1><p>La materia de cada subárea, ordenada según el programa del MEP, parte por parte, con teoría, ejercicios y solucionario en PDF. Solo usted ve esta sección.</p></div>
    <div class="mat27-subs" id="mat27-subs"></div>
    <div class="mat27-filtro"><input type="search" id="mat27-q" placeholder="Buscar un tema (ej.: conciliación, PEPS, aguinaldo)…"></div>
    <div id="mat27-box"><p class="p27-mut">Cargando…</p></div></div>`;
  if (typeof bindTopbar === "function") bindTopbar();
  const box = document.getElementById("mat27-box");
  const { data, error } = await sb.from("materia_partes").select("id,subarea,capitulo,cap_titulo,orden,codigo,titulo,refs,impartida_en").order("capitulo").order("orden").order("codigo");
  if (error) { box.innerHTML = `<p class="p27-mal">No se pudo cargar la materia: ${esc27(error.message)}</p>`; return; }
  const TODO = data || [];
  if (!TODO.length) { box.innerHTML = `<div class="p27-vacio">Todavía no hay partes cargadas.</div>`; return; }
  const nivelSub = x => { const k = /(\d+)\.º/.exec(x || ""); return k ? +k[1] : 99; };
  const SUBS = [...new Set(TODO.map(p => p.subarea || ""))].sort((a, b) => nivelSub(a) - nivelSub(b) || a.localeCompare(b));
  let sub = sessionStorage.getItem("mat27_sub"); if (!SUBS.includes(sub)) sub = SUBS[0];
  let L = TODO.filter(p => (p.subarea || "") === sub);
  const subsBox = document.getElementById("mat27-subs");
  const pintarSubs = () => { subsBox.innerHTML = SUBS.length > 1 ? SUBS.map(x => `<button type="button" class="btn small ${x === sub ? "" : "secondary"}" data-sub="${esc27(x)}">${esc27(x)}</button>`).join(" ") : "";
    subsBox.querySelectorAll("[data-sub]").forEach(b => b.onclick = () => { sub = b.dataset.sub; try { sessionStorage.setItem("mat27_sub", sub); } catch (e) {} L = TODO.filter(p => (p.subarea || "") === sub); pintarSubs(); pintar(); }); };
  const abiertos = new Set(JSON.parse(sessionStorage.getItem("mat27_abiertos") || "[]"));
  const pintar = () => {
    const q = (document.getElementById("mat27-q").value || "").trim().toLowerCase();
    const V = q ? L.filter(p => (p.titulo + " " + p.cap_titulo + " " + p.codigo).toLowerCase().includes(q)) : L;
    const caps = [...new Set(V.map(p => p.capitulo))];
    const hechas = L.filter(p => p.impartida_en).length;
    box.innerHTML = `<p class="mat27-avance">Impartidas: <b>${hechas}</b> de ${L.length} partes</p>` + (caps.length ? caps.map(c => {
      const P = V.filter(p => p.capitulo === c), todas = L.filter(p => p.capitulo === c);
      const n = todas.filter(p => p.impartida_en).length;
      return `<details class="mat27-cap" data-c="${c}" ${q || abiertos.has(sub + "|" + c) ? "open" : ""}><summary><span class="mat27-num">${c}</span><span>${esc27(P[0].cap_titulo)}</span><small>${n}/${todas.length}</small></summary>
        <div class="mat27-partes">${P.map(p => `<button type="button" class="mat27-parte${p.impartida_en ? " ok" : ""}" data-p="${p.id}"><b>${esc27(p.codigo)}</b> ${esc27(p.titulo)}${p.impartida_en ? ` <small>✅ ${esc27(p.impartida_en)}</small>` : ""}</button>`).join("")}</div></details>`;
    }).join("") : `<div class="p27-vacio">No hay partes con «${esc27(q)}».</div>`);
    box.querySelectorAll("details.mat27-cap").forEach(d => d.ontoggle = () => { const c = sub + "|" + d.dataset.c; d.open ? abiertos.add(c) : abiertos.delete(c); try { sessionStorage.setItem("mat27_abiertos", JSON.stringify([...abiertos])); } catch (e) {} });
    box.querySelectorAll("[data-p]").forEach(b => b.onclick = () => abrirParteMat27(+b.dataset.p, L, pintar));
  };
  document.getElementById("mat27-q").oninput = pintar;
  pintarSubs(); pintar();
}

let PDF_MAT27 = null;
async function pdfsMat27() {
  if (PDF_MAT27) return PDF_MAT27;
  try { const r = await fetch("materia-pdf/indice.json?v=" + Date.now()); PDF_MAT27 = r.ok ? await r.json() : {}; } catch (e) { PDF_MAT27 = {}; }
  return PDF_MAT27;
}
async function abrirParteMat27(id, L, volver) {
  const box = document.getElementById("mat27-box");
  box.innerHTML = `<p class="p27-mut">Abriendo…</p>`;
  const { data: p, error } = await sb.from("materia_partes").select("*").eq("id", id).maybeSingle();
  if (error || !p) { box.innerHTML = `<p class="p27-mal">No se pudo abrir la parte.</p>`; return; }
  const i = L.findIndex(x => x.id === id), ant = L[i - 1], sig = L[i + 1];
  const pf = (await pdfsMat27())[p.codigo];
  const pdfHtml = pf ? `<div class="mat27-pdf"><b>Material en PDF:</b> ${pf.t ? `<a class="btn small" target="_blank" href="materia-pdf/${pf.t}">📘 Teoría</a>` : ""} ${pf.e ? `<a class="btn small" target="_blank" href="materia-pdf/${pf.e}">✏️ Ejercicios</a>` : ""} ${pf.s ? `<a class="btn secondary small" target="_blank" href="materia-pdf/${pf.s}">🔑 Solucionario</a>` : ""}</div>` : "";
  box.innerHTML = `<div class="rep27-barra"><button type="button" class="btn secondary small" id="mat27-volver">&larr; Índice</button>
      <span><button type="button" class="btn small ${p.impartida_en ? "secondary" : ""}" id="mat27-ok">${p.impartida_en ? "✅ Impartida " + esc27(p.impartida_en) : "Marcar como impartida"}</button> <button type="button" class="btn secondary small" id="mat27-imp" title="Imprimir o guardar en PDF">🖨️</button></span></div>
    <article class="rep27-tema mat27-art"><p class="rep27-area">${esc27(p.subarea || "")} · Capítulo ${p.capitulo} · ${esc27(p.cap_titulo)}</p><h2>${esc27(p.codigo)} ${esc27(p.titulo)}</h2>${pdfHtml}${p.contenido}
      <div class="mat27-refs">${p.refs ? `<p><b>En los libros:</b> ${esc27(p.refs)}</p>` : ""}${p.programa ? `<p><b>Programa MEP:</b> ${esc27(p.programa)}</p>` : ""}</div></article>
    <div class="rep27-nav">${ant ? `<button type="button" class="btn secondary small" data-ir="${ant.id}">← ${esc27(ant.codigo)} ${esc27(ant.titulo)}</button>` : "<span></span>"}${sig ? `<button type="button" class="btn secondary small" data-ir="${sig.id}">${esc27(sig.codigo)} ${esc27(sig.titulo)} →</button>` : ""}</div>`;
  window.scrollTo(0, 0);
  document.getElementById("mat27-volver").onclick = volver;
  box.querySelectorAll("[data-ir]").forEach(b => b.onclick = () => abrirParteMat27(+b.dataset.ir, L, volver));
  document.getElementById("mat27-ok").onclick = async () => {
    const nueva = p.impartida_en ? null : new Date().toLocaleDateString("en-CA", { timeZone: "America/Costa_Rica" });
    const { error: e } = await sb.from("materia_partes").update({ impartida_en: nueva }).eq("id", p.id);
    if (e) return toast27(e.message, 1);
    const x = L.find(y => y.id === p.id); if (x) x.impartida_en = nueva;
    toast27(nueva ? "Parte marcada como impartida." : "Marca quitada.");
    abrirParteMat27(p.id, L, volver);
  };
  document.getElementById("mat27-imp").onclick = () => {
    const w = window.open("", "_blank"); if (!w) return toast27("El navegador bloqueó la ventana. Permita ventanas emergentes.", 1);
    w.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><title>${esc27(p.codigo + " " + p.titulo)}</title><style>body{font:15px/1.5 Arial,sans-serif;max-width:800px;margin:24px auto;padding:0 16px;color:#222}table{border-collapse:collapse;width:100%;margin:.5rem 0}th,td{border:1px solid #bbb;padding:5px 7px;text-align:left;vertical-align:top}th{background:#eef}h3{color:#3b3bb3;margin-top:1.2rem}details{margin:.4rem 0}</style></head><body><p style="color:#777">Capítulo ${p.capitulo} · ${esc27(p.cap_titulo)}</p><h1>${esc27(p.codigo + " " + p.titulo)}</h1>${p.contenido}<p style="color:#777;font-size:12px">${esc27(p.refs || "")} · ${esc27(p.programa || "")}</p><script>document.querySelectorAll("details").forEach(d=>d.open=true);setTimeout(()=>print(),300)<\/script></body></html>`);
    w.document.close();
  };
}

(function () {
  if (document.getElementById("mat27-css")) return;
  const s = document.createElement("style"); s.id = "mat27-css";
  s.textContent = `.mat27-filtro input{width:100%;max-width:520px;padding:.55rem .8rem;border:1px solid var(--border,#d7d7e6);border-radius:10px;font:inherit;margin:.2rem 0 .8rem}
  .mat27-subs{display:flex;flex-wrap:wrap;gap:.35rem;margin:.2rem 0 .6rem}
  .mat27-avance{margin:.2rem 0 .7rem;color:#555}
  .mat27-cap{background:#fff;color:#1f2330;border:1px solid var(--border,#e3e3ee);border-radius:12px;margin:.5rem 0;padding:.2rem .4rem}
  .mat27-cap>summary{display:flex;align-items:center;gap:.6rem;cursor:pointer;padding:.55rem .4rem;font-weight:600;color:#1f2330}
  .mat27-cap>summary small{margin-left:auto;color:#777;font-weight:400}
  .mat27-num{display:inline-grid;place-items:center;min-width:1.9rem;height:1.9rem;border-radius:50%;background:#eef0ff;color:#3b3bb3;font-weight:700}
  .mat27-partes{display:grid;gap:.3rem;padding:.2rem .4rem .6rem 2.9rem}
  .mat27-parte{text-align:left;background:#fafaff;color:#1f2330;border:1px solid #e6e6f2;border-radius:9px;padding:.45rem .65rem;cursor:pointer;font:inherit}
  .mat27-parte:hover{border-color:#5b5bf0}.mat27-parte.ok{background:#eefaf3;border-color:#b6e3c8}.mat27-parte small{color:#1e7a4f}
  .mat27-pdf{background:#eef4fb;border:1px solid #c9d8ea;border-radius:8px;padding:.6rem .8rem;margin:.6rem 0 1rem;color:#1f2330}.mat27-pdf a{margin:.15rem .2rem;text-decoration:none}
  .mat27-refs{margin-top:1rem;padding-top:.6rem;border-top:1px dashed #ccd;font-size:.88rem;color:#444}.mat27-refs p{margin:.2rem 0}
  .mat27-art .nota{background:#fff8e6;border-left:4px solid #e0a800;padding:.5rem .7rem;border-radius:6px}`;
  document.head.appendChild(s);
})();

// Plataforma 2027 · 📄 Retroalimentación en PDF de cada trabajo cotidiano (pedido del docente, 01-12-2026).
// Por indicador: la IA redacta para cada estudiante qué está fallando y cómo mejorar (según su nivel, los
// descriptores del instrumento, sus evidencias de juegos/simuladores y la observación del docente).
// El docente revisa y edita; descarga un PDF por estudiante o uno con todo el grupo (una página por estudiante).
// Se guarda en un registro interno de trabajos_cotidianos (habilitado:false, estrategia "retroalimentaciones"),
// igual que «notas por período»: no es un trabajo para estudiantes.
// Usa: esc27, modal27, toast27, nom27, r1, api27 (profe-2027.js) · datosEval27 (evaluacion-2027.js) ·
//      evidenciasMateria27, propuestaIndicador27 (evidencias-2027.js).

const RETRO_ESTR = "retroalimentaciones";
async function retroCargar27(mid) {
  const { data } = await sb.from("trabajos_cotidianos").select("id,contenido_actividad").eq("contenido_actividad->>estrategia", RETRO_ESTR).eq("contenido_actividad->>materia_id", String(mid)).order("id").limit(1);
  const r = (data || [])[0]; return r ? { id: r.id, C: r.contenido_actividad } : { id: null, C: { estrategia: RETRO_ESTR, materia_id: String(mid), datos: {} } };
}
async function retroGuardar27(reg, indId, por) {
  // Se vuelve a leer justo antes de guardar para no pisar lo que se guardó desde otra pantalla.
  const actual = await retroCargar27(reg.C.materia_id);
  const C = { ...actual.C, datos: { ...(actual.C.datos || {}), [indId]: { ...((actual.C.datos || {})[indId] || {}), ...por } }, actualizado: new Date().toISOString() };
  if (actual.id) { const { error } = await sb.from("trabajos_cotidianos").update({ contenido_actividad: C }).eq("id", actual.id); if (error) throw error; return { id: actual.id, C }; }
  const { data, error } = await sb.from("trabajos_cotidianos").insert({ titulo: "Retroalimentaciones (registro del profe, no borrar)", tipo_actividad: "rubrica_directa", habilitado: false, contenido_actividad: C }).select("id").maybeSingle();
  if (error) throw error; return { id: data.id, C };
}
let jsPDF27 = null;
function cargarJsPDF27() {
  if (window.jspdf && window.jspdf.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
  jsPDF27 = jsPDF27 || new Promise((res, rej) => { const s = document.createElement("script"); s.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
    s.onload = () => res(window.jspdf.jsPDF); s.onerror = () => { jsPDF27 = null; rej(new Error("No se pudo cargar el generador de PDF. Revise la conexión.")); }; document.head.appendChild(s); });
  return jsPDF27;
}
const NIVEL_TXT27 = { 0: "Sin evidencia", 1: "Inicial", 2: "Intermedio", 3: "Avanzado" };

async function retroalimentacion27(m, indId) {
  const [d, ev, reg] = await Promise.all([datosEval27(m.id), evidenciasMateria27(m.id), retroCargar27(m.id)]);
  const ind = d.I.find(i => i.id === indId); if (!ind) return toast27("No se encontró el indicador.", 1);
  const { data: fuentes } = await sb.from("indicador_fuentes").select("*").eq("indicador_id", indId);
  const { data: trs } = await sb.from("trabajos_cotidianos").select("id,titulo").eq("indicador_id", indId);
  const crit = (d.critDe[ind.id] || []).slice().sort((a, b) => a.puntaje - b.puntaje);
  const ra = d.RA.find(r => r.id === ind.resultado_id);
  const guardado = ((reg.C.datos || {})[indId]) || {};
  const nivel = e => { const v = (d.nota[e.id] || {})[ind.id]; return v == null ? null : Number(v); };
  const evidencia = e => {
    const partes = [];
    const p = propuestaIndicador27(ev, fuentes || [], e.id); if (p) partes.push(`${(fuentes || []).map(f => f.titulo).join(", ")}: ${p.pct} %`);
    (trs || []).forEach(t => { const R = ev.res.filter(r => r.trabajo_id === t.id && r.estudiante_id === e.id && r.porcentaje != null); if (R.length) partes.push(`${t.titulo}: ${r1(Math.max(...R.map(r => Number(r.porcentaje))))} %`); });
    return partes.join(" · ");
  };
  const R = {}; d.ests.forEach(e => { R[e.id] = { ...(guardado[e.id] || {}), nivel: nivel(e) }; });
  const md = modal27(`📄 Retroalimentación · ${esc27(ind.letra ? ind.letra + ". " : "")}${esc27(ind.descripcion).slice(0, 70)}`, `
    <p class="p27-mut">Marque a quién le hace retroalimentación (por defecto, a quien no está en Avanzado). Puede escribir su observación; la IA redacta qué está fallando y cómo mejorar. Revise, corrija y descargue el PDF.</p>
    <div class="rt27-barra"><button class="btn ev27-ia" id="rt-ia">✨ Redactar con IA (marcados)</button><button class="btn" id="rt-pdf">📄 PDF de los marcados</button>
      <button class="btn secondary" id="rt-todos">Marcar todos</button><span class="p27-mut" id="rt-st"></span></div>
    <div id="rt-lista"></div>`, 920);
  const $ = q => md.el.querySelector(q);
  const sel = new Set(d.ests.filter(e => R[e.id].nivel == null || R[e.id].nivel < 3).map(e => e.id));
  const lineas = v => Array.isArray(v) ? v.join("\n") : String(v || "");
  const pintar = () => {
    $("#rt-lista").innerHTML = d.ests.map(e => { const r = R[e.id], n = r.nivel, evd = evidencia(e);
      return `<div class="rt27-est ${sel.has(e.id) ? "" : "off"}" data-e="${esc27(e.id)}">
        <div class="rt27-cab"><label><input type="checkbox" data-sel ${sel.has(e.id) ? "checked" : ""}> <b>${esc27(nom27(e))}</b></label>
          <span class="rt27-niv rt27-n${n == null ? "x" : n}">${n == null ? "Sin calificar" : n + " · " + NIVEL_TXT27[n]}</span>${evd ? `<small class="p27-mut">🎮 ${esc27(evd)}</small>` : ""}
          <button type="button" class="btn small secondary" data-pdf1>📄 PDF</button></div>
        <div class="rt27-campos"><label>Observación del docente<textarea rows="2" data-f="observacion" placeholder="ej. confunde el debe y el haber en el pago de la planilla">${esc27(r.observacion || "")}</textarea></label>
          <label>Lo que está fallando (un punto por renglón)<textarea rows="3" data-f="fallas">${esc27(lineas(r.fallas))}</textarea></label>
          <label>Cómo mejorar (un paso por renglón)<textarea rows="3" data-f="mejorar">${esc27(lineas(r.mejorar))}</textarea></label>
          <label>Mensaje final<textarea rows="2" data-f="mensaje">${esc27(r.mensaje || "")}</textarea></label></div></div>`; }).join("") || `<div class="p27-vacio">No hay estudiantes en esta materia.</div>`;
    md.el.querySelectorAll(".rt27-est").forEach(box => {
      const id = box.dataset.e;
      box.querySelector("[data-sel]").onchange = x => { x.target.checked ? sel.add(id) : sel.delete(id); box.classList.toggle("off", !x.target.checked); };
      box.querySelectorAll("[data-f]").forEach(t => t.onchange = () => { R[id][t.dataset.f] = t.dataset.f === "fallas" || t.dataset.f === "mejorar" ? t.value.split("\n").map(s => s.trim()).filter(Boolean) : t.value; guardar([id]); });
      box.querySelector("[data-pdf1]").onclick = () => pdf([d.ests.find(e => e.id === id)]);
    });
  };
  const guardar = async ids => {
    const por = {}; ids.forEach(id => { const r = R[id]; por[id] = { observacion: r.observacion || "", fallas: r.fallas || [], mejorar: r.mejorar || [], mensaje: r.mensaje || "", nivel: r.nivel, fecha: new Date().toISOString() }; });
    try { await retroGuardar27(reg, indId, por); } catch (e) { toast27("No se pudo guardar: " + e.message, 1); }
  };
  $("#rt-todos").onclick = () => { d.ests.forEach(e => sel.add(e.id)); pintar(); };
  $("#rt-ia").onclick = async () => {
    const L = d.ests.filter(e => sel.has(e.id)); if (!L.length) return toast27("Marque al menos un estudiante.", 1);
    const b = $("#rt-ia"); b.disabled = true;
    try {
      for (let k = 0; k < L.length; k += 12) {
        $("#rt-st").textContent = `✨ Redactando ${Math.min(k + 12, L.length)} de ${L.length}…`;
        const parte = L.slice(k, k + 12);
        const r = await api27("profe-ia", { accion: "retroalimentacion", materia: m.nombre, seccion: m.seccion,
          indicador: { descripcion: ind.descripcion, ra: ra ? String(ra.resultado).replace(/<[^>]+>/g, " ") : "", niveles: crit },
          estudiantes: parte.map(e => ({ id: e.id, nombre: e.nombre, nivel: R[e.id].nivel, evidencia: evidencia(e), observacion: R[e.id].observacion || "" })) });
        r.retro.forEach(x => { Object.assign(R[x.id], { fallas: x.fallas, mejorar: x.mejorar, mensaje: x.mensaje }); });
        await guardar(r.retro.map(x => x.id));
      }
      $("#rt-st").textContent = "Listo. Revise y corrija lo que haga falta antes de descargar.";
      pintar();
    } catch (e) { $("#rt-st").textContent = "❌ " + e.message; }
    b.disabled = false;
  };
  $("#rt-pdf").onclick = () => { const L = d.ests.filter(e => sel.has(e.id)); if (!L.length) return toast27("Marque al menos un estudiante.", 1); pdf(L); };

  // ── PDF: una página por estudiante ──
  async function pdf(L) {
    const sinTexto = L.filter(e => !(R[e.id].fallas || []).length && !(R[e.id].mejorar || []).length);
    if (sinTexto.length && !confirm(`${sinTexto.length} estudiante(s) todavía no tienen retroalimentación redactada (${sinTexto.slice(0, 3).map(nom27).join(", ")}${sinTexto.length > 3 ? "…" : ""}). ¿Descargar igual?`)) return;
    let JsPDF; try { JsPDF = await cargarJsPDF27(); } catch (e) { return toast27(e.message, 1); }
    const doc = new JsPDF({ unit: "pt", format: "letter" }), W = 612, H = 792, M = 48, AN = W - 2 * M;
    const hoy = new Date().toLocaleDateString("es-CR", { day: "numeric", month: "long", year: "numeric" });
    // Las fuentes básicas del PDF solo traen el juego de caracteres occidental: se cambian los símbolos que no tiene.
    const WIN = "–—‘’‚“”„•…€™";
    const limpio = t => String(t || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/→/g, "->").replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/₡/g, "CRC ")
      .replace(/[^\u0000-\u00ff]/g, ch => WIN.includes(ch) ? ch : "").replace(/\s+/g, " ").trim();
    L.forEach((e, k) => {
      if (k) doc.addPage();
      const r = R[e.id]; let y = 0;
      const salto = need => { if (y + need > H - 70) { doc.addPage(); y = M; } };
      const texto = (t, x, w, size, estilo, color) => { doc.setFont("helvetica", estilo || "normal"); doc.setFontSize(size); doc.setTextColor(...(color || [30, 30, 40]));
        const ls = doc.splitTextToSize(limpio(t), w); ls.forEach(l => { salto(size * 1.35); doc.text(l, x, y); y += size * 1.35; }); };
      doc.setFillColor(14, 124, 102); doc.rect(0, 0, W, 78, "F"); doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold"); doc.setFontSize(15); doc.text("Retroalimentación de trabajo cotidiano", M, 34);
      doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.text(`CTP Mercedes Norte · Especialidad de Contabilidad · ${limpio(m.nombre)} · Sección ${m.seccion}`, M, 54);
      doc.text(hoy, W - M, 54, { align: "right" });
      y = 104;
      texto("Estudiante: " + nom27(e), M, AN, 12, "bold");
      if (ra) texto("Resultado de aprendizaje: " + limpio(ra.resultado), M, AN, 9.5, "normal", [80, 80, 95]);
      texto(`Indicador ${ind.letra || ""}: ${limpio(ind.descripcion)}`, M, AN, 10.5, "bold");
      y += 4;
      // Nivel obtenido y descriptores
      const n = r.nivel;
      salto(26); doc.setFillColor(n == null ? 230 : n >= 3 ? 220 : n === 2 ? 254 : 254, n == null ? 230 : n >= 3 ? 252 : n === 2 ? 249 : 226, n == null ? 235 : n >= 3 ? 231 : n === 2 ? 195 : 226);
      doc.roundedRect(M, y - 13, AN, 24, 6, 6, "F"); texto(`Nivel obtenido: ${n == null ? "sin calificar" : n + " · " + NIVEL_TXT27[n]}`, M + 10, AN - 20, 11, "bold"); y += 8;
      if (crit.length) {
        texto("Descriptores del instrumento", M, AN, 10, "bold", [14, 124, 102]);
        crit.forEach(c => { const actual = Number(c.puntaje) === n; texto(`${actual ? ">> " : "   "}${c.puntaje} · ${c.nivel || NIVEL_TXT27[c.puntaje]}: ${limpio(c.descripcion)}`, M + 6, AN - 6, 9.5, actual ? "bold" : "normal", actual ? [20, 20, 30] : [90, 90, 105]); y += 2; });
      }
      const evd = evidencia(e); if (evd) { y += 4; texto("Evidencias en la plataforma: " + evd, M, AN, 9.5, "italic", [80, 80, 95]); }
      if (r.observacion) { y += 4; texto("Observación del docente: " + r.observacion, M, AN, 10, "normal"); }
      const lista = (tit, L2, color) => { if (!(L2 || []).length) return; y += 10; texto(tit, M, AN, 12, "bold", color); (L2 || []).forEach(t => { texto("•  " + t, M + 8, AN - 8, 10.5); y += 2; }); };
      lista("Lo que está fallando", r.fallas, [180, 35, 24]);
      lista("Cómo mejorar", r.mejorar, [14, 124, 102]);
      if (r.mensaje) { y += 10; texto(r.mensaje, M, AN, 10.5, "italic", [60, 60, 80]); }
      // Firmas
      salto(70); y = Math.max(y + 40, H - 110);
      doc.setDrawColor(150); doc.setLineWidth(0.6);
      [["Docente: " + (session.nombre || ""), M], ["Estudiante", M + AN / 3 + 6], ["Persona encargada", M + 2 * AN / 3 + 12]].forEach(([t, x]) => { doc.line(x, y, x + AN / 3 - 18, y); doc.setFontSize(8.5); doc.setTextColor(90); doc.text(t, x, y + 12); });
      doc.setFontSize(8); doc.setTextColor(140); doc.text("Retroalimentación formativa · Decreto 45509-MEP", M, H - 30);
    });
    const nombre = L.length === 1 ? `Retroalimentacion_${(ind.letra || "TC")}_${nom27(L[0]).replace(/[^\wáéíóúñÁÉÍÓÚÑ]+/g, "_")}.pdf` : `Retroalimentacion_${(ind.letra || "TC")}_${m.seccion}.pdf`;
    doc.save(nombre);
    toast27("PDF descargado.");
  }
  pintar();
}

// Plataforma 2027 · 👀 Vista de estudiantes (ruta #/ver-como, solo docente).
// 1) Ver la plataforma como un estudiante (su cuenta, sus materias, notas y juegos) en solo lectura.
// 2) Probar actividades, exámenes y juegos como ese estudiante: nada se guarda (js/ver-como.js).
// 3) Las plataformas que usan los estudiantes, con su acceso directo.
// Usa: esc27, nom27, toast27, todas27 (profe-2027.js) · gruposMenuEstudiante, SESSION_KEY (app-parte1.js).

function entrarComo27(e) {
  const bak = sessionStorage.getItem(SESSION_KEY);
  let ses = null; try { ses = JSON.parse(bak || "null"); } catch (er) {}
  if (!ses || ses.role === "estudiante") return toast27("Entre primero con su cuenta de docente.", 1);
  const nombre = `${e.nombre || ""} ${e.apellido1 || ""}`.trim();
  sessionStorage.setItem("ctp_ver_como", JSON.stringify({ docente: bak, id: e.id, nombre, desde: Date.now() }));
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ role: "estudiante", id: e.id, nombre, seccion: e.seccion }));
  location.hash = "#/";
  location.reload();
}

async function renderVerComo27() {
  const app = document.getElementById("app");
  app.innerHTML = cab27("👀 Vista de estudiantes", "") + `<p class="p27-mut">Cargando estudiantes…</p></div>`; if (typeof bindTopbar === "function") bindTopbar();
  let ests = [];
  try { ests = await todas27(() => sb.from("estudiantes").select("id,nombre,apellido1,apellido2,seccion").order("seccion").order("apellido1")); }
  catch (er) { app.innerHTML = `<div class="p27"><p class="p27-mal">No se pudieron cargar los estudiantes: ${esc27(er.message || er)}</p></div>`; return; }
  const secs = [...new Set(ests.map(e => String(e.seccion || "").trim()).filter(Boolean))].sort();
  let sec = sessionStorage.getItem("vc27_sec") || secs[0] || "", q = "";
  // Plataformas tal como las ve el estudiante (con un estudiante de ejemplo para armar los enlaces).
  const ej = ests.find(e => String(e.seccion || "").trim() === sec) || ests[0] || { id: "", nombre: "", seccion: "" };
  const grupos = typeof gruposMenuEstudiante === "function" ? gruposMenuEstudiante(ej) : [];
  const RUTA_EST = { "link:#/mis-trabajos": "Mis trabajos", "materias-est": "Sus materias", infografias: "Sus infografías", "aula-informe": "Informe de Aula de Conta", "ac-material": "Material entregado" };
  const platHTML = grupos.map(g => `<div class="vc27-grupo"><div class="vc27-gcab" style="--c:${esc27(g.color)}"><span>${g.ic}</span><div><b>${esc27(g.t)}</b><small>${esc27(g.sub || "")}</small></div></div>
    <div class="vc27-items">${g.items.map(([dest, ic, txt]) => {
      if (String(dest).startsWith("link:") && !String(dest).startsWith("link:#")) { let url = dest.slice(5); if (/[?&](como_estudiante|est)=/.test(url)) url = url.split("?")[0]; /* sin datos del estudiante de ejemplo: se abre en modo docente */ return `<a class="vc27-it" href="${esc27(url)}" target="_blank" rel="noopener">${ic} ${esc27(txt)} <small>↗</small></a>`; }
      return `<span class="vc27-it vc27-solo" title="Se ve entrando como un estudiante">${ic} ${esc27(RUTA_EST[dest] || txt)} <small>👀</small></span>`;
    }).join("")}</div></div>`).join("");

  const pintar = () => {
    const L = ests.filter(e => (!sec || String(e.seccion || "").trim() === sec) && (!q || nom27(e).toLowerCase().includes(q) || String(e.id).includes(q)));
    app.innerHTML = `${cab27("👀 Vista de estudiantes", "Entre a la plataforma como cualquier estudiante para ver exactamente lo que él ve: sus materias, trabajos, notas, exámenes, juegos y simuladores.")}
      <div class="vc27-nota">🔒 <b>Solo lectura:</b> puede abrir todo y <b>probar</b> actividades, exámenes y juegos, pero <b>nada se guarda</b>: no cambia sus notas, entregas ni asistencia. Abajo verá una barra morada con «↩ Volver a mi cuenta».</div>
      <section class="vc27-sec"><h2>1 · Ver como un estudiante</h2>
        <div class="p27-barra"><div class="vc27-chips">${secs.map(s => `<button type="button" class="${s === sec ? "on" : ""}" data-sec="${esc27(s)}">${esc27(s)}</button>`).join("")}<button type="button" class="${!sec ? "on" : ""}" data-sec="">Todas</button></div>
          <input id="vc27-q" type="search" placeholder="🔎 Buscar por nombre o cédula" value="${esc27(q)}" style="flex:1;min-width:200px"></div>
        <div class="vc27-lista">${L.map(e => `<button type="button" class="vc27-est" data-id="${esc27(e.id)}"><span class="vc27-av">${esc27((e.nombre || "?")[0])}${esc27((e.apellido1 || "")[0] || "")}</span><span><b>${esc27(nom27(e))}</b><small>${esc27(e.seccion || "")} · ${esc27(e.id)}</small></span><span class="vc27-ir">👀 Entrar</span></button>`).join("") || `<p class="p27-mut">No hay estudiantes con ese filtro.</p>`}</div>
      </section>
      <section class="vc27-sec"><h2>2 · Plataformas de los estudiantes</h2><p class="p27-mut">Las mismas que ellos tienen en su menú. Las de ↗ se abren aquí mismo en otra pestaña; las de 👀 son de cada estudiante y se ven entrando como él.</p>${platHTML}</section></div>`;
    if (typeof bindTopbar === "function") bindTopbar();
    app.querySelectorAll("[data-sec]").forEach(b => b.onclick = () => { sec = b.dataset.sec; try { sessionStorage.setItem("vc27_sec", sec); } catch (er) {} pintar(); });
    const inp = app.querySelector("#vc27-q");
    inp.oninput = () => { q = inp.value.trim().toLowerCase(); const pos = inp.selectionStart; pintar(); const n = app.querySelector("#vc27-q"); n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) {} };
    app.querySelectorAll("[data-id]").forEach(b => b.onclick = () => { const e = ests.find(x => String(x.id) === b.dataset.id); if (e && confirm(`¿Entrar a la plataforma como ${nom27(e)}?\n\nEs solo lectura: puede ver y probar todo, pero nada se guarda.`)) entrarComo27(e); });
  };
  pintar();
}

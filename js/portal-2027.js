// Portal de familias 2027: avisos al celular (Web Push) y traducción de los avisos con IA.
// Se llama al final de vPortal() en padres.html. Usa el TOKEN del portal (variable global de esa página).
(function () {
  const e27 = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  async function post(fn, body) {
    const r = await fetch("/api/" + fn, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({ error: "Sin respuesta del servidor" }));
    if (!r.ok) throw new Error(j.error || "Error");
    return j;
  }
  const b64aU8 = s => { const p = "=".repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from([...b].map(c => c.charCodeAt(0))); };
  const soportado = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  const esIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  const instalada = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;

  async function estadoPush() {
    if (!soportado()) return "no";
    const reg = await navigator.serviceWorker.getRegistration("/");
    const sub = reg && await reg.pushManager.getSubscription();
    return sub ? "si" : Notification.permission === "denied" ? "bloqueado" : "noact";
  }
  async function activar(btn, caja) {
    btn.disabled = true; btn.textContent = "Activando…";
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") throw new Error("Para recibir avisos hay que permitir las notificaciones en este teléfono.");
      const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      const { clave } = await post("push", { accion: "clave_publica" });
      let sub = await reg.pushManager.getSubscription();
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64aU8(clave) });
      await post("push", { accion: "suscribir", token: TOKEN, sub: sub.toJSON(), dispositivo: navigator.userAgent.slice(0, 80) });
      pintar(caja);
    } catch (e) { btn.disabled = false; btn.textContent = "🔔 Activar avisos en este teléfono"; caja.querySelector(".p27m").textContent = e.message; }
  }
  async function desactivar(caja) {
    const reg = await navigator.serviceWorker.getRegistration("/"), sub = reg && await reg.pushManager.getSubscription();
    if (sub) { await post("push", { accion: "desuscribir", endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
    pintar(caja);
  }
  async function pintar(caja) {
    const st = await estadoPush().catch(() => "no");
    let h;
    if (st === "si") h = `<b>🔔 Avisos activados en este teléfono.</b> <button class="sec" id="p27-off" style="margin-left:8px">Desactivar</button>`;
    else if (st === "bloqueado") h = `<b>🔕 Las notificaciones están bloqueadas</b><br><small class="muted">Actívelas en la configuración del navegador para este sitio y vuelva a entrar.</small>`;
    else if (st === "no" && esIOS() && !instalada()) h = `<b>🔔 Avisos al celular (iPhone)</b><br><small class="muted">Toque el botón Compartir ⬆️ y luego «Agregar a inicio». Abra el portal desde ese ícono y aquí le aparecerá el botón para activar los avisos.</small>`;
    else if (st === "no") h = `<small class="muted">Este navegador no permite avisos. Pruebe con Chrome en Android o agregue el portal a la pantalla de inicio en iPhone.</small>`;
    else h = `<b>🔔 Reciba los avisos del profesor en este teléfono</b><br><small class="muted">Le llegan aunque no tenga el portal abierto.</small><br><button id="p27-on" style="margin-top:8px">🔔 Activar avisos en este teléfono</button>`;
    caja.innerHTML = h + `<div class="p27m muted" style="margin-top:6px;font-size:.85rem"></div>`;
    const on = caja.querySelector("#p27-on"); if (on) on.onclick = () => activar(on, caja);
    const off = caja.querySelector("#p27-off"); if (off) off.onclick = () => desactivar(caja);
  }

  const IDI = [["", "Español (original)"], ["en", "English"], ["fr", "Français"], ["pt", "Português"], ["zh", "中文"], ["it", "Italiano"], ["de", "Deutsch"]];
  function traductor(R) {
    const tab = document.querySelector('[data-tab="avisos"] .card'); if (!tab || !R.avisos || !R.avisos.length) return;
    tab.insertAdjacentHTML("afterbegin", `<p style="float:right;margin:0"><label style="font-size:.85rem">🌐 <select id="p27-idi">${IDI.map(([k, t]) => `<option value="${k}">${t}</option>`).join("")}</select></label></p>`);
    const avisos = [...tab.querySelectorAll(".aviso")], orig = avisos.map(a => a.innerHTML), cache = {};
    tab.querySelector("#p27-idi").onchange = async ev => {
      const k = ev.target.value;
      if (!k) { avisos.forEach((a, i) => a.innerHTML = orig[i]); return; }
      try {
        if (!cache[k]) {
          avisos.forEach(a => a.style.opacity = .5);
          const textos = R.avisos.flatMap(a => [a.titulo || "", a.texto || ""]);
          cache[k] = (await post("profe-ia", { accion: "traducir", idioma: k, textos })).textos;
        }
        avisos.forEach((a, i) => { const t = cache[k][i * 2], x = cache[k][i * 2 + 1]; a.style.opacity = 1;
          a.innerHTML = `<small class="muted">${e27(R.avisos[i].fecha)}</small><br><b>${e27(t)}</b>${x ? `<div style="white-space:pre-wrap">${e27(x)}</div>` : ""}<small class="muted">🌐 Traducción automática</small>`; });
      } catch (e) { avisos.forEach(a => a.style.opacity = 1); alert(e.message); ev.target.value = ""; }
    };
  }

  window.portal2027 = function (R, d) {
    try { traductor(R); } catch (e) {}
    if (d && d.via === "docente") return; // vista previa del profesor: no se suscribe
    const salir = document.getElementById("salir"); if (!salir || document.getElementById("p27-push")) return;
    const caja = document.createElement("div"); caja.className = "card"; caja.id = "p27-push";
    salir.closest("p").before(caja);
    pintar(caja);
  };
})();

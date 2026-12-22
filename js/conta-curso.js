/* Curso contable «El contador del barrio» · 6 módulos con archivo personalizado y revisión automática (escala MEP).
   Usa js/conta-mundo.js (el caso de cada estudiante) y js/excel-xlsx.js (escribir y leer .xlsx). */
(function (G) {
  "use strict";
  const S = G.XS, MU = G.CONTA_MUNDO, r2 = MU.r2;
  const NOMBRE = { S: "Servicios", C: "Comercial", R: "Soda" };
  const cache = {};
  const mundo = (est) => cache[est] || (cache[est] = MU.mundo(String(est)));
  const MES = MU.MESES;
  const TIPOS_HALLAZGO = ["Factura duplicada", "Gasto personal, no es de la empresa", "IVA mal calculado", "Factura de un mes anterior (requiere rectificativa)"];
  const col = (x) => "₡" + Number(x || 0).toLocaleString("es-CR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const codigo = (est, m) => { let h = 2166136261; for (const c of "ctp-conta|" + est + "|" + m) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36).toUpperCase().padStart(7, "0"); };
  const QCAT = "'Catálogo'";

  // ---------- piezas del archivo ----------
  function libro(est, n, titulo, pasos) {
    const W = mundo(est), L = new XLibro("Curso contable CTP · " + est);
    const ins = L.hoja("Instrucciones");
    ins.set("A1", `Módulo ${n} · ${titulo}`, S.titulo);
    ins.set("A3", `Estudiante: ${est}. Sos el contador externo de: ${W.E.S.nombre} (servicios), ${W.E.C.nombre} (comercial) y ${W.E.R.nombre} (régimen simplificado).`);
    ins.set("A5", "Lo que tenés que hacer:", S.negrita);
    pasos.forEach((p, i) => ins.set("A" + (6 + i), p));
    const f = 7 + pasos.length;
    ins.set("A" + f, "Los comprobantes están en la bandeja del curso, en Aula Fácil. En la columna «Documento» escribí la referencia del comprobante tal como aparece en la bandeja (por ejemplo S-E03).", S.nota);
    ins.set("A" + (f + 1), "Leyenda: celdas AMARILLAS = las llenás vos. Celdas GRISES = datos, no las cambies. No cambies los nombres de las hojas.", S.nota);
    ins.ancho("A", 140);
    const c = L.hoja("Catálogo");
    c.set("A1", "Catálogo de cuentas (común a las tres empresas)", S.titulo); c.fila(4, "A", ["Código", "Cuenta", "Naturaleza"], S.cabecera);
    MU.CATALOGO.forEach(([cod, nom, , sal], i) => c.set("A" + (5 + i), cod, S.dato).set("B" + (5 + i), nom, S.dato).set("C" + (5 + i), sal === "D" ? "Deudora" : "Acreedora", S.dato));
    c.ancho("A", 10).ancho("B", 44).ancho("C", 12);
    L.nombre("Codigos", `${QCAT}!$A$5:$A$${4 + MU.CATALOGO.length}`);
    return { W, L };
  }
  function hojaDiario(L, nombre, titulo, filas) {
    const h = L.hoja(nombre); filas = filas || 120;
    h.set("A1", titulo, S.titulo);
    h.set("D2", "Totales", S.negrita).f("E2", `SUM(E5:E${4 + filas})`, S.datoMon).f("F2", `SUM(F5:F${4 + filas})`, S.datoMon);
    h.fila(4, "A", ["Fecha", "Documento", "Código", "Cuenta (se llena sola)", "Debe", "Haber"], S.cabecera);
    for (let r = 5; r < 5 + filas; r++) { h.set("A" + r, null, S.entradaTxt).set("B" + r, null, S.entradaTxt).set("C" + r, null, S.entradaTxt).f("D" + r, `IFERROR(VLOOKUP(C${r},${QCAT}!$A$5:$B$${4 + MU.CATALOGO.length},2,FALSE),"")`, S.dato).set("E" + r, null, S.entradaMon).set("F" + r, null, S.entradaMon); }
    h.lista(`C5:C${4 + filas}`, "Codigos");
    h.ancho("A", 12).ancho("B", 13).ancho("C", 10).ancho("D", 40).ancho("E", 16).ancho("F", 16); h.congelar = 5;
    return h;
  }
  function hojaBalanza(L, nombre, titulo) {
    const h = L.hoja(nombre); h.set("A1", titulo, S.titulo);
    h.fila(4, "A", ["Código", "Cuenta", "Saldo deudor", "Saldo acreedor"], S.cabecera);
    MU.CATALOGO.forEach(([cod, nom], i) => h.set("A" + (5 + i), cod, S.dato).set("B" + (5 + i), nom, S.dato).set("C" + (5 + i), null, S.entradaMon).set("D" + (5 + i), null, S.entradaMon));
    const t = 5 + MU.CATALOGO.length;
    h.set("B" + t, "Totales", S.negrita).f("C" + t, `SUM(C5:C${t - 1})`, S.datoMon).f("D" + t, `SUM(D5:D${t - 1})`, S.datoMon);
    h.ancho("A", 10).ancho("B", 44).ancho("C", 18).ancho("D", 18); h.congelar = 5;
    return h;
  }
  const F150 = [["Ventas de bienes y servicios gravadas al 13 % (base, menos notas de crédito)", "ventas"], ["IVA débito fiscal", "debito"], ["Compras y gastos gravados al 13 % con derecho a crédito (base)", "compras"], ["IVA crédito fiscal", "credito"], ["Impuesto por pagar (negativo si es saldo a favor)", "porPagar"]];
  function hojaF150(L, nombre, titulo) {
    const h = L.hoja(nombre); h.set("A1", titulo, S.titulo).set("A2", "Resumen del formulario 150 de TRIBU-CR, simplificado para el curso.", S.nota);
    F150.forEach(([t], i) => h.set("A" + (5 + i), i + 1, S.dato).set("B" + (5 + i), t, S.dato).set("C" + (5 + i), null, S.entradaMon));
    h.ancho("A", 6).ancho("B", 70).ancho("C", 18);
  }
  function hojaHallazgos(L, titulo) {
    const h = L.hoja("Hallazgos"); h.set("A1", titulo, S.titulo).set("A2", "Hacienda cruza los comprobantes. Anotá cada comprobante que NO se debe registrar o que necesita corrección, y qué hiciste.", S.nota);
    h.fila(4, "A", ["Documento", "Tipo de inconsistencia", "Qué hiciste"], S.cabecera);
    for (let r = 5; r < 13; r++) h.set("A" + r, null, S.entradaTxt).set("B" + r, null, S.entradaTxt).set("C" + r, null, S.entradaTxt);
    h.lista("B5:B12", TIPOS_HALLAZGO); h.ancho("A", 14).ancho("B", 52).ancho("C", 60);
  }

  // ---------- lectura y revisión ----------
  const num = (v) => (typeof v === "number" ? v : v === null || v === undefined || v === "" ? null : Number(String(v).replace(/[₡\s,]/g, "")));
  const normRef = (x) => String(x || "").toUpperCase().replace(/\s+/g, "").replace(/–|—/g, "-");
  function leerDiario(lect, hoja) {
    const h = lect.hojas[hoja], mapa = {};
    if (!h) return null;
    const filas = new Set(Object.keys(h.celdas).map((k) => +k.replace(/^[A-Z]+/, "")));
    for (const r of filas) {
      if (r < 5) continue;
      const doc = normRef((h.celdas["B" + r] || {}).v), cod = String((h.celdas["C" + r] || {}).v || "").trim();
      const d = num((h.celdas["E" + r] || {}).v) || 0, c = num((h.celdas["F" + r] || {}).v) || 0;
      if (!doc || (!d && !c)) continue;
      mapa[doc] = mapa[doc] || {}; mapa[doc][cod] = r2((mapa[doc][cod] || 0) + d - c);
    }
    return mapa;
  }
  function compararAsientos(mapa, esperados, notas, etiqueta) {
    let ok = 0; const malos = [];
    for (const { ref, asiento } of esperados) {
      const esp = {}; asiento.forEach(([c, d, h]) => (esp[c] = r2((esp[c] || 0) + d - h)));
      const est = (mapa && mapa[normRef(ref)]) || null;
      if (!est) { malos.push(`${ref}: no está registrado`); continue; }
      const cuentas = new Set([...Object.keys(esp), ...Object.keys(est)].filter((c) => Math.abs((esp[c] || 0)) > 0.5 || Math.abs(est[c] || 0) > 0.5));
      const dif = [...cuentas].filter((c) => Math.abs((esp[c] || 0) - (est[c] || 0)) > 1);
      if (!dif.length) ok++;
      else malos.push(`${ref}: revisá ${dif.slice(0, 3).map((c) => c + " " + (MU.CUENTA[c] ? MU.CUENTA[c].nombre : "(código no existe)")).join(", ")}`);
    }
    if (malos.length) notas.push(`${etiqueta}: ${malos.slice(0, 6).join(" · ")}${malos.length > 6 ? ` · …y ${malos.length - 6} más` : ""}.`);
    return { ok, total: esperados.length };
  }
  function celdas(lect, hoja, lista, notas, etiqueta) {
    let ok = 0; const malos = [];
    for (const it of lista) {
      const c = lect.celda(hoja, it.ref); let v = num(c.v);
      if (v === null) v = it.esperado === 0 ? 0 : null;
      if (v !== null && it.abs) v = Math.abs(v);
      const esperado = it.abs ? Math.abs(it.esperado) : it.esperado;
      if (v !== null && !isNaN(v) && Math.abs(v - esperado) <= (it.tol ?? 1)) ok++;
      else malos.push(`${it.nombre || it.ref}: ${v === null ? "vacía" : it.pct ? v : col(v)} (debería dar ${it.pct ? esperado : col(esperado)})`);
    }
    if (malos.length) notas.push(`${etiqueta}: ${malos.slice(0, 5).join(" · ")}${malos.length > 5 ? ` · …y ${malos.length - 5} más` : ""}.`);
    return { ok, total: lista.length };
  }
  function balanza(lect, hoja, saldos, notas, etiqueta) {
    const h = lect.hojas[hoja]; if (!h) { notas.push(`Falta la hoja «${hoja}».`); return { ok: 0, total: 1 }; }
    const filas = {}; for (const [k, c] of Object.entries(h.celdas)) if (/^A\d+$/.test(k) && /^\d-\d-\d\d$/.test(String(c.v || ""))) filas[c.v] = +k.slice(1);
    const lista = [];
    for (const [cod] of MU.CATALOGO) {
      const v = saldos[cod] || 0, r = filas[cod]; if (!r) continue;
      const dEst = num((h.celdas["C" + r] || {}).v) || 0, cEst = num((h.celdas["D" + r] || {}).v) || 0;
      if (Math.abs(v) < 0.005 && !dEst && !cEst) continue;
      lista.push({ ref: "C" + r, esperado: v > 0 ? v : 0, nombre: cod + " deudor" }, { ref: "D" + r, esperado: v < 0 ? -v : 0, nombre: cod + " acreedor" });
    }
    return celdas(lect, hoja, lista, notas, etiqueta);
  }
  function hallazgos(lect, esperados, registrados, notas) {
    const h = lect.hojas["Hallazgos"], filas = [];
    if (h) for (let r = 5; r < 40; r++) { const d = normRef((h.celdas["A" + r] || {}).v), t = String((h.celdas["B" + r] || {}).v || "").trim(); if (d) filas.push({ d, t }); }
    let ok = 0;
    for (const e of esperados) { if (filas.some((f) => e.refs.map(normRef).includes(f.d) && f.t.toLowerCase() === e.tipo.toLowerCase())) ok++; else notas.push(`Hallazgos: falta identificar ${e.refs.join(" / ")} (${e.tipo.toLowerCase()}).`); }
    const validos = new Set(esperados.flatMap((e) => e.refs.map(normRef)));
    const extra = filas.filter((f) => !validos.has(f.d)).length;
    if (extra) notas.push(`Hallazgos: marcaste ${extra} comprobante(s) que están bien.`);
    let mal = 0; for (const r of registrados) if (r.mapa && r.refs.some((x) => r.mapa[normRef(x)])) { mal++; notas.push(`${r.refs[0]} no se debe registrar en el diario, y lo registraste.`); }
    return { ok: Math.max(0, ok - mal), total: esperados.length + extra };
  }
  const nivelDe = (ok, total) => (total === 0 ? 0 : ok >= total ? 3 : ok / total >= 0.6 ? 2 : ok > 0 ? 1 : 0);
  const DESC = ["Menos del 60 % de lo pedido es correcto.", "Entre el 60 % y el 99 % de lo pedido es correcto.", "Todo lo pedido es correcto."];
  const ind = (cod, texto, r, evid) => ({ cod, texto, nivel: nivelDe(r.ok, r.total), evidencia: evid || `${Math.round(r.ok * 10) / 10} de ${r.total} correctos`, desc: DESC });
  const suma = (...rs) => rs.reduce((a, r) => ({ ok: a.ok + r.ok, total: a.total + r.total }), { ok: 0, total: 0 });
  function cerrar(n, est, lect, inds, notas) {
    const alertas = [], ctrl = lect.hojas["_ctrl"], cod = ctrl && ctrl.celdas["A1"] && ctrl.celdas["A1"].v, dueno = ctrl && ctrl.celdas["A2"] && ctrl.celdas["A2"].v;
    if (cod !== codigo(est, n)) alertas.push(ctrl ? `Este archivo se generó para otro estudiante (${dueno}). Descargá y resolvé tu propio archivo.` : "El archivo no es el que generó la plataforma para este módulo.");
    const puntos = inds.reduce((s, i) => s + i.nivel, 0), total = inds.length * 3;
    return { mision: n, indicadores: inds, notas, alertas, puntos, total, nota: Math.round((puntos * 100) / total * 100) / 100, fecha: new Date().toISOString() };
  }
  const fin = (L, est, n) => { const c = L.hoja("_ctrl", true); c.set("A1", codigo(est, n)); c.set("A2", String(est)); c.set("A3", n); L.activa = 0; return L; };

  // ---------- qué se espera de cada mes ----------
  const docsMes = (W, e, m) => W.docs.filter((d) => d.empresa === e && d.mes === m && d.registrar);
  const halMes = (W, m) => { const out = []; const vistos = {};
    for (const d of W.docs.filter((x) => x.mes === m && x.hallazgo)) {
      if (d.hallazgo.tipo === "Factura duplicada") { const par = W.docs.filter((x) => x.empresa === d.empresa && x.consecutivo === d.consecutivo).map((x) => x.ref); if (!vistos[d.consecutivo]) { vistos[d.consecutivo] = 1; out.push({ refs: par, tipo: d.hallazgo.tipo }); } }
      else out.push({ refs: [d.ref], tipo: d.hallazgo.tipo });
    } return out; };
  const noRegistrar = (W, m) => W.docs.filter((x) => x.mes === m && !x.registrar).map((x) => ({ empresa: x.empresa, refs: [x.ref] }));

  // ---------- módulos ----------
  const M = [];
  const diarios = (L, mesTxt) => ["S", "C", "R"].forEach((e) => hojaDiario(L, "Diario " + NOMBRE[e], `Libro diario de ${NOMBRE[e].toLowerCase()} · ${mesTxt}`));
  const indDiario = (lect, W, m, notas, e, cod, texto) => { const r = compararAsientos(leerDiario(lect, "Diario " + NOMBRE[e]), docsMes(W, e, m).map((d) => ({ ref: d.ref, asiento: d.asiento })), notas, "Diario " + NOMBRE[e]); return ind(cod, texto, r); };

  M.push({
    n: 1, titulo: "Enero: de los comprobantes a los asientos", horas: 5, meses: [0], ajustes: [],
    objetivo: "Registrar en el libro diario el asiento de apertura y todos los comprobantes de enero de las tres empresas, y detectar el comprobante que no se debe registrar.",
    lecciones: [
      ["Cómo leer un comprobante", "Mirá quién emite y quién recibe: si tu empresa <b>emite</b>, es una venta o un ingreso; si <b>recibe</b>, es una compra o un gasto. La condición (contado o crédito) dice si va contra Bancos/Caja o contra Cuentas por cobrar/pagar."],
      ["El IVA en el régimen general", "Servicios y Comercial cobran 13 % de IVA en sus ventas (<b>IVA débito fiscal</b>, pasivo) y recuperan el IVA de sus compras y gastos (<b>IVA crédito fiscal</b>, activo)."],
      ["El IVA en el régimen simplificado", "La soda no cobra IVA en sus ventas y el IVA de sus compras no es crédito: forma parte del costo. Por eso registra el <b>total</b> de la factura como compra o gasto."],
      ["Inventario perpetuo", "En cada venta de la comercial hay dos partes: la venta (precio sin IVA + IVA) y la salida de bodega: <code>Costo de ventas</code> contra <code>Inventario de mercadería</code>, al costo del producto."],
      ["Partida doble", "Cada documento debe quedar cuadrado: total del Debe = total del Haber. Usá los códigos del catálogo y escribí la referencia del documento en cada línea."],
      ["El cruce de Hacienda", "Antes de registrar, revisá la bandeja: si un comprobante está repetido o no le pertenece a la empresa, no se registra. Anotalo en la hoja «Hallazgos»."],
    ],
    generar(est) {
      const { W, L } = libro(est, 1, this.titulo, ["1. Registrá en cada diario el asiento de apertura con el balance al 1 de enero (documento S-E01, C-E01 y R-E01).", "2. Registrá todos los comprobantes de enero de cada empresa: ventas, compras, gastos, planilla, cobros y pagos.", "3. La comercial lleva inventario perpetuo: en cada venta registrá también el costo de ventas. El costo de cada venta está en la bandeja.", "4. Si encontrás un comprobante que no se debe registrar, no lo pases al diario y anotalo en «Hallazgos»."]);
      diarios(L, "enero 2027"); hojaHallazgos(L, "Hallazgos de enero");
      return { libro: fin(L, est, 1) };
    },
    revisar(lect, est) {
      const W = mundo(est), notas = [], inds = [];
      inds.push(indDiario(lect, W, 0, notas, "S", "I1", "Registra los comprobantes de enero de la empresa de servicios con cuentas del catálogo y partida doble."));
      inds.push(indDiario(lect, W, 0, notas, "C", "I2", "Registra los comprobantes de enero de la empresa comercial, con el costo de ventas del inventario perpetuo."));
      inds.push(indDiario(lect, W, 0, notas, "R", "I3", "Registra los comprobantes de enero de la soda tratando el IVA de las compras como costo (régimen simplificado)."));
      const reg = noRegistrar(W, 0).map((x) => ({ refs: x.refs, mapa: leerDiario(lect, "Diario " + NOMBRE[x.empresa]) }));
      inds.push(ind("I4", "Identifica los comprobantes que no deben registrarse y explica la inconsistencia.", hallazgos(lect, halMes(W, 0), reg, notas)));
      return cerrar(1, est, lect, inds, notas);
    },
  });

  M.push({
    n: 2, titulo: "Enero: ajustes, balanza y formulario 150", horas: 4, meses: [0], ajustes: [0],
    objetivo: "Registrar los ajustes de fin de mes, elaborar la balanza de comprobación ajustada de las tres empresas y declarar el IVA de enero.",
    lecciones: [
      ["Ajustes de fin de mes", "Antes de cerrar el mes se reconocen los gastos que no vienen en una factura: la depreciación del equipo, las licencias consumidas y los suministros usados. Las «Notas del contador» de la bandeja te dan los datos."],
      ["Depreciación en línea recta", "Costo del equipo ÷ vida útil en meses = gasto por depreciación de un mes: <code>Gasto por depreciación</code> contra <code>Depreciación acumulada</code>."],
      ["Mayorizar", "Pasá cada asiento a su cuenta (en T o en columnas) y sacá el saldo. La balanza de comprobación lista todos los saldos: el total de saldos deudores debe ser igual al de saldos acreedores."],
      ["Formulario 150", "Ventas gravadas y su IVA débito, menos las compras y gastos gravados con su IVA crédito. La diferencia es el impuesto por pagar, que se paga en TRIBU-CR a más tardar el día 15 del mes siguiente."],
      ["Liquidar el IVA", "El último ajuste del mes cierra las dos cuentas del IVA: <code>IVA débito fiscal</code> al Debe, <code>IVA crédito fiscal</code> al Haber y la diferencia a <code>IVA por pagar</code>."],
    ],
    generar(est) {
      const { W, L } = libro(est, 2, this.titulo, ["1. Registrá los ajustes de enero de cada empresa según las «Notas del contador» de la bandeja (referencias S-E-AJ1, C-E-AJ1, R-E-AJ1…).", "2. Mayorizá (en papel o en otra hoja) y completá la balanza de comprobación AJUSTADA al 31 de enero de cada empresa.", "3. Completá el formulario 150 de enero de Servicios y de Comercial. La soda no declara mensual: está en el régimen simplificado.", "Nota: la liquidación del IVA es el último ajuste de Servicios y de Comercial."]);
      ["S", "C", "R"].forEach((e) => hojaDiario(L, "Ajustes " + NOMBRE[e], `Asientos de ajuste de ${NOMBRE[e].toLowerCase()} · enero 2027`, 20));
      ["S", "C", "R"].forEach((e) => hojaBalanza(L, "Balanza " + NOMBRE[e], `Balanza de comprobación ajustada de ${W.E[e].nombre} al 31 de enero de 2027`));
      hojaF150(L, "F150 Servicios", "Formulario 150 · enero · " + W.E.S.nombre); hojaF150(L, "F150 Comercial", "Formulario 150 · enero · " + W.E.C.nombre);
      return { libro: fin(L, est, 2) };
    },
    revisar(lect, est) {
      const W = mundo(est), notas = [], inds = [];
      inds.push(ind("I1", "Registra los asientos de ajuste del mes según la información del contador.", suma(...["S", "C", "R"].map((e) => compararAsientos(leerDiario(lect, "Ajustes " + NOMBRE[e]), W.ajustes[e][0], notas, "Ajustes " + NOMBRE[e])))));
      inds.push(ind("I2", "Elabora la balanza de comprobación ajustada de cada empresa con saldos que coinciden con el mayor.", suma(...["S", "C", "R"].map((e) => balanza(lect, "Balanza " + NOMBRE[e], W.balAjustada[e + 0], notas, "Balanza " + NOMBRE[e])))));
      inds.push(ind("I3", "Completa el formulario 150 de enero de las empresas del régimen general con los datos de sus comprobantes.", suma(...["S", "C"].map((e) => celdas(lect, "F150 " + NOMBRE[e], F150.map(([t, k], i) => ({ ref: "C" + (5 + i), esperado: W.iva[e][0][k], nombre: "casilla " + (i + 1) })), notas, "F150 " + NOMBRE[e])))));
      return cerrar(2, est, lect, inds, notas);
    },
  });

  function moduloMes(n, m, titulo, extra) {
    return {
      n, titulo, horas: 5, meses: [m], ajustes: [m],
      objetivo: `Llevar completo el mes de ${MES[m].toLowerCase()} de las tres empresas: comprobantes, ajustes, balanza, formulario 150 y el cruce de Hacienda${m === 1 ? ", con la declaración rectificativa de enero" : ""}.`,
      lecciones: extra.lecciones,
      generar(est) {
        const pasos = [`1. Registrá en cada diario todos los comprobantes de ${MES[m].toLowerCase()} (incluye cobros, pagos, planilla, pago de cargas sociales y pago del IVA del mes anterior).`, `2. Registrá los ajustes de ${MES[m].toLowerCase()} en las hojas de ajustes (referencias como S-${MU.LETRA[m]}-AJ1).`, `3. Completá la balanza de comprobación ajustada al cierre de ${MES[m].toLowerCase()} de cada empresa (saldos acumulados desde enero).`, `4. Completá el formulario 150 de ${MES[m].toLowerCase()} de Servicios y de Comercial.`, "5. Anotá en «Hallazgos» los comprobantes con problemas y no registres los que no corresponden."];
        if (m === 1) pasos.push("6. Llegó una factura de enero: completá la hoja «F150 Rectificativa enero» de Comercial y registrá el ajuste interno de la rectificativa.");
        if (m === 2) pasos.push("6. La soda registra al 31 de marzo los impuestos del régimen simplificado del trimestre (ajuste R-M-AJ2).");
        const { W, L } = libro(est, n, titulo, pasos);
        diarios(L, MES[m].toLowerCase() + " 2027");
        ["S", "C", "R"].forEach((e) => hojaDiario(L, "Ajustes " + NOMBRE[e], `Asientos de ajuste de ${NOMBRE[e].toLowerCase()} · ${MES[m].toLowerCase()} 2027`, 20));
        ["S", "C", "R"].forEach((e) => hojaBalanza(L, "Balanza " + NOMBRE[e], `Balanza de comprobación ajustada de ${W.E[e].nombre} al cierre de ${MES[m].toLowerCase()} de 2027`));
        hojaF150(L, "F150 Servicios", `Formulario 150 · ${MES[m].toLowerCase()} · ${W.E.S.nombre}`); hojaF150(L, "F150 Comercial", `Formulario 150 · ${MES[m].toLowerCase()} · ${W.E.C.nombre}`);
        if (m === 1) hojaF150(L, "F150 Rectificativa enero", "Formulario 150 RECTIFICATIVO · enero · " + W.E.C.nombre);
        hojaHallazgos(L, `Hallazgos de ${MES[m].toLowerCase()}`);
        return { libro: fin(L, est, n) };
      },
      revisar(lect, est) {
        const W = mundo(est), notas = [], inds = [];
        const a = suma(...["S", "C", "R"].map((e) => compararAsientos(leerDiario(lect, "Diario " + NOMBRE[e]), docsMes(W, e, m).map((d) => ({ ref: d.ref, asiento: d.asiento })), notas, "Diario " + NOMBRE[e])));
        inds.push(ind("I1", `Registra los comprobantes de ${MES[m].toLowerCase()} de las tres empresas según su régimen tributario.`, a));
        inds.push(ind("I2", "Registra los asientos de ajuste del mes según la información del contador.", suma(...["S", "C", "R"].map((e) => compararAsientos(leerDiario(lect, "Ajustes " + NOMBRE[e]), W.ajustes[e][m], notas, "Ajustes " + NOMBRE[e])))));
        inds.push(ind("I3", "Elabora la balanza de comprobación ajustada acumulada de cada empresa.", suma(...["S", "C", "R"].map((e) => balanza(lect, "Balanza " + NOMBRE[e], W.balAjustada[e + m], notas, "Balanza " + NOMBRE[e])))));
        const f = [...["S", "C"].map((e) => celdas(lect, "F150 " + NOMBRE[e], F150.map(([t, k], i) => ({ ref: "C" + (5 + i), esperado: W.iva[e][m][k], nombre: "casilla " + (i + 1) })), notas, "F150 " + NOMBRE[e]))];
        if (m === 1) f.push(celdas(lect, "F150 Rectificativa enero", F150.map(([t, k], i) => ({ ref: "C" + (5 + i), esperado: W.rect.rectificada[k], nombre: "casilla " + (i + 1) })), notas, "Rectificativa"));
        inds.push(ind("I4", m === 1 ? "Completa el formulario 150 del mes y la declaración rectificativa de enero con los comprobantes correctos." : "Completa el formulario 150 del mes con los comprobantes correctos.", suma(...f)));
        const reg = noRegistrar(W, m).map((x) => ({ refs: x.refs, mapa: leerDiario(lect, "Diario " + NOMBRE[x.empresa]) }));
        inds.push(ind("I5", "Identifica las inconsistencias del cruce de Hacienda y aplica la corrección que corresponde.", hallazgos(lect, halMes(W, m), reg, notas)));
        return cerrar(n, est, lect, inds, notas);
      },
    };
  }
  M.push(moduloMes(3, 1, "Febrero: el mes completo y la rectificativa", { lecciones: [
    ["Cobros y pagos", "Lo que quedó a crédito en enero se cobra o se paga en febrero: <code>Bancos</code> contra <code>Cuentas por cobrar</code>, o <code>Cuentas por pagar</code> contra <code>Bancos</code>."],
    ["Notas de crédito", "Una devolución se registra con una nota de crédito: <code>Devoluciones sobre ventas</code> y el IVA se rebajan; además la mercadería regresa al inventario (sale del costo de ventas)."],
    ["Gastos que no son de la empresa", "Una compra personal del gerente no es gasto del negocio ni da crédito de IVA, aunque la factura diga el nombre de la empresa."],
    ["Declaración rectificativa", "Si llega tarde una factura de un mes ya declarado, se corrige esa declaración con una rectificativa. Si se presenta antes de pagar, se paga el monto corregido."],
    ["Pago del IVA y de la CCSS", "En febrero se pagan el IVA de enero y las cuotas de la CCSS de enero: se cancelan los pasivos que quedaron al cierre de enero."],
  ] }));
  M.push(moduloMes(4, 2, "Marzo: el mes completo y el régimen simplificado", { lecciones: [
    ["Factura con error y su corrección", "Si una factura salió con el IVA mal calculado, el emisor la anula con una nota de crédito y emite una nueva. Se registran las tres: la original, la nota de crédito y la nueva."],
    ["Régimen de Tributación Simplificada", "La soda paga renta e IVA cada trimestre: total de compras del trimestre (con IVA incluido) × factor de su actividad. Para venta de comidas, el caso usa 3 % de renta y 4 % de IVA. Se declara del 1 al 15 de abril."],
    ["Ventas a crédito al cierre", "Lo que quede a crédito el 31 de marzo sigue en las cuentas por cobrar y por pagar del estado de situación."],
  ] }));

  // estados financieros
  function hojaER(L, W, e) {
    const E = W.estados[e], h = L.hoja("Resultados " + NOMBRE[e]); h.set("A1", `Estado de resultados de ${W.E[e].nombre} del 1 de enero al 31 de marzo de 2027`, S.titulo);
    let r = 4; const filas = [];
    const fila = (t, k, esp, opc) => { h.set("A" + r, t, opc && opc.neg ? S.negrita : S.dato).set("B" + r, null, S.entradaMon); filas.push(Object.assign({ ref: "B" + r, esperado: esp, nombre: t }, opc || {})); r++; };
    E.ingresos.forEach(([c, n, x]) => fila(n, c, x, { abs: x < 0 }));
    fila("Ingresos netos", "", E.ingNetos, { neg: 1 });
    if (E.costo) { fila(e === "R" ? "Costo de alimentos e insumos" : "Costo de ventas", "", E.costo); fila("Utilidad bruta", "", E.utilBruta, { neg: 1 }); }
    E.gOper.forEach(([c, n, x]) => fila(n, c, x));
    fila("Total de gastos de operación", "", E.totG, { neg: 1 }); fila("Utilidad del período", "", E.utilidad, { neg: 1 });
    h.ancho("A", 46).ancho("B", 20); return filas;
  }
  function hojaESF(L, W, e) {
    const E = W.estados[e], h = L.hoja("Situación " + NOMBRE[e]); h.set("A1", `Estado de situación financiera de ${W.E[e].nombre} al 31 de marzo de 2027`, S.titulo);
    let r = 4; const filas = [];
    const fila = (t, esp, opc) => { h.set("A" + r, t, opc && opc.neg ? S.negrita : S.dato).set("B" + r, null, S.entradaMon); filas.push(Object.assign({ ref: "B" + r, esperado: esp, nombre: t }, opc || {})); r++; };
    const tit = (t) => { h.set("A" + r, t, S.cabecera); r++; };
    tit("ACTIVO"); E.activos.filter(([c]) => c.startsWith("1-1")).forEach(([c, n, x]) => fila(n, x)); fila("Total de activo corriente", E.actC, { neg: 1 });
    E.activos.filter(([c]) => c.startsWith("1-2")).forEach(([c, n, x]) => fila(n, x, { abs: x < 0 })); fila("Total de activo no corriente", E.actNC, { neg: 1 }); fila("TOTAL DE ACTIVO", E.totA, { neg: 1 });
    tit("PASIVO"); E.pasivos.forEach(([c, n, x]) => fila(n, x)); fila("Total de pasivo", E.totP, { neg: 1 });
    tit("PATRIMONIO"); fila("Capital social", E.cap); if (E.ua) fila("Utilidades acumuladas", E.ua); fila("Utilidad del período", E.utilidad); fila("Total de patrimonio", E.patr, { neg: 1 }); fila("TOTAL DE PASIVO Y PATRIMONIO", E.totPP, { neg: 1 });
    h.ancho("A", 46).ancho("B", 20); return filas;
  }
  function hojaECP(L, W, e) {
    const E = W.estados[e], h = L.hoja("Patrimonio " + NOMBRE[e]); h.set("A1", `Estado de cambios en el patrimonio de ${W.E[e].nombre} del 1 de enero al 31 de marzo de 2027`, S.titulo);
    h.fila(4, "A", ["Concepto", "Capital social", "Utilidades acumuladas", "Utilidad del período", "Total"], S.cabecera);
    const filas = [], esp = [[E.cap, E.ua, 0, r2(E.cap + E.ua)], [0, 0, E.utilidad, E.utilidad], [E.cap, E.ua, E.utilidad, E.patr]];
    ["Saldo al 1 de enero de 2027", "Utilidad del trimestre", "Saldo al 31 de marzo de 2027"].forEach((t, i) => { h.set("A" + (5 + i), t, S.dato); ["B", "C", "D", "E"].forEach((cl, k) => { h.set(cl + (5 + i), null, S.entradaMon); filas.push({ ref: cl + (5 + i), esperado: esp[i][k], nombre: t + " · " + ["capital", "utilidades acumuladas", "utilidad", "total"][k] }); }); });
    h.ancho("A", 30).ancho("B", 18).ancho("C", 22).ancho("D", 20).ancho("E", 18); return filas;
  }
  M.push({
    n: 5, titulo: "Estados financieros del trimestre", horas: 4, meses: [0, 1, 2], ajustes: [],
    objetivo: "Presentar los estados financieros del primer trimestre de las tres empresas y la declaración trimestral de la soda.",
    lecciones: [
      ["Estado de resultados", "Ingresos netos − costo de ventas = utilidad bruta. Utilidad bruta − gastos de operación = utilidad del período. Las devoluciones restan a los ingresos."],
      ["Estado de situación financiera", "Activo = Pasivo + Patrimonio. La depreciación acumulada se resta del equipo. La utilidad del período se suma al patrimonio."],
      ["Estado de cambios en el patrimonio", "Parte del saldo inicial (capital y utilidades acumuladas), suma la utilidad del trimestre y llega al saldo final, que debe ser igual al patrimonio del estado de situación."],
      ["Declaración trimestral de la soda", "Base = compras de alimentos e insumos del trimestre con IVA incluido. Renta = base × 3 %. IVA = base × 4 %. Se presenta del 1 al 15 de abril en TRIBU-CR."],
    ],
    generar(est) {
      const { W, L } = libro(est, 5, this.titulo, ["1. Con la balanza ajustada al 31 de marzo, completá el estado de resultados, el estado de situación financiera y el estado de cambios en el patrimonio de cada empresa.", "2. Escribí todos los montos en positivo: las restas ya están indicadas por el nombre de la línea.", "3. Completá la declaración trimestral del régimen simplificado de la soda."]);
      ["S", "C", "R"].forEach((e) => { hojaER(L, W, e); hojaESF(L, W, e); hojaECP(L, W, e); });
      const h = L.hoja("Declaración Soda"); h.set("A1", "Declaración trimestral del Régimen de Tributación Simplificada · enero a marzo 2027 · " + W.E.R.nombre, S.titulo).set("A2", "Factores del caso para venta de comidas. Verificá siempre la tabla vigente de la DGT.", S.nota);
      [["Compras de alimentos e insumos del trimestre (con IVA incluido)", null, S.entradaMon], ["Factor de renta", W.RTS.renta, S.datoPct], ["Impuesto sobre la renta", null, S.entradaMon], ["Factor de IVA", W.RTS.iva, S.datoPct], ["Impuesto al valor agregado", null, S.entradaMon], ["Total a pagar", null, S.entradaMon]].forEach(([t, v, s], i) => h.set("A" + (5 + i), t, S.dato).set("B" + (5 + i), v, s));
      h.ancho("A", 60).ancho("B", 18);
      return { libro: fin(L, est, 5) };
    },
    revisar(lect, est) {
      const W = mundo(est), notas = [], inds = [], Lx = new XLibro();
      inds.push(ind("I1", "Elabora el estado de resultados del trimestre de cada empresa a partir de la balanza ajustada.", suma(...["S", "C", "R"].map((e) => celdas(lect, "Resultados " + NOMBRE[e], hojaER(Lx, W, e), notas, "Resultados " + NOMBRE[e])))));
      inds.push(ind("I2", "Elabora el estado de situación financiera de cada empresa cumpliendo la ecuación contable.", suma(...["S", "C", "R"].map((e) => celdas(lect, "Situación " + NOMBRE[e], hojaESF(Lx, W, e), notas, "Situación " + NOMBRE[e])))));
      inds.push(ind("I3", "Elabora el estado de cambios en el patrimonio de cada empresa enlazado con la utilidad del período.", suma(...["S", "C", "R"].map((e) => celdas(lect, "Patrimonio " + NOMBRE[e], hojaECP(Lx, W, e), notas, "Patrimonio " + NOMBRE[e])))));
      inds.push(ind("I4", "Calcula la declaración trimestral del régimen simplificado aplicando los factores de la actividad.", celdas(lect, "Declaración Soda", [{ ref: "B5", esperado: W.rts.base, nombre: "base" }, { ref: "B7", esperado: W.rts.renta, nombre: "renta" }, { ref: "B9", esperado: W.rts.iva, nombre: "IVA" }, { ref: "B10", esperado: W.rts.total, nombre: "total" }], notas, "Declaración de la soda")));
      return cerrar(5, est, lect, inds, notas);
    },
  });

  M.push({
    n: 6, titulo: "Cierre del trimestre", horas: 3, meses: [0, 1, 2], ajustes: [],
    objetivo: "Cerrar las cuentas de resultados de las tres empresas y comprobar que la balanza posterior al cierre solo tiene cuentas de balance.",
    lecciones: [
      ["Asiento de cierre", "Las cuentas de ingresos y gastos se dejan en cero: los ingresos se cargan (Debe) y los gastos se abonan (Haber). La diferencia es la utilidad del período, que va al patrimonio (<code>Utilidad del período</code>)."],
      ["Balanza posterior al cierre", "Después del cierre solo quedan activos, pasivos y patrimonio. Si aparece una cuenta de ingreso o de gasto, el cierre está incompleto."],
    ],
    generar(est) {
      const { W, L } = libro(est, 6, this.titulo, ["1. Registrá el asiento de cierre de cada empresa (referencias S-CIERRE, C-CIERRE y R-CIERRE).", "2. Completá la balanza de comprobación posterior al cierre de cada empresa."]);
      ["S", "C", "R"].forEach((e) => hojaDiario(L, "Cierre " + NOMBRE[e], `Asiento de cierre de ${W.E[e].nombre} al 31 de marzo de 2027`, 40));
      ["S", "C", "R"].forEach((e) => hojaBalanza(L, "Balanza " + NOMBRE[e], `Balanza posterior al cierre de ${W.E[e].nombre} al 31 de marzo de 2027`));
      return { libro: fin(L, est, 6) };
    },
    revisar(lect, est) {
      const W = mundo(est), notas = [], inds = [];
      inds.push(ind("I1", "Registra el asiento de cierre que traslada los resultados a la utilidad del período.", suma(...["S", "C", "R"].map((e) => compararAsientos(leerDiario(lect, "Cierre " + NOMBRE[e]), [W.cierre[e]], notas, "Cierre " + NOMBRE[e])))));
      inds.push(ind("I2", "Elabora la balanza posterior al cierre de cada empresa solo con cuentas de balance.", suma(...["S", "C", "R"].map((e) => balanza(lect, "Balanza " + NOMBRE[e], W.cierre[e].post, notas, "Balanza " + NOMBRE[e])))));
      return cerrar(6, est, lect, inds, notas);
    },
  });

  // ---------- solucionario para el docente (archivo Excel con todas las respuestas del estudiante) ----------
  function solucionario(est) {
    const W = mundo(est), L = new XLibro("Solucionario · " + est);
    const h0 = L.hoja("Resumen"); h0.set("A1", "Solucionario del curso contable · estudiante " + est, S.titulo);
    ["S", "C", "R"].forEach((e, i) => h0.set("A" + (3 + i), `${W.E[e].nombre} · utilidad del trimestre ${col(W.estados[e].utilidad)}`));
    h0.set("A7", `IVA por pagar Servicios: ${W.iva.S.map((x) => col(x.porPagar)).join(" · ")}`).set("A8", `IVA por pagar Comercial: ${W.iva.C.map((x) => col(x.porPagar)).join(" · ")} (enero rectificado: ${col(W.rect.rectificada.porPagar)})`).set("A9", `Régimen simplificado: base ${col(W.rts.base)}, renta ${col(W.rts.renta)}, IVA ${col(W.rts.iva)}, total ${col(W.rts.total)}`);
    h0.set("A11", "Hallazgos: " + [0, 1, 2].flatMap((m) => halMes(W, m).map((x) => `${x.refs.join("/")} ${x.tipo}`)).join(" | ")).ancho("A", 140);
    for (const e of ["S", "C", "R"]) {
      const h = L.hoja("Asientos " + NOMBRE[e]); h.set("A1", "Asientos correctos de " + W.E[e].nombre, S.titulo); h.fila(3, "A", ["Mes", "Documento", "Detalle", "Código", "Cuenta", "Debe", "Haber"], S.cabecera);
      let r = 4;
      const poner = (m, ref, det, asiento) => asiento.forEach(([c, d, hh]) => { h.set("A" + r, MES[m] || m, S.dato).set("B" + r, ref, S.dato).set("C" + r, det, S.dato).set("D" + r, c, S.dato).set("E" + r, MU.CUENTA[c].nombre, S.dato).set("F" + r, d || null, S.datoMon).set("G" + r, hh || null, S.datoMon); r++; });
      for (let m = 0; m < 3; m++) { docsMes(W, e, m).forEach((d) => poner(m, d.ref, d.titulo || (d.sentido + ": " + d.lineas[0].desc), d.asiento)); W.ajustes[e][m].forEach((a) => poner(m, a.ref, a.titulo, a.asiento)); }
      poner("Cierre", W.cierre[e].ref, "Asiento de cierre", W.cierre[e].asiento);
      h.ancho("A", 8).ancho("B", 12).ancho("C", 44).ancho("D", 9).ancho("E", 34).ancho("F", 15).ancho("G", 15);
      const he = L.hoja("Estados " + NOMBRE[e]); he.set("A1", "Estados financieros correctos de " + W.E[e].nombre, S.titulo); let r2_ = 3;
      for (const [t, filas] of Object.entries(filasEstados(est, e))) { he.set("A" + r2_, t, S.cabecera); r2_++; filas.forEach((x) => { he.set("A" + r2_, x.nombre, S.dato).set("B" + r2_, x.esperado, S.datoMon); r2_++; }); r2_++; }
      he.ancho("A", 60).ancho("B", 20);
    }
    return L;
  }

  function filasEstados(est, e) { const W = mundo(est), Lx = new XLibro(); return { "Estado de resultados": hojaER(Lx, W, e), "Estado de situación financiera": hojaESF(Lx, W, e), "Estado de cambios en el patrimonio": hojaECP(Lx, W, e) }; }
  G.CONTA_CURSO = { filasEstados, modulos: M, mundo, NOMBRE, TIPOS_HALLAZGO, codigo, col, solucionario, NOTA_APROBAR: 70, halMes };
})(typeof window !== "undefined" ? window : globalThis);

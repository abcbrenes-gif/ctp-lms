/* Curso contable «El contador del barrio»
   Tres empresas del mismo barrio que negocian entre sí durante el primer trimestre de 2027:
   S = servicios (régimen general), C = comercial (régimen general, inventario perpetuo),
   R = soda en el Régimen de Tributación Simplificada.
   Para cada estudiante se generan montos únicos. Aquí se arman los comprobantes, los asientos
   correctos, los ajustes, el IVA, las balanzas, los estados financieros y el cierre. */
(function (G) {
  "use strict";
  function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(est, parte) {
    let a = hash(est + ":" + parte);
    const r = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { r, ent: (x, y) => x + Math.floor(r() * (y - x + 1)), uno: (arr) => arr[Math.floor(r() * arr.length)], entre: (x, y) => x + r() * (y - x) };
  }
  const red = (x, p) => Math.round(x / p) * p;
  const r2 = (x) => Math.round(x * 100) / 100;
  const MESES = ["Enero", "Febrero", "Marzo"], LETRA = ["E", "F", "M"];
  const fecha = (m, d) => `${String(d).padStart(2, "0")}/${String(m + 1).padStart(2, "0")}/2027`;

  // ---------- catálogo de cuentas (común a las 3 empresas) ----------
  const CATALOGO = [
    ["1-1-01", "Caja", "A", "D"], ["1-1-02", "Bancos", "A", "D"], ["1-1-03", "Cuentas por cobrar", "A", "D"], ["1-1-04", "Inventario de mercadería", "A", "D"],
    ["1-1-05", "IVA crédito fiscal", "A", "D"], ["1-1-06", "IVA saldo a favor", "A", "D"], ["1-1-07", "Suministros de oficina", "A", "D"], ["1-1-08", "Licencias pagadas por adelantado", "A", "D"],
    ["1-2-01", "Mobiliario y equipo", "A", "D"], ["1-2-02", "Depreciación acumulada", "A", "C"],
    ["2-1-01", "Cuentas por pagar", "P", "C"], ["2-1-02", "IVA débito fiscal", "P", "C"], ["2-1-03", "IVA por pagar", "P", "C"], ["2-1-04", "Cargas sociales por pagar", "P", "C"], ["2-1-05", "Impuestos del régimen simplificado por pagar", "P", "C"],
    ["3-1-01", "Capital social", "K", "C"], ["3-1-02", "Utilidades acumuladas", "K", "C"], ["3-1-03", "Utilidad del período", "K", "C"],
    ["4-1-01", "Ingresos por servicios", "I", "C"], ["4-1-02", "Ventas de mercadería", "I", "C"], ["4-1-03", "Devoluciones sobre ventas", "I", "D"], ["4-1-04", "Ventas de comidas", "I", "C"],
    ["5-1-01", "Costo de ventas", "G", "D"], ["5-1-02", "Compras de alimentos e insumos", "G", "D"],
    ["5-2-01", "Salarios", "G", "D"], ["5-2-02", "Cargas sociales patronales", "G", "D"], ["5-2-03", "Alquiler", "G", "D"], ["5-2-04", "Electricidad y agua", "G", "D"], ["5-2-05", "Internet y teléfono", "G", "D"],
    ["5-2-06", "Suministros consumidos", "G", "D"], ["5-2-07", "Gasto por depreciación", "G", "D"], ["5-2-08", "Licencias de software", "G", "D"], ["5-2-09", "Servicios técnicos", "G", "D"], ["5-2-10", "Fletes y transporte", "G", "D"],
    ["5-2-11", "Impuestos del régimen simplificado", "G", "D"],
  ];
  const CUENTA = Object.fromEntries(CATALOGO.map(([c, n, t, s]) => [c, { codigo: c, nombre: n, tipo: t, saldo: s }]));
  const CTA = { caja: "1-1-01", bancos: "1-1-02", cxc: "1-1-03", inv: "1-1-04", ivaC: "1-1-05", ivaFavor: "1-1-06", sumin: "1-1-07", lic: "1-1-08", equipo: "1-2-01", depAc: "1-2-02",
    cxp: "2-1-01", ivaD: "2-1-02", ivaPagar: "2-1-03", cargasP: "2-1-04", rtsP: "2-1-05", capital: "3-1-01", utilAc: "3-1-02", utilPer: "3-1-03",
    ingServ: "4-1-01", ventas: "4-1-02", devol: "4-1-03", ventasCom: "4-1-04", costo: "5-1-01", comprasR: "5-1-02",
    salarios: "5-2-01", cargas: "5-2-02", alquiler: "5-2-03", luz: "5-2-04", internet: "5-2-05", suminG: "5-2-06", dep: "5-2-07", licG: "5-2-08", servTec: "5-2-09", fletes: "5-2-10", rtsG: "5-2-11" };

  // Factores del Régimen de Tributación Simplificada para venta de comidas (verificar la tabla vigente de la DGT)
  const RTS = { renta: 0.03, iva: 0.04 };

  // ---------- empresas ----------
  function empresas(est) {
    const R = rng(est, "empresas");
    const S = R.uno(["Agencia Pixel S.A.", "Soluciones Nube S.A.", "TecnoCuido S.A.", "Diseño Vivo S.A."]);
    const C = R.uno(["Distribuidora La Central S.A.", "Suministros El Roble S.A.", "Distribuidora Mercedes S.A.", "Abastecedora del Norte S.A."]);
    const Rn = R.uno(["Soda Doña Tere", "Soda El Fogón", "Soda La Esquina", "Soda Sabor Tico"]);
    const ced = () => "3-101-" + R.ent(100000, 999999);
    return {
      S: { id: "S", nombre: S, giro: "Servicios de diseño web y mantenimiento de computadoras", regimen: "Régimen general (IVA mensual)", cedula: ced(), tipo: "servicios" },
      C: { id: "C", nombre: C, giro: "Venta al por mayor de suministros de oficina, limpieza y desechables", regimen: "Régimen general (IVA mensual)", cedula: ced(), tipo: "comercial" },
      R: { id: "R", nombre: Rn, giro: "Venta de comidas (soda)", regimen: "Régimen de Tributación Simplificada (declaración trimestral)", cedula: "1-" + R.ent(1000, 1999) + "-" + R.ent(1000, 9999), tipo: "simplificado" },
    };
  }
  const EXTERNOS = {
    mayorista: ["Importadora Global S.A.", "3-101-654321"], arrendador: ["Inmobiliaria Los Robles S.A.", "3-101-222333"], cnfl: ["Compañía Nacional de Fuerza y Luz", "4-000-042139"],
    internet: ["Telecomunicaciones Rápidas S.A.", "3-101-777888"], software: ["Licencias Pro S.A.", "3-101-345678"], cliente1: ["Hotel Vista Verde S.A.", "3-101-555111"],
    cliente2: ["Minisúper El Ahorro S.A.", "3-101-444999"], mercado: ["Verdulería y Carnicería El Mercado", "1-0909-0909"], transporte: ["Transportes Veloces S.A.", "3-101-818181"],
    electro: ["ElectroHogar S.A.", "3-101-919191"], ccss: ["Caja Costarricense de Seguro Social", "4-000-042147"], hacienda: ["Ministerio de Hacienda (TRIBU-CR)", "2-100-042005"],
  };

  // ---------- el mundo de un estudiante ----------
  // Se prueban variantes hasta que el caso sea sano: empresas con utilidad, IVA por pagar cada mes y ninguna cuenta con saldo contrario
  function mundo(est) {
    for (let k = 0; k < 60; k++) {
      const W = construir(est, k);
      const okIva = W.iva.S.every((x) => x.porPagar > 20000) && W.iva.C.every((x) => x.porPagar > 20000) && W.rect.rectificada.porPagar > 20000;
      const okUtil = ["S", "C", "R"].every((e) => W.estados[e].utilidad > 0);
      let okSaldos = true;
      for (const e of ["S", "C", "R"]) for (let m = 0; m < 3; m++) for (const [c, v] of Object.entries(W.balAjustada[e + m])) if ((CUENTA[c].saldo === "D" ? v : -v) < -0.005) okSaldos = false;
      if (okIva && okUtil && okSaldos) return W;
    }
    return construir(est, 0);
  }
  function construir(est, intento) {
    const R = rng(est, "mundo" + (intento ? ":" + intento : "")), E = empresas(est);
    const docs = []; let consec = 1000;
    const clave = () => "506" + String(hash(est + "|clave|" + consec)).padStart(10, "0") + String(consec).padStart(10, "0") + "1" + String(hash(consec + "|" + est)).slice(0, 8).padStart(8, "0");
    const cont = { S: [0, 0, 0], C: [0, 0, 0], R: [0, 0, 0] };
    const ref = (emp, m) => `${emp}-${LETRA[m]}${String(++cont[emp][m]).padStart(2, "0")}`;
    const linea = (desc, cant, precio, tasa) => { const base = r2(cant * precio); return { desc, cant, precio, tasa, base, iva: r2(base * tasa) }; };
    const tot = (ls) => { const sub = r2(ls.reduce((s, l) => s + l.base, 0)), iva = r2(ls.reduce((s, l) => s + l.iva, 0)); return { sub, iva, total: r2(sub + iva) }; };
    // agrega un comprobante a la bandeja de una empresa
    function doc(o) { const d = Object.assign({ registrar: true, hallazgo: null }, o); d.ref = ref(d.empresa, d.mes); docs.push(d); return d; }
    // un comprobante electrónico entre dos partes (si las dos son del barrio, aparece en las dos bandejas)
    function fe(o) {
      consec++;
      const t = tot(o.lineas), base = { tipo: o.tipoDoc || "Factura electrónica", clave: o.clave || clave(), consecutivo: o.consecutivo || "00100001" + (o.tipoDoc === "Nota de crédito electrónica" ? "03" : "01") + String(consec).padStart(10, "0"),
        mes: o.mes, fecha: fecha(o.mes, o.dia), emisor: o.emisor, receptor: o.receptor, lineas: o.lineas, condicion: o.condicion, medio: o.medio, referencia: o.referencia || null, nota: o.nota || null };
      Object.assign(base, t);
      const out = {};
      if (o.empEmisor) out.emitida = doc(Object.assign({}, base, { empresa: o.empEmisor, sentido: "Emitida", asiento: o.asientoEmisor(t), registrar: o.registrarEmisor !== false, hallazgo: o.hallazgoEmisor || null }));
      if (o.empReceptor) out.recibida = doc(Object.assign({}, base, { empresa: o.empReceptor, sentido: "Recibida", asiento: o.asientoReceptor(t), registrar: o.registrarReceptor !== false, hallazgo: o.hallazgoReceptor || null }));
      return out;
    }
    const interno = (empresa, mes, dia, titulo, detalle, asiento, extra) => doc(Object.assign({ empresa, mes, fecha: fecha(mes, dia), tipo: "Documento interno", titulo, detalle, asiento, sentido: "Interno" }, extra || {}));
    const quien = (e) => [E[e].nombre, E[e].cedula];

    // ----- saldos de apertura (1 de enero de 2027) -----
    const ap = {
      S: { [CTA.caja]: red(R.entre(100000, 250000), 1000), [CTA.bancos]: red(R.entre(2500000, 4000000), 10000), [CTA.sumin]: red(R.entre(80000, 150000), 1000), [CTA.equipo]: red(R.entre(3000000, 5000000), 50000) },
      C: { [CTA.caja]: red(R.entre(150000, 300000), 1000), [CTA.bancos]: red(R.entre(5000000, 8000000), 10000), [CTA.inv]: red(R.entre(6000000, 9000000), 10000), [CTA.equipo]: red(R.entre(3000000, 5000000), 50000) },
      R: { [CTA.caja]: red(R.entre(80000, 150000), 1000), [CTA.bancos]: red(R.entre(600000, 1000000), 10000), [CTA.equipo]: red(R.entre(1800000, 2500000), 50000) },
    };
    const vida = { S: 60, C: 120, R: 60 }; // meses de vida útil, sin valor residual
    for (const e of ["S", "C", "R"]) {
      ap[e][CTA.depAc] = red(ap[e][CTA.equipo] * R.entre(0.15, 0.35), 1000);
      if (e !== "R") { ap[e][CTA.cxp] = red(R.entre(300000, 900000), 1000); ap[e][CTA.utilAc] = red(R.entre(400000, 1200000), 1000); }
      const act = Object.entries(ap[e]).filter(([c]) => CUENTA[c].tipo === "A").reduce((s, [c, v]) => s + (CUENTA[c].saldo === "D" ? v : -v), 0);
      const pas = (ap[e][CTA.cxp] || 0) + (ap[e][CTA.utilAc] || 0);
      ap[e][CTA.capital] = act - pas;
      const asiento = Object.entries(ap[e]).map(([c, v]) => (CUENTA[c].saldo === "D" ? [c, v, 0] : [c, 0, v]));
      interno(e, 0, 1, "Balance de apertura al 1 de enero de 2027", "Saldos iniciales de la empresa. Registrá el asiento de apertura.", asiento, { apertura: true });
    }
    const depMes = { S: r2(ap.S[CTA.equipo] / vida.S), C: r2(ap.C[CTA.equipo] / vida.C), R: r2(ap.R[CTA.equipo] / vida.R) };

    // productos que vende la comercial (precio de venta y costo unitario)
    const prodC = [["Resma de papel carta", 2600], ["Cartucho de tinta", 14500], ["Caja de vasos desechables (50)", 1900], ["Platos desechables (50)", 2300], ["Servilletas (paquete 500)", 1700], ["Galón de desinfectante", 3200], ["Bolsas para basura (rollo)", 2100], ["Cuaderno de registro", 1500]]
      .map(([n, p]) => { const pv = red(p * R.entre(0.9, 1.2), 50); return { n, pv, costo: red(pv * R.entre(0.6, 0.7), 10) }; });
    const pick = (lista, k) => { const out = [], usados = new Set(); while (out.length < k) { const i = R.ent(0, lista.length - 1); if (!usados.has(i)) { usados.add(i); out.push(lista[i]); } } return out; };
    const costoDe = (ls) => r2(ls.reduce((s, l) => s + l.cant * (prodC.find((p) => p.n === l.desc) || { costo: 0 }).costo, 0));
    const vendidos = [{}, {}, {}];
    const ventaC = (mes, dia, receptor, empReceptor, condicion, medio, items, asientoRec, extra) => {
      items.forEach(([p, k]) => (vendidos[mes][p.n] = (vendidos[mes][p.n] || 0) + k));
      const ls = items.map(([p, k]) => linea(p.n, k, p.pv, 0.13)); const costo = costoDe(ls);
      return fe(Object.assign({ mes, dia, emisor: quien("C"), receptor, empEmisor: "C", empReceptor, lineas: ls, condicion, medio,
        asientoEmisor: (t) => [[condicion === "Contado" ? CTA.bancos : CTA.cxc, t.total, 0], [CTA.ventas, 0, t.sub], [CTA.ivaD, 0, t.iva], [CTA.costo, costo, 0], [CTA.inv, 0, costo]],
        asientoReceptor: asientoRec }, extra || {}));
    };
    const pendientes = { S: [], C: [], R: [] }; // créditos por cobrar/pagar que se liquidan el mes siguiente
    const ivaMes = { S: [], C: [] };

    for (let m = 0; m < 3; m++) {
      // ================= SERVICIOS =================
      // alquiler
      const alqS = red(R.entre(350000, 500000), 5000);
      fe({ mes: m, dia: 2, emisor: EXTERNOS.arrendador, receptor: quien("S"), empReceptor: "S", lineas: [linea("Alquiler del local comercial, " + MESES[m].toLowerCase(), 1, alqS, 0.13)], condicion: "Contado", medio: "Transferencia",
        asientoReceptor: (t) => [[CTA.alquiler, t.sub, 0], [CTA.ivaC, t.iva, 0], [CTA.bancos, 0, t.total]] });
      // servicio a cliente externo, a crédito
      const ext = fe({ mes: m, dia: 6 + m, emisor: quien("S"), receptor: EXTERNOS.cliente1, empEmisor: "S", lineas: [linea("Diseño y mantenimiento de sitio web", 1, red(R.entre(1800000, 2600000), 5000), 0.13), linea("Soporte técnico (horas)", R.ent(6, 14), red(R.entre(12000, 18000), 500), 0.13)],
        condicion: "Crédito 30 días", medio: "Transferencia", asientoEmisor: (t) => [[CTA.cxc, t.total, 0], [CTA.ingServ, 0, t.sub], [CTA.ivaD, 0, t.iva]] });
      // servicio de contado a otro cliente externo
      fe({ mes: m, dia: 20, emisor: quien("S"), receptor: EXTERNOS.cliente2, empEmisor: "S", lineas: [linea("Instalación de red y cámaras", 1, red(R.entre(600000, 1000000), 5000), 0.13)], condicion: "Contado", medio: "Transferencia",
        asientoEmisor: (t) => [[CTA.bancos, t.total, 0], [CTA.ingServ, 0, t.sub], [CTA.ivaD, 0, t.iva]] });
      // servicio a la comercial (espejo); en marzo, a crédito
      const credSC = m === 2;
      const sc = fe({ mes: m, dia: 9, emisor: quien("S"), receptor: quien("C"), empEmisor: "S", empReceptor: "C", lineas: [linea("Mantenimiento preventivo de computadoras", R.ent(3, 6), red(R.entre(35000, 55000), 500), 0.13)],
        condicion: credSC ? "Crédito 30 días" : "Contado", medio: "Transferencia",
        asientoEmisor: (t) => [[credSC ? CTA.cxc : CTA.bancos, t.total, 0], [CTA.ingServ, 0, t.sub], [CTA.ivaD, 0, t.iva]],
        asientoReceptor: (t) => [[CTA.servTec, t.sub, 0], [CTA.ivaC, t.iva, 0], [credSC ? CTA.cxp : CTA.bancos, 0, t.total]] });
      // suministros que compra a la comercial (espejo, a crédito en enero y marzo)
      const credCS = m !== 1;
      const itemsCS = pick(prodC.filter((p) => /papel|tinta|Cuaderno/.test(p.n)), 2).map((p) => [p, R.ent(3, 10)]);
      const cs = ventaC(m, 12, quien("S"), "S", credCS ? "Crédito 30 días" : "Contado", "Transferencia", itemsCS, (t) => [[CTA.sumin, t.sub, 0], [CTA.ivaC, t.iva, 0], [credCS ? CTA.cxp : CTA.bancos, 0, t.total]]);
      // electricidad e internet
      const luzS = red(R.entre(45000, 80000), 100);
      fe({ mes: m, dia: 15, emisor: EXTERNOS.cnfl, receptor: quien("S"), empReceptor: "S", lineas: [linea("Consumo eléctrico comercial", 1, luzS, 0.13)], condicion: "Contado", medio: "Domiciliado",
        asientoReceptor: (t) => [[CTA.luz, t.sub, 0], [CTA.ivaC, t.iva, 0], [CTA.bancos, 0, t.total]] });
      const netS = red(R.entre(30000, 45000), 100);
      fe({ mes: m, dia: 16, emisor: EXTERNOS.internet, receptor: quien("S"), empReceptor: "S", lineas: [linea("Internet empresarial 300 Mbps", 1, netS, 0.13)], condicion: "Contado", medio: "Domiciliado",
        asientoReceptor: (t) => [[CTA.internet, t.sub, 0], [CTA.ivaC, t.iva, 0], [CTA.bancos, 0, t.total]] });
      // licencias por 6 meses (solo enero)
      let lic = null;
      if (m === 0) lic = fe({ mes: 0, dia: 4, emisor: EXTERNOS.software, receptor: quien("S"), empReceptor: "S", lineas: [linea("Licencias de diseño, 6 meses (enero a junio)", 1, red(R.entre(240000, 420000), 6000), 0.13)], condicion: "Contado", medio: "Tarjeta",
        asientoReceptor: (t) => [[CTA.lic, t.sub, 0], [CTA.ivaC, t.iva, 0], [CTA.bancos, 0, t.total]] }).recibida;
      // planilla
      const sal = [red(R.entre(480000, 620000), 1000), red(R.entre(380000, 480000), 1000)], bruto = sal[0] + sal[1];
      const obrera = r2(bruto * 0.1083), patronal = r2(bruto * 0.2667), neto = r2(bruto - obrera);
      interno("S", m, 28, "Planilla de " + MESES[m].toLowerCase(), `Salarios brutos ${bruto}. Deducción obrera CCSS ${obrera}. Salario neto pagado por transferencia ${neto}. Cargas sociales patronales ${patronal}. Las cuotas obreras y patronales se pagan a la CCSS el mes siguiente.`,
        [[CTA.salarios, bruto, 0], [CTA.cargas, patronal, 0], [CTA.bancos, 0, neto], [CTA.cargasP, 0, r2(obrera + patronal)]], { planilla: { sal, bruto, obrera, patronal, neto } });
      // pagos y cobros del mes anterior
      if (m > 0) {
        for (const p of pendientes.S) { if (p.tipo === "cobro") interno("S", m, 5, "Cobro a " + p.de, "Transferencia recibida por la factura " + p.consecutivo + ".", [[CTA.bancos, p.monto, 0], [CTA.cxc, 0, p.monto]]);
          else interno("S", m, 10, "Pago a " + p.a, "Transferencia enviada por la factura " + p.consecutivo + ".", [[CTA.cxp, p.monto, 0], [CTA.bancos, 0, p.monto]]); }
        const pc = docs.filter((d) => d.empresa === "S" && d.mes === m - 1 && d.planilla)[0].planilla;
        interno("S", m, 14, "Pago de cuotas a la CCSS de " + MESES[m - 1].toLowerCase(), `Pago de cuotas obreras y patronales de ${MESES[m - 1].toLowerCase()}: ${r2(pc.obrera + pc.patronal)}.`, [[CTA.cargasP, r2(pc.obrera + pc.patronal), 0], [CTA.bancos, 0, r2(pc.obrera + pc.patronal)]]);
      }
      pendientes.S = [{ tipo: "cobro", de: EXTERNOS.cliente1[0], consecutivo: ext.emitida.consecutivo, monto: ext.emitida.total }];
      if (credCS) pendientes.S.push({ tipo: "pago", a: E.C.nombre, consecutivo: cs.recibida.consecutivo, monto: cs.recibida.total });
      // hallazgo de febrero: gasto personal del gerente
      if (m === 1) fe({ mes: 1, dia: 20, emisor: EXTERNOS.electro, receptor: quien("S"), empReceptor: "S", lineas: [linea("Televisor 55\" para la casa del gerente", 1, red(R.entre(280000, 380000), 1000), 0.13)], condicion: "Contado", medio: "Tarjeta personal del gerente",
        nota: "Compra a nombre de la empresa, pagada con la tarjeta personal del gerente para su casa.", registrarReceptor: false, hallazgoReceptor: { tipo: "Gasto personal, no es de la empresa" }, asientoReceptor: () => [] });

      // ================= COMERCIAL =================
      const alqC = red(R.entre(300000, 420000), 5000);
      fe({ mes: m, dia: 2, emisor: EXTERNOS.arrendador, receptor: quien("C"), empReceptor: "C", lineas: [linea("Alquiler de bodega, " + MESES[m].toLowerCase(), 1, alqC, 0.13)], condicion: "Contado", medio: "Transferencia",
        asientoReceptor: (t) => [[CTA.alquiler, t.sub, 0], [CTA.ivaC, t.iva, 0], [CTA.bancos, 0, t.total]] });
      // ventas a cliente externo a crédito
      const vext = ventaC(m, 8, EXTERNOS.cliente2, null, "Crédito 30 días", "Transferencia", pick(prodC, 3).map((p) => [p, R.ent(260, 450)]));
      ventaC(m, 22, EXTERNOS.cliente1, null, "Contado", "Transferencia", pick(prodC, 2).map((p) => [p, R.ent(150, 300)]));
      // ventas a la soda (espejo, de contado)
      const itemsCR = pick(prodC.filter((p) => /vasos|Platos|Servilletas|desinfectante|basura/.test(p.n)), 3).map((p) => [p, R.ent(4, 12)]);
      let vr;
      if (m === 2) { // hallazgo de marzo: IVA mal calculado (12 %) y su corrección
        const lsMal = itemsCR.map(([p, k]) => linea(p.n, k, p.pv, 0.12)), lsBien = itemsCR.map(([p, k]) => linea(p.n, k, p.pv, 0.13)), costo = costoDe(lsBien);
        const mal = fe({ mes: 2, dia: 11, emisor: quien("C"), receptor: quien("R"), empEmisor: "C", empReceptor: "R", lineas: lsMal, condicion: "Contado", medio: "SINPE Móvil",
          asientoEmisor: (t) => [[CTA.bancos, t.total, 0], [CTA.ventas, 0, t.sub], [CTA.ivaD, 0, t.iva], [CTA.costo, costo, 0], [CTA.inv, 0, costo]], asientoReceptor: (t) => [[CTA.comprasR, t.total, 0], [CTA.bancos, 0, t.total]],
          hallazgoEmisor: { tipo: "IVA mal calculado" }, hallazgoReceptor: { tipo: "IVA mal calculado" } });
        fe({ mes: 2, dia: 12, tipoDoc: "Nota de crédito electrónica", emisor: quien("C"), receptor: quien("R"), empEmisor: "C", empReceptor: "R", lineas: lsMal, condicion: "Contado", medio: "SINPE Móvil", referencia: "Anula la factura " + mal.emitida.consecutivo + " por IVA mal calculado (12 % en vez de 13 %).",
          asientoEmisor: (t) => [[CTA.ventas, t.sub, 0], [CTA.ivaD, t.iva, 0], [CTA.bancos, 0, t.total], [CTA.inv, costo, 0], [CTA.costo, 0, costo]], asientoReceptor: (t) => [[CTA.bancos, t.total, 0], [CTA.comprasR, 0, t.total]] });
        vr = fe({ mes: 2, dia: 12, emisor: quien("C"), receptor: quien("R"), empEmisor: "C", empReceptor: "R", lineas: lsBien, condicion: "Contado", medio: "SINPE Móvil", referencia: "Sustituye la factura " + mal.emitida.consecutivo + ".",
          asientoEmisor: (t) => [[CTA.bancos, t.total, 0], [CTA.ventas, 0, t.sub], [CTA.ivaD, 0, t.iva], [CTA.costo, costo, 0], [CTA.inv, 0, costo]], asientoReceptor: (t) => [[CTA.comprasR, t.total, 0], [CTA.bancos, 0, t.total]] });
      } else vr = ventaC(m, 11, quien("R"), "R", "Contado", "SINPE Móvil", itemsCR, (t) => [[CTA.comprasR, t.total, 0], [CTA.bancos, 0, t.total]]);
      // compra de mercadería al mayorista, a crédito: repone lo que se vende en el mes
      const comp = fe({ mes: m, dia: 3, emisor: EXTERNOS.mayorista, receptor: quien("C"), empReceptor: "C", lineas: prodC.filter((p) => vendidos[m][p.n] || (m === 0 && /Servilletas|vasos/.test(p.n))).map((p) => linea(p.n, Math.max(20, Math.round((vendidos[m][p.n] || 60) * R.entre(0.8, 1.05))), p.costo, 0.13)), condicion: "Crédito 30 días", medio: "Transferencia",
        asientoReceptor: (t) => [[CTA.inv, t.sub, 0], [CTA.ivaC, t.iva, 0], [CTA.cxp, 0, t.total]] });
      if (m === 0) { // hallazgo de enero: la misma factura llegó dos veces
        const d = comp.recibida;
        doc(Object.assign({}, d, { ref: undefined, registrar: false, hallazgo: { tipo: "Factura duplicada" }, asiento: [], duplicadaDe: d.consecutivo }));
      }
      // devolución de febrero del cliente externo (nota de crédito sobre la venta de enero)
      if (m === 1) {
        const prev = docs.find((d) => d.empresa === "C" && d.mes === 0 && d.sentido === "Emitida" && d.receptor[0] === EXTERNOS.cliente2[0]);
        const l0 = prev.lineas[0], k = Math.max(2, Math.round(l0.cant * 0.2)), ls = [linea(l0.desc, k, l0.precio, 0.13)], costo = costoDe(ls);
        const nc = fe({ mes: 1, dia: 7, tipoDoc: "Nota de crédito electrónica", emisor: quien("C"), receptor: EXTERNOS.cliente2, empEmisor: "C", lineas: ls, condicion: "Crédito 30 días", medio: "Transferencia", referencia: "Devolución de mercadería dañada de la factura " + prev.consecutivo + ".",
          asientoEmisor: (t) => [[CTA.devol, t.sub, 0], [CTA.ivaD, t.iva, 0], [CTA.cxc, 0, t.total], [CTA.inv, costo, 0], [CTA.costo, 0, costo]] });
        pendientes.C.find((p) => p.tipo === "cobro" && p.consecutivo === prev.consecutivo).monto = r2(prev.total - nc.emitida.total);
      }
      // fletes: en febrero llega tarde una factura fechada en enero (hallazgo + rectificativa)
      if (m === 1) {
        const fl = fe({ mes: 0, dia: 29, emisor: EXTERNOS.transporte, receptor: quien("C"), empReceptor: "C", lineas: [linea("Flete de mercadería desde Limón", 1, red(R.entre(90000, 160000), 1000), 0.13)], condicion: "Contado", medio: "Transferencia",
          asientoReceptor: (t) => [[CTA.fletes, t.sub, 0], [CTA.ivaC, t.iva, 0], [CTA.bancos, 0, t.total]], hallazgoReceptor: { tipo: "Factura de un mes anterior (requiere rectificativa)" } }).recibida;
        fl.mes = 1; fl.ref = undefined; docs.pop(); fl.mesOriginal = 0; fl.llegoTarde = true; doc(fl);
      }
      const luzC = red(R.entre(70000, 120000), 100);
      fe({ mes: m, dia: 15, emisor: EXTERNOS.cnfl, receptor: quien("C"), empReceptor: "C", lineas: [linea("Consumo eléctrico comercial", 1, luzC, 0.13)], condicion: "Contado", medio: "Domiciliado",
        asientoReceptor: (t) => [[CTA.luz, t.sub, 0], [CTA.ivaC, t.iva, 0], [CTA.bancos, 0, t.total]] });
      if (m > 0) for (const p of pendientes.C) { if (p.tipo === "cobro") interno("C", m, 6, "Cobro a " + p.de, "Transferencia recibida por la factura " + p.consecutivo + (p.nota ? ". " + p.nota : "") + ".", [[CTA.bancos, p.monto, 0], [CTA.cxc, 0, p.monto]]);
        else interno("C", m, 9, "Pago a " + p.a, "Transferencia enviada por la factura " + p.consecutivo + ".", [[CTA.cxp, p.monto, 0], [CTA.bancos, 0, p.monto]]); }
      if (m === 0) { interno("C", 0, 20, "Pago de saldo a proveedores de diciembre", "Transferencia a Importadora Global S.A. por el saldo pendiente al 31 de diciembre.", [[CTA.cxp, ap.C[CTA.cxp], 0], [CTA.bancos, 0, ap.C[CTA.cxp]]]);
        interno("S", 0, 20, "Pago de saldo a proveedores de diciembre", "Transferencia por el saldo pendiente al 31 de diciembre.", [[CTA.cxp, ap.S[CTA.cxp], 0], [CTA.bancos, 0, ap.S[CTA.cxp]]]); }
      pendientes.C = [{ tipo: "cobro", de: EXTERNOS.cliente2[0], consecutivo: vext.emitida.consecutivo, monto: vext.emitida.total }, { tipo: "pago", a: EXTERNOS.mayorista[0], consecutivo: comp.recibida.consecutivo, monto: comp.recibida.total }];
      if (credCS) pendientes.C.push({ tipo: "cobro", de: E.S.nombre, consecutivo: cs.emitida.consecutivo, monto: cs.emitida.total });
      if (credSC) pendientes.C.push({ tipo: "pago", a: E.S.nombre, consecutivo: sc.recibida.consecutivo, monto: sc.recibida.total });

      // ================= SODA (RTS) =================
      fe({ mes: m, dia: 4, emisor: EXTERNOS.mercado, receptor: quien("R"), empReceptor: "R", lineas: [linea("Carne de res (kg)", R.ent(15, 25), red(R.entre(4800, 5600), 50), 0.01), linea("Arroz (saco 25 kg)", R.ent(1, 2), red(R.entre(21000, 25000), 100), 0.01), linea("Frijoles (kg)", R.ent(8, 15), red(R.entre(1400, 1900), 50), 0.01), linea("Verduras surtidas", 1, red(R.entre(35000, 60000), 500), 0.01)],
        condicion: "Contado", medio: "Efectivo", asientoReceptor: (t) => [[CTA.comprasR, t.total, 0], [CTA.caja, 0, t.total]] });
      fe({ mes: m, dia: 18, emisor: EXTERNOS.mercado, receptor: quien("R"), empReceptor: "R", lineas: [linea("Pollo (kg)", R.ent(12, 20), red(R.entre(2600, 3200), 50), 0.01), linea("Huevos (cartón 30)", R.ent(3, 6), red(R.entre(3800, 4600), 50), 0.01), linea("Verduras surtidas", 1, red(R.entre(30000, 55000), 500), 0.01)],
        condicion: "Contado", medio: "Efectivo", asientoReceptor: (t) => [[CTA.comprasR, t.total, 0], [CTA.caja, 0, t.total]] });
      const alqR = red(R.entre(200000, 300000), 5000);
      fe({ mes: m, dia: 2, emisor: EXTERNOS.arrendador, receptor: quien("R"), empReceptor: "R", lineas: [linea("Alquiler del local, " + MESES[m].toLowerCase(), 1, alqR, 0.13)], condicion: "Contado", medio: "Transferencia",
        asientoReceptor: (t) => [[CTA.alquiler, t.total, 0], [CTA.bancos, 0, t.total]] });
      const luzR = red(R.entre(55000, 90000), 100);
      fe({ mes: m, dia: 15, emisor: EXTERNOS.cnfl, receptor: quien("R"), empReceptor: "R", lineas: [linea("Consumo eléctrico comercial", 1, luzR, 0.13)], condicion: "Contado", medio: "Domiciliado",
        asientoReceptor: (t) => [[CTA.luz, t.total, 0], [CTA.bancos, 0, t.total]] });
      const efectivo = red(R.entre(900000, 1400000), 500), sinpe = red(R.entre(500000, 900000), 500);
      interno("R", m, 30, "Cierre de caja de " + MESES[m].toLowerCase(), `Ventas de comidas del mes: en efectivo ${efectivo} y por SINPE Móvil ${sinpe}. La soda está en el régimen simplificado: no cobra IVA en sus ventas.`, [[CTA.caja, efectivo, 0], [CTA.bancos, sinpe, 0], [CTA.ventasCom, 0, r2(efectivo + sinpe)]]);
      interno("R", m, 30, "Depósito de efectivo", "Se depositó efectivo de la caja en el banco.", [[CTA.bancos, red(efectivo * 0.7, 1000), 0], [CTA.caja, 0, red(efectivo * 0.7, 1000)]]);
    }
    // ordenar las bandejas por mes y fecha, y numerar
    docs.forEach((d) => (d.dia = +d.fecha.slice(0, 2)));
    const ordenados = [];
    for (const e of ["S", "C", "R"]) for (let m = 0; m < 3; m++) {
      const lista = docs.filter((d) => d.empresa === e && d.mes === m).sort((a, b) => (a.apertura ? -1 : b.apertura ? 1 : a.dia - b.dia || (a.duplicadaDe ? 1 : 0) - (b.duplicadaDe ? 1 : 0)));
      lista.forEach((d, i) => { d.ref = `${e}-${LETRA[m]}${String(i + 1).padStart(2, "0")}`; ordenados.push(d); });
    }
    const W = { est, E, EXTERNOS, docs: ordenados, ap, depMes, RTS, vida };
    calcular(W);
    return W;
  }

  // ---------- ajustes, IVA, balanzas, estados y cierre ----------
  function calcular(W) {
    const { docs, E } = W;
    W.ajustes = { S: [[], [], []], C: [[], [], []], R: [[], [], []] };
    W.iva = { S: [], C: [] }; W.rect = null; W.balanzas = { S: [], C: [], R: [] }; W.balAjustada = {};
    const saldos = { S: {}, C: {}, R: {} };
    const aplicar = (e, asiento) => asiento.forEach(([c, d, h]) => (saldos[e][c] = r2((saldos[e][c] || 0) + d - h)));
    const sal = (e, c) => saldos[e][c] || 0;
    for (let m = 0; m < 3; m++) {
      for (const e of ["S", "C", "R"]) {
        docs.filter((d) => d.empresa === e && d.mes === m && d.registrar).forEach((d) => aplicar(e, d.asiento));
        W.balanzas[e][m] = Object.assign({}, saldos[e]); // balanza de comprobación sin ajustes
        const aj = [];
        const AJ = (titulo, detalle, asiento) => { aj.push({ ref: `${e}-${LETRA[m]}-AJ${aj.length + 1}`, titulo, detalle, asiento }); aplicar(e, asiento); };
        AJ("Depreciación del mes", `Mobiliario y equipo de ${W.ap[e]["1-2-01"]} con vida útil de ${W.vida[e]} meses, sin valor residual (línea recta).`, [["5-2-07", W.depMes[e], 0], ["1-2-02", 0, W.depMes[e]]]);
        if (e === "S") {
          const lic = docs.find((d) => d.empresa === "S" && /Licencias/.test((d.lineas || [{}])[0].desc || ""));
          const amort = r2(lic.sub / 6);
          AJ("Licencias consumidas del mes", `Las licencias pagadas en enero (${lic.sub}) cubren 6 meses.`, [["5-2-08", amort, 0], ["1-1-08", 0, amort]]);
          const conteo = red(sal(e, "1-1-07") * 0.35, 100), usado = r2(sal(e, "1-1-07") - conteo);
          AJ("Suministros consumidos", `El conteo físico de suministros al final del mes da ${conteo}.`, [["5-2-06", usado, 0], ["1-1-07", 0, usado]]);
        }
        if (e !== "R") {
          // liquidación del IVA del mes
          const db = sal(e, "2-1-02"), cr = sal(e, "1-1-05"), deb = -db, net = r2(deb - cr);
          const dec = declaracion(W, e, m);
          W.iva[e][m] = dec;
          const asiento = [["2-1-02", deb, 0], ["1-1-05", 0, cr]];
          if (net >= 0) asiento.push(["2-1-03", 0, net]); else asiento.push(["1-1-06", -net, 0]);
          AJ("Liquidación del IVA del mes", "Se cierra el IVA débito contra el IVA crédito del mes, según la declaración del formulario 150.", asiento);
        }
        if (e === "R" && m === 2) {
          const base = r2(docs.filter((d) => d.empresa === "R" && d.registrar && d.sentido === "Recibida" && d.asiento.some(([c]) => c === "5-1-02")).reduce((s, d) => s + d.asiento.filter(([c]) => c === "5-1-02").reduce((x, [, dd, hh]) => x + dd - hh, 0), 0));
          const renta = r2(base * W.RTS.renta), iva = r2(base * W.RTS.iva);
          W.rts = { base, renta, iva, total: r2(renta + iva) };
          AJ("Impuestos del régimen simplificado del trimestre", `Calculá la base: compras de alimentos e insumos del trimestre, con IVA incluido. Factor de renta ${W.RTS.renta} y factor de IVA ${W.RTS.iva} (venta de comidas). Se declaran y pagan del 1 al 15 de abril.`, [["5-2-11", W.rts.total, 0], ["2-1-05", 0, W.rts.total]]);
        }
        W.ajustes[e][m] = aj;
        W.balAjustada[e + m] = Object.assign({}, saldos[e]);
      }
      // pago del IVA del mes anterior (se hace el mes siguiente): se agrega como comprobante del mes m+1
      if (m < 2) for (const e of ["S", "C"]) {
        let monto = W.iva[e][m].porPagar;
        if (e === "C" && m === 0) { // la factura de flete de enero llegó en febrero: rectificativa antes de pagar
          const fl = docs.find((d) => d.empresa === "C" && d.llegoTarde);
          const nuevo = declaracion(W, "C", 0, true);
          W.rect = { original: W.iva.C[0], rectificada: nuevo, flete: fl.ref };
          monto = nuevo.porPagar;
          const aj = { ref: "C-F-RECT", titulo: "Ajuste por la declaración rectificativa de enero", detalle: `La factura de flete ${fl.consecutivo}, de enero, llegó en febrero. Se presentó la declaración rectificativa del formulario 150 de enero antes de pagar. Registrá el ajuste: el IVA por pagar de enero baja por el IVA de esa factura, que sale del IVA crédito fiscal.`,
            asiento: [["2-1-03", r2(W.iva.C[0].porPagar - nuevo.porPagar), 0], ["1-1-05", 0, r2(W.iva.C[0].porPagar - nuevo.porPagar)]] };
          W.rectAsiento = aj;
        }
        if (monto > 0) {
          const d = { empresa: e, mes: m + 1, fecha: fecha(m + 1, 14), dia: 14, tipo: "Comprobante de pago", sentido: "Interno", titulo: "Pago del IVA de " + MESES[m].toLowerCase() + (W.rect && e === "C" && m === 0 ? " (declaración rectificativa)" : ""),
            detalle: `Pago en TRIBU-CR del formulario 150 de ${MESES[m].toLowerCase()}: ${monto}.`, asiento: [["2-1-03", monto, 0], ["1-1-02", 0, monto]], registrar: true, hallazgo: null };
          const lista = docs.filter((x) => x.empresa === e && x.mes === m + 1);
          d.ref = `${e}-${LETRA[m + 1]}${String(lista.length + 1).padStart(2, "0")}`;
          docs.push(d);
        }
      }
      if (m === 0 && W.rectAsiento) { /* se aplica en febrero */ }
      if (m === 0) {
        // el ajuste de la rectificativa se registra en febrero (como documento interno)
        const a = W.rectAsiento;
        docs.push({ empresa: "C", mes: 1, fecha: fecha(1, 13), dia: 13, tipo: "Documento interno", sentido: "Interno", titulo: a.titulo, detalle: a.detalle, asiento: a.asiento, registrar: true, hallazgo: null, ref: "C-F" + String(docs.filter((x) => x.empresa === "C" && x.mes === 1).length + 1).padStart(2, "0") });
      }
    }
    W.final = saldos;
    // estados financieros del trimestre y cierre
    W.estados = {}; W.cierre = {};
    for (const e of ["S", "C", "R"]) {
      const s = saldos[e], v = (c) => s[c] || 0;
      const ingresos = CATALOGO.filter(([c, , t]) => t === "I").map(([c, n]) => [c, n, -v(c)]).filter((x) => x[2]);
      const gastos = CATALOGO.filter(([c, , t]) => t === "G").map(([c, n]) => [c, n, v(c)]).filter((x) => x[2]);
      const ingNetos = r2(ingresos.reduce((a, x) => a + x[2], 0)), costo = r2(v("5-1-01") + (e === "R" ? v("5-1-02") : 0));
      const gOper = gastos.filter(([c]) => c !== "5-1-01" && !(e === "R" && c === "5-1-02"));
      const totG = r2(gOper.reduce((a, x) => a + x[2], 0)), utilidad = r2(ingNetos - costo - totG);
      const activos = CATALOGO.filter(([c, , t]) => t === "A").map(([c, n]) => [c, n, v(c)]).filter((x) => x[2]);
      const pasivos = CATALOGO.filter(([c, , t]) => t === "P").map(([c, n]) => [c, n, -v(c)]).filter((x) => x[2]);
      const actC = r2(activos.filter(([c]) => c.startsWith("1-1")).reduce((a, x) => a + x[2], 0)), actNC = r2(activos.filter(([c]) => c.startsWith("1-2")).reduce((a, x) => a + x[2], 0));
      const totP = r2(pasivos.reduce((a, x) => a + x[2], 0)), cap = -v("3-1-01"), ua = -v("3-1-02"), patr = r2(cap + ua + utilidad);
      W.estados[e] = { ingresos, ingNetos, costo, utilBruta: r2(ingNetos - costo), gOper, totG, utilidad, activos, actC, actNC, totA: r2(actC + actNC), pasivos, totP, cap, ua, patr, totPP: r2(totP + patr) };
      const asiento = [];
      ingresos.forEach(([c, , x]) => asiento.push(x >= 0 ? [c, x, 0] : [c, 0, -x]));
      gastos.forEach(([c, , x]) => asiento.push([c, 0, x]));
      asiento.push(utilidad >= 0 ? ["3-1-03", 0, utilidad] : ["3-1-03", -utilidad, 0]);
      W.cierre[e] = { ref: e + "-CIERRE", asiento, post: (() => { const p = Object.assign({}, s); asiento.forEach(([c, d, h]) => (p[c] = r2((p[c] || 0) + d - h))); Object.keys(p).forEach((k) => { if (Math.abs(p[k]) < 0.005) delete p[k]; }); return p; })() };
    }
  }

  // formulario 150 (resumen simplificado para el curso)
  function declaracion(W, e, m, conTardias) {
    const ds = W.docs.filter((d) => d.empresa === e && d.registrar && d.lineas && (d.llegoTarde ? (conTardias && d.mesOriginal === m) : d.mes === m));
    let ventas = 0, debito = 0, compras = 0, credito = 0;
    for (const d of ds) {
      const signo = d.tipo === "Nota de crédito electrónica" ? -1 : 1;
      if (d.sentido === "Emitida") { ventas += signo * d.sub; debito += signo * d.iva; }
      else { compras += signo * d.sub; credito += signo * d.iva; }
    }
    ventas = r2(ventas); debito = r2(debito); compras = r2(compras); credito = r2(credito);
    return { ventas, debito, compras, credito, porPagar: r2(debito - credito) };
  }

  G.CONTA_MUNDO = { mundo, CATALOGO, CUENTA, MESES, LETRA, RTS, r2 };
})(typeof window !== "undefined" ? window : globalThis);

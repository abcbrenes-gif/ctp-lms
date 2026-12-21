/* Curso libre de Excel del CTP · 6 misiones con trabajos personalizados y revisión automática.
   Cada estudiante recibe una empresa y datos únicos a partir de su número de estudiante. */
(function (G) {
  "use strict";
  const S = G.XS;
  const IVA = 0.13;

  // ---------- azar con semilla ----------
  function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(est, parte) {
    let a = hash(est + ":" + parte);
    const r = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return { r, ent: (a, b) => a + Math.floor(r() * (b - a + 1)), uno: (arr) => arr[Math.floor(r() * arr.length)],
      mezcla: (arr) => { const x = arr.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; },
      entre: (a, b) => a + r() * (b - a) };
  }
  const codigo = (est, m) => (hash("ctp-excel|" + est + "|" + m).toString(36).toUpperCase() + hash(m + "|" + est).toString(36).toUpperCase()).slice(0, 8);
  const red = (x, p) => Math.round(x / p) * p;
  const r2 = (x) => Math.round(x * 100) / 100;
  const serial = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000);
  const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio"];
  const col = (x) => "₡" + Number(x).toLocaleString("es-CR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  // ---------- empresas ----------
  const GIROS = {
    "Cafetería": [["Café Volcán", "Café La Taza", "Cafetería Aroma"], [["Capuchino", 1200, 2200], ["Café negro", 800, 1400], ["Empanada de queso", 900, 1500], ["Queque de naranja", 1000, 1800], ["Sándwich de jamón", 1800, 3000], ["Batido de fresa", 1500, 2500], ["Té frío", 900, 1500], ["Galleta artesanal", 500, 900], ["Pinto con huevo", 2500, 3800], ["Croissant", 1100, 1900]]],
    "Ferretería": [["Ferretería El Tornillo", "Ferretería Don Beto", "Materiales La Unión"], [["Martillo", 4500, 8000], ["Caja de clavos", 1500, 2800], ["Cinta métrica", 2500, 4500], ["Brocha", 1800, 3200], ["Galón de pintura", 12000, 19000], ["Candado", 3500, 6500], ["Destornillador", 2000, 3800], ["Tubo PVC", 3000, 5200], ["Silicón", 2200, 3800], ["Lija", 300, 700]]],
    "Tienda de ropa": [["Barrio Wear", "Estilo Urbano", "La Percha"], [["Camiseta", 6000, 9500], ["Sudadera", 15000, 24000], ["Gorra", 5000, 8500], ["Jeans", 14000, 22000], ["Calcetines", 1500, 3000], ["Tenis", 25000, 42000], ["Pantaloneta", 7000, 11000], ["Chaqueta", 22000, 35000], ["Faja", 4000, 7000], ["Mochila", 12000, 19000]]],
    "Taller de bicicletas": [["Bici Ruta", "Pedal Tico", "Cleta Taller"], [["Neumático", 6000, 11000], ["Cámara de aire", 2000, 3800], ["Cadena", 5000, 9000], ["Frenos", 4500, 8000], ["Casco", 12000, 22000], ["Luz delantera", 4000, 7500], ["Ajuste general", 5000, 9000], ["Asiento", 7000, 12000], ["Pedales", 6000, 10000], ["Lubricante", 2500, 4500]]],
    "Panadería": [["Panadería La Espiga", "Pan del Barrio", "Horno de Leña"], [["Pan baguette", 700, 1200], ["Pan cuadrado", 1500, 2500], ["Rosquillas", 1000, 1800], ["Pan de coco", 800, 1400], ["Queque seco", 2500, 4500], ["Cangrejo", 600, 1100], ["Arepa", 700, 1200], ["Pan integral", 1800, 2800], ["Tosteles", 900, 1600], ["Galletas surtidas", 1200, 2200]]],
    "Venta de celulares": [["Cel Total", "Mundo Móvil", "Señal Plus"], [["Cargador", 5000, 9000], ["Protector de pantalla", 3000, 6000], ["Funda", 4000, 8000], ["Audífonos", 8000, 16000], ["Cable USB-C", 3000, 5500], ["Batería externa", 12000, 20000], ["Reparación de pantalla", 25000, 45000], ["Soporte para carro", 4500, 8000], ["Memoria 64 GB", 7000, 12000], ["Recarga", 1000, 5000]]],
    "Veterinaria": [["Veterinaria Patitas", "Clínica Huellitas", "Vet Amigo"], [["Consulta", 12000, 20000], ["Vacuna", 9000, 16000], ["Desparasitante", 4000, 8000], ["Baño", 8000, 14000], ["Corte de uñas", 3000, 5000], ["Saco de alimento", 15000, 28000], ["Collar", 4000, 8000], ["Juguete", 2500, 5000], ["Antipulgas", 7000, 13000], ["Shampoo", 4500, 8000]]],
    "Librería": [["Librería El Lápiz", "Papelería La Hoja", "Útiles Express"], [["Cuaderno", 1200, 2200], ["Lapicero", 300, 700], ["Calculadora", 6000, 12000], ["Juego de geometría", 2000, 3800], ["Resma de papel", 4500, 7500], ["Marcadores", 2500, 4500], ["Goma", 1000, 1800], ["Tijeras", 1200, 2200], ["Mochila escolar", 15000, 25000], ["Folder", 200, 500]]],
    "Salón de belleza": [["Salón Bella", "Estilo y Color", "Studio Glam"], [["Corte de cabello", 5000, 9000], ["Tinte", 15000, 28000], ["Manicure", 6000, 10000], ["Pedicure", 8000, 13000], ["Peinado", 7000, 12000], ["Cejas", 3000, 5500], ["Tratamiento capilar", 12000, 20000], ["Maquillaje", 10000, 18000], ["Shampoo profesional", 6000, 11000], ["Uñas acrílicas", 12000, 20000]]],
    "Soda": [["Soda La Tía", "Soda El Rincón", "Soda Mi Tierra"], [["Casado", 3000, 4500], ["Arroz con pollo", 2800, 4200], ["Gallo pinto", 2200, 3500], ["Refresco natural", 900, 1500], ["Olla de carne", 3500, 5000], ["Empanada", 800, 1300], ["Sopa negra", 2500, 3800], ["Chifrijo", 3000, 4500], ["Café", 700, 1200], ["Tamal", 1500, 2500]]],
    "Vivero": [["Vivero Verde", "Jardín Tico", "Plantas del Valle"], [["Orquídea", 8000, 15000], ["Suculenta", 2000, 4000], ["Helecho", 3500, 6500], ["Saco de abono", 4000, 7500], ["Maceta", 2500, 6000], ["Rosal", 5000, 9000], ["Árbol frutal", 9000, 18000], ["Semillas", 1000, 2000], ["Regadera", 4000, 7000], ["Tierra preparada", 3000, 5000]]],
    "Tienda de videojuegos": [["Game Zone", "Pixel Store", "Nivel Pro"], [["Control", 25000, 40000], ["Videojuego", 30000, 45000], ["Tarjeta de regalo", 10000, 25000], ["Audífonos gamer", 18000, 32000], ["Mouse", 9000, 18000], ["Teclado", 15000, 28000], ["Silla gamer", 90000, 150000], ["Alfombrilla", 5000, 9000], ["Cable HDMI", 4000, 7500], ["Funda de consola", 8000, 14000]]],
  };
  const NOMBRES = ["Ana Rojas", "Luis Mora", "Sofía Vargas", "Diego Solano", "Valeria Jiménez", "Carlos Quesada", "María Brenes", "José Araya", "Daniela Castro", "Pablo Chaves", "Laura Méndez", "Andrés Calderón", "Camila Ureña", "Kevin Salas", "Fernanda Porras", "Josué Villalobos", "Natalia Cordero", "Esteban Murillo"];
  const PROVINCIAS = ["San José", "Alajuela", "Cartago", "Heredia", "Guanacaste", "Puntarenas", "Limón"];

  function empresa(est) {
    const R = rng(est, "empresa");
    const giro = R.uno(Object.keys(GIROS).sort());
    const [nombres, cat] = GIROS[giro];
    const productos = R.mezcla(cat).slice(0, 8).map(([n, a, b], i) => ({ codigo: "P" + String(i + 1).padStart(2, "0"), nombre: n, precio: red(R.entre(a, b), b < 5000 ? 50 : b < 20000 ? 100 : 500) }));
    return { est, giro, nombre: R.uno(nombres), cedula: "3-101-" + R.ent(100000, 999999), productos };
  }

  // ---------- piezas comunes de los archivos ----------
  function libroBase(est, m, titulo, pasos) {
    const E = empresa(est), L = new XLibro("Curso libre de Excel CTP · " + est);
    const ins = L.hoja("Instrucciones");
    ins.set("A1", `Misión ${m} · ${titulo} — ${E.nombre}`, S.titulo);
    ins.set("A3", `Estudiante: ${est}    Empresa: ${E.nombre} (${E.giro})    Cédula jurídica: ${E.cedula}`);
    ins.set("A5", "Lo que tenés que hacer:", S.negrita);
    pasos.forEach((p, i) => ins.set("A" + (6 + i), p));
    const f = 7 + pasos.length;
    ins.set("A" + f, "Leyenda: celdas AMARILLAS = las llenás vos, con fórmulas. Celdas GRISES = datos de tu empresa, no las cambies.", S.nota);
    ins.set("A" + (f + 1), "Al terminar: guardá el archivo en Excel (o descargalo como .xlsx desde Google Sheets) y subilo en Aula Fácil. No cambies nombres de hojas ni la posición de las celdas.", S.nota);
    ins.ancho("A", 130);
    return { E, L };
  }
  function cierre(L, est, m) { const c = L.hoja("_ctrl", true); c.set("A1", codigo(est, m)); c.set("A2", String(est)); c.set("A3", m); L.activa = 0; return L; }
  function tablaProductos(L, E, conExist, R) {
    const h = L.hoja(conExist ? "Catálogo" : "Productos");
    h.set("A1", (conExist ? "Catálogo de " : "Productos de ") + E.nombre, S.titulo);
    h.fila(4, "A", conExist ? ["Código", "Producto", "Precio", "Existencias", "Valor en inventario"] : ["Código", "Producto", "Precio sin IVA"], S.cabecera);
    const exist = [];
    E.productos.forEach((p, i) => {
      const r = 5 + i; h.set("A" + r, p.codigo, S.dato).set("B" + r, p.nombre, S.dato).set("C" + r, p.precio, S.datoMon);
      if (conExist) { const e = R.ent(3, 40); exist.push(e); h.set("D" + r, e, S.dato); h.set("E" + r, null, S.entradaMon); }
    });
    h.ancho("A", 10).ancho("B", 26).ancho("C", 16).ancho("D", 13).ancho("E", 20);
    return { h, exist };
  }

  // ---------- revisión ----------
  const tieneF = (c) => c && c.f;
  const num = (v) => (typeof v === "number" ? v : v === null || v === undefined || v === "" ? null : Number(String(v).replace(/[₡\s,]/g, "")));
  function revisarCeldas(lect, hoja, lista, notas) {
    let ok = 0;
    for (const it of lista) {
      const c = lect.celda(hoja, it.ref);
      const pedirF = it.formula !== false;
      if (c.v === null || c.v === undefined || c.v === "") { notas.push(`${hoja}!${it.ref}: está vacía.`); continue; }
      if (pedirF && !tieneF(c)) { notas.push(`${hoja}!${it.ref}: tiene el resultado escrito a mano. Debe ser una fórmula.`); continue; }
      let bien;
      if (it.texto) bien = String(c.v).trim().toLowerCase() === String(it.esperado).trim().toLowerCase();
      else { const v = num(c.v); bien = v !== null && !isNaN(v) && Math.abs(v - it.esperado) <= (it.tol ?? 0.5); }
      if (bien) ok++;
      else notas.push(`${hoja}!${it.ref}: da ${it.texto ? "«" + c.v + "»" : it.pct ? (num(c.v) * 100).toFixed(1) + " %" : col(num(c.v) || 0)}, pero con tus datos debería dar ${it.texto ? "«" + it.esperado + "»" : it.pct ? (it.esperado * 100).toFixed(1) + " %" : col(it.esperado)}.`);
    }
    return { ok, total: lista.length };
  }
  const nivelDe = (ok, total) => (total === 0 ? 0 : ok === total ? 3 : ok / total >= 0.6 ? 2 : ok > 0 ? 1 : 0);
  const DESC = ["Menos del 60 % de los resultados correctos, o resultados escritos a mano.", "Entre el 60 % y el 99 % de los resultados correctos, o todo correcto con una mala práctica.", "Todos los resultados correctos, con fórmulas y buenas prácticas."];
  function indicador(cod, texto, nivel, evidencia, desc) { return { cod, texto, nivel, evidencia, desc: desc || DESC }; }
  function cerrarRevision(m, est, lect, inds, notas) {
    const alertas = [];
    const ctrl = lect.hojas["_ctrl"];
    const cod = ctrl ? ctrl.celdas["A1"] && ctrl.celdas["A1"].v : null;
    const dueno = ctrl ? ctrl.celdas["A2"] && ctrl.celdas["A2"].v : null;
    if (cod !== codigo(est, m)) alertas.push(ctrl ? `Este archivo se generó para otro estudiante (${dueno}). Descargá y resolvé tu propio archivo.` : "El archivo no es el que generó la plataforma para la misión (falta su código). Descargá tu archivo desde Aula Fácil.");
    const puntos = inds.reduce((s, i) => s + i.nivel, 0), total = inds.length * 3;
    return { mision: m, indicadores: inds, notas, alertas, puntos, total, nota: Math.round((puntos * 100) / total * 100) / 100, fecha: new Date().toISOString() };
  }

  // ======================= MISIONES =======================
  const M = [];

  // ---------- Misión 1 ----------
  M.push({
    n: 1, titulo: "Mi empresa en Excel", horas: 3,
    objetivo: "Organizar los datos de tu empresa y resumirlos con las primeras funciones.",
    lecciones: [
      ["Celdas, filas y fórmulas", "Toda fórmula empieza con <b>=</b>. Se escribe usando referencias a celdas, no números: <code>=C5*D5</code> multiplica lo que haya en C5 por D5. Si cambia un dato, el resultado cambia solo."],
      ["Copiar fórmulas", "Escribí la fórmula en la primera fila y arrastrá el cuadrito de la esquina hacia abajo. Excel ajusta las filas: <code>=C5*D5</code> pasa a <code>=C6*D6</code>."],
      ["Funciones básicas", "<code>=SUMA(E5:E12)</code> suma un rango. <code>=MAX()</code> y <code>=MIN()</code> dan el mayor y el menor; <code>=PROMEDIO()</code> el promedio; <code>=CONTARA()</code> cuenta celdas con texto; <code>=CONTAR.SI(rango;\"Heredia\")</code> cuenta las que cumplen una condición."],
      ["Datos entre hojas", "Para usar una celda de otra hoja: <code>=Catálogo!E5</code> o un rango <code>=SUMA(Catálogo!E5:E12)</code>. También podés escribir <code>=SUMA(</code> y hacer clic en la otra hoja."],
    ],
    guia: [["=C5*D5", "Multiplicar dos celdas"], ["SUMA", "Total de un rango"], ["MAX / MIN", "Mayor y menor valor"], ["PROMEDIO", "Promedio"], ["CONTARA", "Cuenta celdas con datos"], ["CONTAR.SI", "Cuenta las que cumplen una condición"]],
    datos(est) {
      const E = empresa(est), R = rng(est, "m1");
      const exist = E.productos.map(() => R.ent(3, 40));
      const nc = R.ent(10, 16), clientes = [];
      for (let i = 0; i < nc; i++) clientes.push({ nombre: R.uno(NOMBRES) + " " + String.fromCharCode(65 + i), tel: R.ent(6000, 8999) + "-" + R.ent(1000, 9999), fecha: serial(2026, R.ent(1, 12), R.ent(1, 28)), prov: R.uno(PROVINCIAS) });
      const provX = R.uno(clientes).prov;
      const precios = E.productos.map((p) => p.precio), valores = precios.map((p, i) => p * exist[i]);
      return { E, exist, clientes, provX, resp: { valores, cuenta: 8, max: Math.max(...precios), min: Math.min(...precios), prom: r2(precios.reduce((a, b) => a + b) / 8), total: valores.reduce((a, b) => a + b), nclientes: nc, nprov: clientes.filter((c) => c.prov === provX).length } };
    },
    generar(est) {
      const D = this.datos(est);
      const { E, L } = libroBase(est, 1, this.titulo, [
        "1. Hoja «Catálogo»: en la columna E calculá el valor en inventario de cada producto (precio × existencias).",
        "2. Hoja «Resumen»: completá cada celda amarilla con una función (CONTARA, MAX, MIN, PROMEDIO, SUMA y CONTAR.SI).",
        `3. En «Clientes de ${D.provX}» contá cuántos clientes son de esa provincia con CONTAR.SI.`,
        "4. Dale formato de moneda (₡) a los precios y montos, y ajustá el ancho de las columnas para que todo se lea."]);
      const c = L.hoja("Catálogo"); c.set("A1", "Catálogo de " + E.nombre, S.titulo); c.fila(4, "A", ["Código", "Producto", "Precio", "Existencias", "Valor en inventario"], S.cabecera);
      E.productos.forEach((p, i) => { const r = 5 + i; c.set("A" + r, p.codigo, S.dato).set("B" + r, p.nombre, S.dato).set("C" + r, p.precio, S.datoMon).set("D" + r, D.exist[i], S.dato).set("E" + r, null, S.entradaMon); });
      c.ancho("A", 10).ancho("B", 26).ancho("C", 16).ancho("D", 13).ancho("E", 20);
      const cl = L.hoja("Clientes"); cl.set("A1", "Clientes de " + E.nombre, S.titulo); cl.fila(4, "A", ["Cliente", "Teléfono", "Última compra", "Provincia"], S.cabecera);
      D.clientes.forEach((k, i) => { const r = 5 + i; cl.set("A" + r, k.nombre, S.dato).set("B" + r, k.tel, S.dato).set("C" + r, k.fecha, S.datoFecha).set("D" + r, k.prov, S.dato); });
      cl.ancho("A", 26).ancho("B", 13).ancho("C", 15).ancho("D", 14);
      const rs = L.hoja("Resumen"); rs.set("A1", "Resumen de " + E.nombre, S.titulo); rs.fila(3, "B", ["Dato", "Resultado"], S.cabecera);
      [["Cantidad de productos", S.entrada], ["Precio más alto", S.entradaMon], ["Precio más bajo", S.entradaMon], ["Precio promedio", S.entradaMon], ["Valor total del inventario", S.entradaMon], ["Cantidad de clientes", S.entrada], ["Clientes de " + D.provX, S.entrada]].forEach(([t, s], i) => { rs.set("B" + (4 + i), t, S.dato); rs.set("C" + (4 + i), null, s); });
      rs.ancho("B", 30).ancho("C", 20);
      return { libro: cierre(L, est, 1), E };
    },
    revisar(lect, est) {
      const R = this.datos(est).resp, notas = [], inds = [];
      const a = revisarCeldas(lect, "Catálogo", R.valores.map((v, i) => ({ ref: "E" + (5 + i), esperado: v })), notas);
      inds.push(indicador("I1", "Calcula el valor del inventario de cada producto con fórmulas de multiplicación.", nivelDe(a.ok, a.total), `${a.ok} de ${a.total} correctos`));
      const b = revisarCeldas(lect, "Resumen", [{ ref: "C4", esperado: 8 }, { ref: "C5", esperado: R.max }, { ref: "C6", esperado: R.min }, { ref: "C7", esperado: R.prom, tol: 1 }], notas);
      inds.push(indicador("I2", "Aplica funciones estadísticas básicas (CONTARA, MAX, MIN y PROMEDIO) al catálogo de su empresa.", nivelDe(b.ok, b.total), `${b.ok} de ${b.total} correctos`));
      const c = revisarCeldas(lect, "Resumen", [{ ref: "C8", esperado: R.total }, { ref: "C9", esperado: R.nclientes }, { ref: "C10", esperado: R.nprov }], notas);
      inds.push(indicador("I3", "Resume la información de inventario y clientes con SUMA, CONTARA y CONTAR.SI.", nivelDe(c.ok, c.total), `${c.ok} de ${c.total} correctos`));
      return cerrarRevision(1, est, lect, inds, notas);
    },
  });

  // ---------- Misión 2 ----------
  const RETOS2 = [
    ["Unidades totales vendidas en la factura (suma de cantidades).", (d) => d.lineas.reduce((s, l) => s + l.cant, 0)],
    ["Precio unitario más alto de la factura.", (d) => Math.max(...d.lineas.map((l) => l.precio))],
    ["Cantidad de líneas con 3 unidades o más (usá CONTAR.SI).", (d) => d.lineas.filter((l) => l.cant >= 3).length],
    ["Ahorro si el cliente paga en efectivo con un 2 % adicional sobre el total.", (d) => r2(d.total * 0.02)],
  ];
  M.push({
    n: 2, titulo: "Factura con IVA", horas: 3,
    objetivo: "Construir una factura que calcula sola el descuento, el IVA y el total.",
    lecciones: [
      ["Referencia absoluta ($)", "Si una fórmula usa una celda fija, como la tasa del IVA, poné signos de dólar: <code>Parámetros!$B$3</code>. Así no se corre al copiar la fórmula. Tecla rápida: F4."],
      ["Buscar el precio de un producto", "<code>=BUSCARV(A8;Productos!$A$5:$C$12;3;FALSO)</code> busca el código de A8 en la tabla y devuelve la 3.ª columna (el precio). También sirve <code>=INDICE(...;COINCIDIR(...))</code> o <code>=BUSCARX()</code>."],
      ["Decidir con SI", "<code>=SI(E15&gt;=Parámetros!$B$4;E15*Parámetros!$B$5;0)</code>: si el subtotal llega al umbral, aplica el descuento; si no, da 0."],
      ["El IVA en Costa Rica", "La tarifa general del IVA es 13 %. Se calcula sobre el monto ya rebajado: <code>=(Subtotal−Descuento)*Tasa</code>. El total es subtotal − descuento + IVA."],
    ],
    guia: [["BUSCARV", "Buscar un dato en una tabla"], ["$A$1", "Referencia absoluta"], ["SI", "Decidir entre dos resultados"], ["SUMA", "Subtotal"], ["MAX / CONTAR.SI", "Para el reto"]],
    datos(est) {
      const E = empresa(est), R = rng(est, "m2");
      const lineas = R.mezcla(E.productos).slice(0, 6).map((p) => ({ codigo: p.codigo, precio: p.precio, cant: R.ent(1, 6) }));
      const importes = lineas.map((l) => l.precio * l.cant), sub = importes.reduce((a, b) => a + b);
      const umbral = red(sub * R.entre(0.6, 1.3), 5000), pct = R.uno([0.03, 0.05, 0.07, 0.1]);
      const desc = sub >= umbral ? r2(sub * pct) : 0, iva = r2((sub - desc) * IVA), total = r2(sub - desc + iva);
      const d = { E, lineas, umbral, pct, cliente: R.uno(NOMBRES), factura: "FA-" + R.ent(1000, 9999) };
      const ri = R.ent(0, RETOS2.length - 1);
      Object.assign(d, { total, reto: RETOS2[ri][0] });
      d.resp = { precios: lineas.map((l) => l.precio), importes, sub, desc, iva, total, reto: RETOS2[ri][1]({ lineas, total }) };
      return d;
    },
    generar(est) {
      const D = this.datos(est);
      const { E, L } = libroBase(est, 2, this.titulo, [
        "1. Hoja «Factura», columna D: buscá el precio de cada producto en «Productos» (BUSCARV, INDICE+COINCIDIR o BUSCARX).",
        "2. Columna E: importe = cantidad × precio.",
        "3. Subtotal (E15): suma de los importes.",
        "4. Descuento (E16): con la función SI. Si el subtotal es igual o mayor que el umbral de «Parámetros», aplicá el porcentaje; si no, 0.",
        "5. IVA (E17): 13 % sobre (subtotal − descuento). Usá la tasa de «Parámetros» con referencia absoluta ($B$3).",
        "6. Total (E18): subtotal − descuento + IVA.",
        "7. Reto (E21): " + D.reto]);
      tablaProductos(L, E, false);
      const pa = L.hoja("Parámetros"); pa.set("A1", "Parámetros", S.titulo);
      pa.set("A3", "Tasa de IVA", S.negrita).set("B3", IVA, S.datoPct).set("A4", "Umbral para descuento", S.negrita).set("B4", D.umbral, S.datoMon).set("A5", "Porcentaje de descuento", S.negrita).set("B5", D.pct, S.datoPct);
      pa.set("A7", "Tarifa general del IVA en Costa Rica: 13 % (Ley 9635).", S.nota); pa.ancho("A", 28).ancho("B", 16);
      const fa = L.hoja("Factura"); fa.set("A1", E.nombre, S.titulo).set("A2", "Cédula jurídica " + E.cedula + " · " + E.giro, S.nota);
      fa.set("A4", "Factura N.°", S.negrita).set("B4", D.factura).set("A5", "Cliente", S.negrita).set("B5", D.cliente);
      fa.fila(7, "A", ["Código", "Producto", "Cantidad", "Precio unitario", "Importe"], S.cabecera);
      D.lineas.forEach((l, i) => { const r = 8 + i; fa.set("A" + r, l.codigo, S.dato); fa.f("B" + r, `IFERROR(INDEX(Productos!$B$5:$B$12,MATCH(A${r},Productos!$A$5:$A$12,0)),"")`, S.dato); fa.set("C" + r, l.cant, S.dato).set("D" + r, null, S.entradaMon).set("E" + r, null, S.entradaMon); });
      ["Subtotal", "Descuento", "IVA (13 %)", "Total"].forEach((t, i) => { fa.set("D" + (15 + i), t, S.negrita); fa.set("E" + (15 + i), null, S.entradaMon); });
      fa.set("A21", "Reto:", S.negrita).set("B21", D.reto, S.nota).set("E21", null, S.entrada);
      fa.ancho("A", 14).ancho("B", 28).ancho("C", 11).ancho("D", 18).ancho("E", 18);
      return { libro: cierre(L, est, 2), E };
    },
    revisar(lect, est) {
      const R = this.datos(est).resp, notas = [], inds = [];
      const a = revisarCeldas(lect, "Factura", [...R.precios.map((v, i) => ({ ref: "D" + (8 + i), esperado: v })), ...R.importes.map((v, i) => ({ ref: "E" + (8 + i), esperado: v }))], notas);
      inds.push(indicador("I1", "Obtiene precios e importes con funciones de búsqueda y fórmulas.", nivelDe(a.ok, a.total), `${a.ok} de ${a.total} correctos`));
      const b = revisarCeldas(lect, "Factura", [{ ref: "E15", esperado: R.sub }, { ref: "E16", esperado: R.desc }], notas);
      let nb = nivelDe(b.ok, b.total); const f16 = String(lect.celda("Factura", "E16").f || "").toUpperCase();
      if (nb === 3 && !/\bIF\(/.test(f16)) { nb = 2; notas.push("Factura!E16: el descuento debe decidirse con la función SI, para que cambie solo si cambia el subtotal."); }
      inds.push(indicador("I2", "Aplica el descuento según el monto de la compra con la función SI.", nb, `${b.ok} de ${b.total} correctos`));
      const c = revisarCeldas(lect, "Factura", [{ ref: "E17", esperado: R.iva, tol: 1 }, { ref: "E18", esperado: R.total, tol: 1 }], notas);
      let nc = nivelDe(c.ok, c.total); const f17 = String(lect.celda("Factura", "E17").f || "");
      if (/0[.,]13|13\s*%/.test(f17)) { if (nc === 3) nc = 2; notas.push("Factura!E17: la tasa del IVA está escrita dentro de la fórmula. Usá la celda de «Parámetros» con referencia absoluta ($B$3)."); }
      else if (/Par/.test(f17) && !/\$/.test(f17)) { if (nc === 3) nc = 2; notas.push("Factura!E17: usás la tasa de «Parámetros» sin $. Al copiar la fórmula se correría."); }
      inds.push(indicador("I3", "Calcula el IVA y el total con referencia absoluta a la tarifa vigente.", nc, `${c.ok} de ${c.total} correctos`));
      const d = revisarCeldas(lect, "Factura", [{ ref: "E21", esperado: R.reto, tol: 0.5 }], notas);
      inds.push(indicador("I4", "Resuelve el reto asignado con una función adecuada.", d.ok ? 3 : lect.celda("Factura", "E21").v != null ? 1 : 0, d.ok ? "Correcto" : "Incorrecto o vacío"));
      return cerrarRevision(2, est, lect, inds, notas);
    },
  });

  // ---------- Misión 3 ----------
  M.push({
    n: 3, titulo: "Inventario y planilla", horas: 3,
    objetivo: "Llevar el saldo de inventario con alertas y calcular una planilla buscando datos por código.",
    lecciones: [
      ["Saldo acumulado", "El saldo de cada fila es el saldo anterior + entradas − salidas: <code>=E8+C9-D9</code>. La primera fila usa el saldo inicial: <code>=$C$5+C8-D8</code>."],
      ["Alertas con SI", "<code>=SI(E8&lt;$C$4;\"Reponer\";\"OK\")</code> escribe «Reponer» si el saldo baja del mínimo. Con formato condicional podés pintarla de rojo."],
      ["Buscar datos del empleado", "<code>=BUSCARV(A6;Empleados!$A$5:$D$8;2;FALSO)</code> trae el nombre (columna 2) y con 4 la tarifa por hora. Si el código no existe, <code>SI.ERROR()</code> evita el #N/A."],
      ["Deducciones", "Salario bruto = horas × tarifa. La deducción usa el porcentaje de «Parámetros» con $: <code>=E6*Parámetros!$B$3</code>. Neto = bruto − deducción."],
    ],
    guia: [["Saldo", "=anterior + entrada − salida"], ["SI", "Reponer / OK"], ["BUSCARV", "Nombre y tarifa por código"], ["SI.ERROR", "Evitar #N/A"], ["$B$3", "Porcentaje fijo"]],
    datos(est) {
      const E = empresa(est), R = rng(est, "m3");
      const prod = R.uno(E.productos), min = R.ent(8, 15), ini = R.ent(15, 30);
      const movs = []; let saldo = ini;
      for (let i = 0; i < 10; i++) {
        let entrada = 0, salida = 0;
        if (saldo < min + 3 || R.r() < 0.3) entrada = R.ent(10, 25); else salida = R.ent(2, Math.max(2, Math.min(9, saldo - 1)));
        saldo = saldo + entrada - salida; movs.push({ fecha: serial(2027, 2, 1 + i * 2), entrada, salida, saldo, estado: saldo < min ? "Reponer" : "OK" });
      }
      const puestos = ["Cajero", "Bodeguero", "Vendedor", "Asistente", "Repartidor", "Atención al cliente"];
      const emps = R.mezcla(NOMBRES).slice(0, 4).map((n, i) => ({ codigo: "E0" + (i + 1), nombre: n, puesto: R.uno(puestos), tarifa: red(R.entre(1800, 3500), 50) }));
      const orden = R.mezcla(emps).map((e) => ({ ...e, horas: R.ent(40, 56) }));
      const ded = 0.1067;
      const pla = orden.map((e) => { const b = e.horas * e.tarifa, d = r2(b * ded); return { ...e, bruto: b, ded: d, neto: r2(b - d) }; });
      return { E, prod, min, ini, movs, emps, pla, ded };
    },
    generar(est) {
      const D = this.datos(est);
      const { E, L } = libroBase(est, 3, this.titulo, [
        `1. Hoja «Kárdex» (${D.prod.nombre}): en la columna E calculá el saldo de cada movimiento (saldo anterior + entrada − salida).`,
        "2. Columna F: con la función SI escribí «Reponer» si el saldo es menor que el mínimo, o «OK» si no.",
        "3. Hoja «Planilla»: buscá el nombre (B) y la tarifa por hora (D) de cada empleado por su código en «Empleados».",
        "4. Salario bruto (E) = horas × tarifa. Deducción (F) = bruto × porcentaje de «Parámetros» con $B$3. Neto (G) = bruto − deducción."]);
      const k = L.hoja("Kárdex"); k.set("A1", "Kárdex · " + D.prod.nombre + " (" + D.prod.codigo + ")", S.titulo);
      k.set("A4", "Stock mínimo", S.negrita).set("C4", D.min, S.dato).set("A5", "Saldo inicial", S.negrita).set("C5", D.ini, S.dato);
      k.fila(7, "A", ["Fecha", "Detalle", "Entrada", "Salida", "Saldo", "Estado"], S.cabecera);
      D.movs.forEach((m, i) => { const r = 8 + i; k.set("A" + r, m.fecha, S.datoFecha).set("B" + r, m.entrada ? "Compra" : "Venta", S.dato).set("C" + r, m.entrada, S.dato).set("D" + r, m.salida, S.dato).set("E" + r, null, S.entrada).set("F" + r, null, S.entradaTxt); });
      k.ancho("A", 13).ancho("B", 12).ancho("C", 10).ancho("D", 10).ancho("E", 10).ancho("F", 12);
      const em = L.hoja("Empleados"); em.set("A1", "Empleados de " + E.nombre, S.titulo); em.fila(4, "A", ["Código", "Nombre", "Puesto", "Tarifa por hora"], S.cabecera);
      D.emps.forEach((e, i) => { const r = 5 + i; em.set("A" + r, e.codigo, S.dato).set("B" + r, e.nombre, S.dato).set("C" + r, e.puesto, S.dato).set("D" + r, e.tarifa, S.datoMon); });
      em.ancho("A", 10).ancho("B", 24).ancho("C", 20).ancho("D", 16);
      const pa = L.hoja("Parámetros"); pa.set("A1", "Parámetros", S.titulo).set("A3", "Deducción del trabajador (dato del ejercicio)", S.negrita).set("B3", D.ded, S.datoPct).ancho("A", 44).ancho("B", 12);
      const pl = L.hoja("Planilla"); pl.set("A1", "Planilla de febrero · " + E.nombre, S.titulo);
      pl.fila(5, "A", ["Código", "Nombre", "Horas", "Tarifa", "Salario bruto", "Deducción", "Neto a pagar"], S.cabecera);
      D.pla.forEach((e, i) => { const r = 6 + i; pl.set("A" + r, e.codigo, S.dato).set("B" + r, null, S.entradaTxt).set("C" + r, e.horas, S.dato).set("D" + r, null, S.entradaMon).set("E" + r, null, S.entradaMon).set("F" + r, null, S.entradaMon).set("G" + r, null, S.entradaMon); });
      pl.ancho("A", 10).ancho("B", 24).ancho("C", 8).ancho("D", 14).ancho("E", 16).ancho("F", 14).ancho("G", 16);
      return { libro: cierre(L, est, 3), E };
    },
    revisar(lect, est) {
      const D = this.datos(est), notas = [], inds = [];
      const a = revisarCeldas(lect, "Kárdex", D.movs.map((m, i) => ({ ref: "E" + (8 + i), esperado: m.saldo })), notas);
      inds.push(indicador("I1", "Calcula el saldo del kárdex con fórmulas que acumulan entradas y salidas.", nivelDe(a.ok, a.total), `${a.ok} de ${a.total} correctos`));
      const b = revisarCeldas(lect, "Kárdex", D.movs.map((m, i) => ({ ref: "F" + (8 + i), esperado: m.estado, texto: true })), notas);
      let nb = nivelDe(b.ok, b.total);
      if (nb === 3 && !/\bIF\(/.test(String(lect.celda("Kárdex", "F8").f || "").toUpperCase())) { nb = 2; notas.push("Kárdex!F8: la alerta debe hacerse con la función SI."); }
      inds.push(indicador("I2", "Genera alertas de reposición con la función SI según el stock mínimo.", nb, `${b.ok} de ${b.total} correctas`));
      const c = revisarCeldas(lect, "Planilla", [...D.pla.map((e, i) => ({ ref: "B" + (6 + i), esperado: e.nombre, texto: true })), ...D.pla.map((e, i) => ({ ref: "D" + (6 + i), esperado: e.tarifa }))], notas);
      inds.push(indicador("I3", "Busca los datos de cada empleado por su código con una función de búsqueda.", nivelDe(c.ok, c.total), `${c.ok} de ${c.total} correctos`));
      const d = revisarCeldas(lect, "Planilla", D.pla.flatMap((e, i) => [{ ref: "E" + (6 + i), esperado: e.bruto }, { ref: "F" + (6 + i), esperado: e.ded, tol: 1 }, { ref: "G" + (6 + i), esperado: e.neto, tol: 1 }]), notas);
      let nd = nivelDe(d.ok, d.total); const f = String(lect.celda("Planilla", "F6").f || "");
      if (/0[.,]10|10[.,]67/.test(f)) { if (nd === 3) nd = 2; notas.push("Planilla!F6: el porcentaje está escrito dentro de la fórmula. Usá Parámetros!$B$3."); }
      inds.push(indicador("I4", "Calcula salario bruto, deducción y neto con referencia absoluta al parámetro.", nd, `${d.ok} de ${d.total} correctos`));
      return cerrarRevision(3, est, lect, inds, notas);
    },
  });

  // ---------- Misión 4 ----------
  const CATS = ["Compras", "Salarios", "Servicios", "Alquiler"];
  M.push({
    n: 4, titulo: "Ingresos, gastos y resultado", horas: 3,
    objetivo: "Resumir seis meses de movimientos y armar el estado de resultados enlazado.",
    lecciones: [
      ["Sumar con condiciones", "<code>=SUMAR.SI.CONJUNTO(Registro!$E$5:$E$52;Registro!$B$5:$B$52;B6;Registro!$C$5:$C$52;\"Ingreso\")</code> suma los montos del mes de B6 que son ingresos. Los rangos van con $ para poder copiar la fórmula."],
      ["Gastos por categoría", "Igual, pero con la categoría: <code>=SUMAR.SI(Registro!$D$5:$D$52;A16;Registro!$E$5:$E$52)</code>."],
      ["Estado de resultados", "Ventas − Costo de ventas (compras) = Utilidad bruta. Utilidad bruta − Gastos de operación (salarios, servicios, alquiler) = Utilidad neta."],
      ["Enlazar hojas", "El estado de resultados no lleva números escritos: cada línea toma su valor de «Resumen», por ejemplo <code>=Resumen!C12</code>. Si cambia un movimiento, todo se actualiza."],
    ],
    guia: [["SUMAR.SI.CONJUNTO", "Suma con varias condiciones"], ["SUMAR.SI", "Suma con una condición"], ["=Hoja!Celda", "Traer un dato de otra hoja"], ["Utilidad", "Ingresos − gastos"]],
    datos(est) {
      const E = empresa(est), R = rng(est, "m4"), movs = [];
      for (let i = 0; i < 48; i++) {
        const mes = 1 + (i % 6), ing = R.r() < 0.45;
        const cat = ing ? "Ventas" : R.uno(CATS);
        const monto = ing ? red(R.entre(150000, 900000), 500) : red(cat === "Compras" ? R.entre(80000, 400000) : cat === "Salarios" ? R.entre(150000, 350000) : cat === "Alquiler" ? R.entre(120000, 250000) : R.entre(15000, 80000), 500);
        movs.push({ fecha: serial(2027, mes, R.ent(1, 28)), mes, tipo: ing ? "Ingreso" : "Gasto", cat, monto });
      }
      movs.sort((a, b) => a.fecha - b.fecha);
      const meses = [1, 2, 3, 4, 5, 6].map((m) => { const i = movs.filter((x) => x.mes === m && x.tipo === "Ingreso").reduce((s, x) => s + x.monto, 0), g = movs.filter((x) => x.mes === m && x.tipo === "Gasto").reduce((s, x) => s + x.monto, 0); return { i, g, u: i - g }; });
      const cats = CATS.map((c) => movs.filter((x) => x.cat === c).reduce((s, x) => s + x.monto, 0));
      const ti = meses.reduce((s, x) => s + x.i, 0), tg = meses.reduce((s, x) => s + x.g, 0);
      const er = { ventas: ti, costo: cats[0], bruta: ti - cats[0], oper: cats[1] + cats[2] + cats[3], neta: ti - tg };
      return { E, movs, meses, cats, ti, tg, er };
    },
    generar(est) {
      const D = this.datos(est);
      const { E, L } = libroBase(est, 4, this.titulo, [
        "1. Hoja «Resumen»: para cada mes calculá ingresos (C), gastos (D) y utilidad (E) con SUMAR.SI.CONJUNTO sobre «Registro».",
        "2. Fila 12: totales del semestre.",
        "3. Tabla de gastos por categoría (B16:B19) con SUMAR.SI.",
        "4. Hoja «Estado de resultados»: cada línea debe tomar su valor de las otras hojas, sin escribir números."]);
      const rg = L.hoja("Registro"); rg.set("A1", "Registro de ingresos y gastos · " + E.nombre, S.titulo);
      rg.fila(4, "A", ["Fecha", "Mes", "Tipo", "Categoría", "Monto"], S.cabecera);
      D.movs.forEach((m, i) => { const r = 5 + i; rg.set("A" + r, m.fecha, S.datoFecha).set("B" + r, m.mes, S.dato).set("C" + r, m.tipo, S.dato).set("D" + r, m.cat, S.dato).set("E" + r, m.monto, S.datoMon); });
      rg.ancho("A", 13).ancho("B", 6).ancho("C", 10).ancho("D", 13).ancho("E", 16);
      const rs = L.hoja("Resumen"); rs.set("A1", "Resumen del semestre", S.titulo);
      rs.fila(5, "A", ["Mes", "N.°", "Ingresos", "Gastos", "Utilidad"], S.cabecera);
      MESES.forEach((m, i) => { const r = 6 + i; rs.set("A" + r, m, S.dato).set("B" + r, i + 1, S.dato).set("C" + r, null, S.entradaMon).set("D" + r, null, S.entradaMon).set("E" + r, null, S.entradaMon); });
      rs.set("A12", "Total", S.negrita).set("C12", null, S.entradaMon).set("D12", null, S.entradaMon).set("E12", null, S.entradaMon);
      rs.fila(15, "A", ["Categoría de gasto", "Total"], S.cabecera);
      CATS.forEach((c, i) => rs.set("A" + (16 + i), c, S.dato).set("B" + (16 + i), null, S.entradaMon));
      rs.ancho("A", 20).ancho("B", 16).ancho("C", 16).ancho("D", 16).ancho("E", 16);
      const er = L.hoja("Estado de resultados"); er.set("A1", E.nombre, S.titulo).set("A2", "Estado de resultados de enero a junio de 2027", S.nota);
      ["Ventas", "Costo de ventas (compras)", "Utilidad bruta", "Gastos de operación", "Utilidad neta"].forEach((t, i) => er.set("A" + (5 + i), t, i === 4 ? S.negrita : S.dato).set("B" + (5 + i), null, S.entradaMon));
      er.ancho("A", 30).ancho("B", 18);
      return { libro: cierre(L, est, 4), E };
    },
    revisar(lect, est) {
      const D = this.datos(est), notas = [], inds = [];
      const items = [];
      D.meses.forEach((m, i) => items.push({ ref: "C" + (6 + i), esperado: m.i }, { ref: "D" + (6 + i), esperado: m.g }, { ref: "E" + (6 + i), esperado: m.u }));
      items.push({ ref: "C12", esperado: D.ti }, { ref: "D12", esperado: D.tg }, { ref: "E12", esperado: D.ti - D.tg });
      const a = revisarCeldas(lect, "Resumen", items, notas);
      inds.push(indicador("I1", "Suma ingresos y gastos por mes con sumas condicionales.", nivelDe(a.ok, a.total), `${a.ok} de ${a.total} correctos`));
      const b = revisarCeldas(lect, "Resumen", D.cats.map((v, i) => ({ ref: "B" + (16 + i), esperado: v })), notas);
      inds.push(indicador("I2", "Clasifica los gastos por categoría con sumas condicionales.", nivelDe(b.ok, b.total), `${b.ok} de ${b.total} correctos`));
      const c = revisarCeldas(lect, "Estado de resultados", [{ ref: "B5", esperado: D.er.ventas }, { ref: "B6", esperado: D.er.costo }, { ref: "B7", esperado: D.er.bruta }, { ref: "B8", esperado: D.er.oper }, { ref: "B9", esperado: D.er.neta }], notas);
      let nc = nivelDe(c.ok, c.total);
      if (nc === 3 && !["B5", "B6", "B8"].every((r) => /!/.test(String(lect.celda("Estado de resultados", r).f || "")))) { nc = 2; notas.push("Estado de resultados: ventas, costo y gastos de operación deben tomarse de otra hoja (por ejemplo =Resumen!C12)."); }
      inds.push(indicador("I3", "Elabora el estado de resultados enlazado a los registros de su empresa.", nc, `${c.ok} de ${c.total} correctos`));
      return cerrarRevision(4, est, lect, inds, notas);
    },
  });

  // ---------- Misión 5 ----------
  M.push({
    n: 5, titulo: "Ventas que cuentan historias", horas: 3,
    objetivo: "Analizar 60 ventas con tabla dinámica, indicadores y gráficos.",
    lecciones: [
      ["Tabla dinámica", "Seleccioná la tabla de «Ventas» → Insertar → Tabla dinámica. Arrastrá «Producto» a filas y «Cantidad» y «Total» a valores. En segundos tenés el resumen por producto."],
      ["Sumas condicionales", "Si preferís fórmulas: <code>=SUMAR.SI(Ventas!$D$5:$D$64;A6;Ventas!$G$5:$G$64)</code> da el monto vendido del producto de A6."],
      ["Indicadores", "Venta promedio: <code>=PROMEDIO()</code> de la columna Total. Ventas mayores a un monto: <code>=CONTAR.SI(rango;\"&gt;50000\")</code>. El producto líder es el de mayor monto."],
      ["Gráficos", "Seleccioná los datos → Insertar → Gráfico. Usá columnas para comparar productos y líneas para ver los meses. Poné título a cada gráfico."],
    ],
    guia: [["Tabla dinámica", "Resumir sin fórmulas"], ["SUMAR.SI", "Total por producto"], ["PROMEDIO", "Venta promedio"], ["CONTAR.SI", "Contar con condición"], ["Gráfico", "Insertar → Gráfico"]],
    datos(est) {
      const E = empresa(est), R = rng(est, "m5"), ventas = [];
      for (let i = 0; i < 60; i++) { const p = R.uno(E.productos), mes = R.ent(1, 6), cant = R.ent(1, 8); ventas.push({ n: i + 1, fecha: serial(2027, mes, R.ent(1, 28)), mes, prod: p.nombre, cant, precio: p.precio, total: cant * p.precio }); }
      ventas.sort((a, b) => a.fecha - b.fecha).forEach((v, i) => (v.n = i + 1));
      const porProd = E.productos.map((p) => ({ nombre: p.nombre, u: ventas.filter((v) => v.prod === p.nombre).reduce((s, v) => s + v.cant, 0), m: ventas.filter((v) => v.prod === p.nombre).reduce((s, v) => s + v.total, 0) }));
      const lider = porProd.slice().sort((a, b) => b.m - a.m)[0].nombre;
      const porMes = [1, 2, 3, 4, 5, 6].map((m) => ventas.filter((v) => v.mes === m).reduce((s, v) => s + v.total, 0));
      const mesTop = porMes.indexOf(Math.max(...porMes)) + 1;
      const prom = r2(ventas.reduce((s, v) => s + v.total, 0) / 60);
      const umbral = red(prom * R.entre(0.8, 1.4), 1000), mayores = ventas.filter((v) => v.total > umbral).length;
      return { E, ventas, porProd, lider, mesTop, prom, umbral, mayores };
    },
    generar(est) {
      const D = this.datos(est);
      const { E, L } = libroBase(est, 5, this.titulo, [
        "1. Hoja «Análisis»: unidades (B) y monto vendido (C) de cada producto. Podés usar una tabla dinámica o SUMAR.SI.",
        "2. F6: nombre del producto con mayor monto vendido. F7: número del mes con más ventas (1 a 6). F8: venta promedio.",
        `3. F9: cantidad de ventas mayores a ${col(D.umbral)} (CONTAR.SI).`,
        "4. Creá al menos 2 gráficos: uno por producto y otro por mes. Ponele título a cada uno."]);
      const v = L.hoja("Ventas"); v.set("A1", "Ventas de enero a junio · " + E.nombre, S.titulo);
      v.fila(4, "A", ["N.°", "Fecha", "Mes", "Producto", "Cantidad", "Precio", "Total"], S.cabecera);
      D.ventas.forEach((x, i) => { const r = 5 + i; v.set("A" + r, x.n, S.dato).set("B" + r, x.fecha, S.datoFecha).set("C" + r, x.mes, S.dato).set("D" + r, x.prod, S.dato).set("E" + r, x.cant, S.dato).set("F" + r, x.precio, S.datoMon).set("G" + r, x.total, S.datoMon); });
      v.ancho("A", 6).ancho("B", 13).ancho("C", 6).ancho("D", 24).ancho("E", 10).ancho("F", 14).ancho("G", 16);
      const a = L.hoja("Análisis"); a.set("A1", "Análisis de ventas", S.titulo);
      a.fila(5, "A", ["Producto", "Unidades", "Monto vendido"], S.cabecera);
      D.porProd.forEach((p, i) => a.set("A" + (6 + i), p.nombre, S.dato).set("B" + (6 + i), null, S.entrada).set("C" + (6 + i), null, S.entradaMon));
      a.fila(5, "E", ["Indicador", "Resultado"], S.cabecera);
      [["Producto con mayor monto", S.entradaTxt], ["Mes con más ventas (1 a 6)", S.entrada], ["Venta promedio", S.entradaMon], ["Ventas mayores a " + col(D.umbral), S.entrada]].forEach(([t, s], i) => a.set("E" + (6 + i), t, S.dato).set("F" + (6 + i), null, s));
      a.ancho("A", 24).ancho("B", 11).ancho("C", 16).ancho("E", 30).ancho("F", 22);
      return { libro: cierre(L, est, 5), E };
    },
    revisar(lect, est) {
      const D = this.datos(est), notas = [], inds = [];
      const a = revisarCeldas(lect, "Análisis", D.porProd.flatMap((p, i) => [{ ref: "B" + (6 + i), esperado: p.u, formula: false }, { ref: "C" + (6 + i), esperado: p.m, formula: false }]), notas);
      inds.push(indicador("I1", "Resume unidades y montos por producto con tabla dinámica o sumas condicionales.", nivelDe(a.ok, a.total), `${a.ok} de ${a.total} correctos`));
      const b = revisarCeldas(lect, "Análisis", [{ ref: "F6", esperado: D.lider, texto: true, formula: false }, { ref: "F7", esperado: D.mesTop, formula: false }, { ref: "F8", esperado: D.prom, tol: 1 }], notas);
      inds.push(indicador("I2", "Obtiene los indicadores de ventas: producto líder, mes con más ventas y venta promedio.", nivelDe(b.ok, b.total), `${b.ok} de ${b.total} correctos`));
      const c = revisarCeldas(lect, "Análisis", [{ ref: "F9", esperado: D.mayores }], notas);
      inds.push(indicador("I3", "Cuenta las ventas que cumplen una condición con CONTAR.SI.", c.ok ? 3 : lect.celda("Análisis", "F9").v != null ? 1 : 0, c.ok ? "Correcto" : "Incorrecto o vacío"));
      const g = lect.graficos;
      if (g < 2) notas.push(`Gráficos: encontré ${g}. Se piden al menos 2 (por producto y por mes).`);
      inds.push(indicador("I4", "Representa la información de ventas con al menos dos gráficos.", g >= 2 ? 3 : g === 1 ? 2 : 0, `${g} gráfico(s)`, ["Sin gráficos.", "Un gráfico.", "Dos o más gráficos."]));
      return cerrarRevision(5, est, lect, inds, notas);
    },
  });

  // ---------- Misión 6 ----------
  M.push({
    n: 6, titulo: "Dashboard final", horas: 3,
    objetivo: "Presentar los números clave de tu empresa en un tablero con gráfico, menú y protección.",
    lecciones: [
      ["Indicadores clave", "Ventas, gastos, utilidad y margen (utilidad ÷ ventas, con formato de %). El crecimiento compara junio con enero: <code>=(B10-B5)/B5</code>."],
      ["Mes con mayores ventas", "<code>=INDICE(Datos!A5:A10;COINCIDIR(MAX(Datos!B5:B10);Datos!B5:B10;0))</code> devuelve el nombre del mes con la venta más alta."],
      ["Menú con hipervínculos", "En la hoja «Inicio», clic derecho sobre una celda → Vínculo → «Lugar de este documento» → elegí la hoja. Hacé uno para «Dashboard» y otro para «Datos»."],
      ["Proteger la hoja", "Revisar → Proteger hoja. Así nadie borra por error las fórmulas del tablero."],
    ],
    guia: [["Margen", "Utilidad ÷ Ventas"], ["INDICE + COINCIDIR", "Encontrar el mes del máximo"], ["Hipervínculo", "Navegar entre hojas"], ["Proteger hoja", "Revisar → Proteger"], ["Gráfico combinado", "Ventas y gastos juntos"]],
    datos(est) {
      const E = empresa(est), R = rng(est, "m6");
      const base = R.entre(800000, 3000000), meses = MESES.map((m, i) => { const v = red(base * (1 + R.entre(-0.15, 0.25) + i * 0.03), 1000); return { mes: m, v, g: red(v * R.entre(0.55, 0.85), 1000) }; });
      const tv = meses.reduce((s, x) => s + x.v, 0), tg = meses.reduce((s, x) => s + x.g, 0);
      const top = meses.slice().sort((a, b) => b.v - a.v)[0].mes;
      return { E, meses, tv, tg, ut: tv - tg, margen: (tv - tg) / tv, top, crec: (meses[5].v - meses[0].v) / meses[0].v };
    },
    generar(est) {
      const D = this.datos(est);
      const { E, L } = libroBase(est, 6, this.titulo, [
        "1. Hoja «Dashboard»: calculá los 6 indicadores con fórmulas que tomen los datos de «Datos».",
        "2. Insertá en «Dashboard» un gráfico de ventas y gastos por mes.",
        "3. Hoja «Inicio»: creá un menú con hipervínculos a «Dashboard» y a «Datos».",
        "4. Protegé la hoja «Dashboard» (Revisar → Proteger hoja)."]);
      const ini = L.hoja("Inicio"); ini.set("A1", E.nombre + " · Menú", S.titulo).set("A3", "Hipervínculo a Dashboard:", S.negrita).set("B3", null, S.entradaTxt).set("A4", "Hipervínculo a Datos:", S.negrita).set("B4", null, S.entradaTxt).ancho("A", 26).ancho("B", 24);
      const d = L.hoja("Datos"); d.set("A1", "Ventas y gastos 2027", S.titulo); d.fila(4, "A", ["Mes", "Ventas", "Gastos"], S.cabecera);
      D.meses.forEach((m, i) => d.set("A" + (5 + i), m.mes, S.dato).set("B" + (5 + i), m.v, S.datoMon).set("C" + (5 + i), m.g, S.datoMon));
      d.ancho("A", 14).ancho("B", 16).ancho("C", 16);
      const ds = L.hoja("Dashboard"); ds.set("A1", "Dashboard · " + E.nombre, S.titulo);
      [["Ventas totales", S.entradaMon], ["Gastos totales", S.entradaMon], ["Utilidad", S.entradaMon], ["Margen de utilidad", S.entradaPct], ["Mes con mayores ventas", S.entradaTxt], ["Crecimiento de ventas (enero a junio)", S.entradaPct]].forEach(([t, s], i) => ds.set("B" + (4 + i), t, S.dato).set("C" + (4 + i), null, s));
      ds.ancho("B", 36).ancho("C", 18);
      L.activa = 0;
      return { libro: cierre(L, est, 6), E };
    },
    revisar(lect, est) {
      const D = this.datos(est), notas = [], inds = [];
      const a = revisarCeldas(lect, "Dashboard", [{ ref: "C4", esperado: D.tv }, { ref: "C5", esperado: D.tg }, { ref: "C6", esperado: D.ut }, { ref: "C7", esperado: D.margen, tol: 0.001, pct: true }, { ref: "C8", esperado: D.top, texto: true }, { ref: "C9", esperado: D.crec, tol: 0.001, pct: true }], notas);
      inds.push(indicador("I1", "Calcula los indicadores clave del negocio con fórmulas enlazadas a los datos.", nivelDe(a.ok, a.total), `${a.ok} de ${a.total} correctos`));
      const g = lect.graficos;
      if (!g) notas.push("Dashboard: no encontré ningún gráfico.");
      inds.push(indicador("I2", "Representa ventas y gastos por mes en un gráfico del dashboard.", g ? 3 : 0, `${g} gráfico(s)`, ["Sin gráfico.", "—", "Gráfico presente."]));
      const hi = lect.hojas["Inicio"], fh = hi ? Object.values(hi.celdas).filter((c) => /HYPERLINK\(/i.test(String(c.f || ""))).length : 0, nh = (hi ? hi.hipervinculos : 0) + fh;
      if (nh < 2) notas.push(`Inicio: encontré ${nh} hipervínculo(s). Se piden 2 (a «Dashboard» y a «Datos»).`);
      inds.push(indicador("I3", "Crea un menú de navegación con hipervínculos entre hojas.", nh >= 2 ? 3 : nh === 1 ? 2 : 0, `${nh} hipervínculo(s)`, ["Sin hipervínculos.", "Un hipervínculo.", "Dos o más hipervínculos."]));
      const prot = lect.hojas["Dashboard"] && lect.hojas["Dashboard"].protegida;
      if (!prot) notas.push("Dashboard: la hoja no está protegida (Revisar → Proteger hoja).");
      inds.push(indicador("I4", "Protege la hoja del dashboard para evitar cambios accidentales.", prot ? 3 : 0, prot ? "Protegida" : "Sin proteger", ["Hoja sin proteger.", "—", "Hoja protegida."]));
      return cerrarRevision(6, est, lect, inds, notas);
    },
  });

  G.EXCEL_CURSO = { misiones: M, empresa, codigo, col, NOTA_APROBAR: 70 };
})(window);

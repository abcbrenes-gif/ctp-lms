/* Curso libre de Excel del CTP · 6 misiones con trabajos personalizados y revisión automática.
   Cada estudiante recibe una empresa y datos únicos a partir de su número de estudiante. */
(function (G) {
  "use strict";
  const S = G.XS, XL = G.XL;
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
  const fechaDe = (n) => new Date(Date.UTC(1899, 11, 30) + n * 86400000);
  const fechaTxt = (n) => { if (n === null || isNaN(n)) return "(sin fecha)"; const d = fechaDe(n); return String(d.getUTCDate()).padStart(2, "0") + "/" + String(d.getUTCMonth() + 1).padStart(2, "0") + "/" + d.getUTCFullYear(); };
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
  // una fórmula válida usa celdas, rangos o nombres (no solo números como =60000 o =1200*3)
  const conRef = (f) => f === "(compartida)" || /\$?[A-Z]{1,3}\$?[0-9]+|\b(TODAY|NOW)\(/.test(String(f || "").replace(/"[^"]*"/g, ""));
  const num = (v) => (typeof v === "number" ? v : v === null || v === undefined || v === "" ? null : Number(String(v).replace(/[₡\s,]/g, "")));
  function revisarCeldas(lect, hoja, lista, notas) {
    let ok = 0;
    for (const it of lista) {
      const c = lect.celda(hoja, it.ref);
      const pedirF = it.formula !== false;
      if ((c.v === null || c.v === undefined) && tieneF(c)) { notas.push(`${hoja}!${it.ref}: la fórmula no tiene valor guardado. Abrí el archivo en Excel, guardalo y volvé a subirlo.`); continue; }
      if (c.v === null || c.v === undefined || c.v === "") { notas.push(`${hoja}!${it.ref}: está vacía.`); continue; }
      if (pedirF && !tieneF(c)) { notas.push(`${hoja}!${it.ref}: tiene el resultado escrito a mano. Debe ser una fórmula.`); continue; }
      if (pedirF && !conRef(c.f)) { notas.push(`${hoja}!${it.ref}: la fórmula solo tiene números (${c.f}). Debe usar las celdas de tus datos.`); continue; }
      let bien;
      if (it.exacto) bien = String(c.v).trim() === String(it.esperado).trim();
      else if (it.texto) bien = String(c.v).trim().toLowerCase() === String(it.esperado).trim().toLowerCase();
      else { const v = num(c.v); bien = v !== null && !isNaN(v) && Math.abs(v - it.esperado) <= (it.tol ?? 0.5); }
      if (bien) ok++;
      else { const fm = (x) => (it.texto || it.exacto ? "«" + x + "»" : it.pct ? (num(x) * 100).toFixed(2) + " %" : it.fecha ? fechaTxt(num(x)) : it.entero ? String(Math.round(num(x) * 100) / 100) : col(num(x) || 0));
        notas.push(`${hoja}!${it.ref}: da ${fm(c.v)}, pero con tus datos debería dar ${fm(it.esperado)}.`); }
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
    videos: [["Referencias absolutas, relativas y mixtas", "https://www.youtube.com/watch?v=iFMSyaL_cq4"], ["SUMA, PROMEDIO, MAX, MIN, CONTAR y CONTARA", "https://www.youtube.com/watch?v=9eTxxrRVF2Q"]],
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
    videos: [["Factura automatizada con BUSCARV y SI.ERROR", "https://www.youtube.com/watch?v=W4GHrAsVXws"], ["Factura con lista desplegable y SI anidada en BUSCARV", "https://www.youtube.com/watch?v=MlsZhAlxDgU"]],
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
    videos: [["Kárdex con promedio ponderado paso a paso", "https://www.youtube.com/watch?v=p48zgW4naOY"], ["Kárdex y su asiento contable", "https://www.youtube.com/watch?v=9FNQysxgKM0"]],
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
    videos: [["SUMAR.SI y SUMAR.SI.CONJUNTO", "https://www.youtube.com/watch?v=mcshHK-VEa4"]],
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
    videos: [["Tabla dinámica, gráfico dinámico y segmentación", "https://www.youtube.com/watch?v=HvNMCwp-oMU"], ["Gráficos de columnas, circular y de líneas", "https://www.youtube.com/watch?v=Ln8l4CpECno"]],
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
    videos: [["Proteger celdas específicas", "https://www.youtube.com/watch?v=pCxIqTqX9tc"], ["Cómo hacer un dashboard en Excel (lista de videos)", "https://www.youtube.com/playlist?list=PLlNuLwK_vaGNrPw4p96HVs0brvCTnpyPl"]],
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


  // ---------- utilidades de las misiones 7 a 9 ----------
  // Busca cada fila por su clave (así el estudiante puede ordenar la tabla sin dañar la revisión)
  function filasPorClave(lect, hoja, colClave, desde, hasta) {
    const h = lect.hojas[hoja], mapa = {};
    if (!h) return mapa;
    for (let r = desde; r <= hasta; r++) { const c = h.celdas[colClave + r]; if (c && c.v !== null && c.v !== "") mapa[String(c.v).trim()] = r; }
    return mapa;
  }
  function revisarPorClave(lect, hoja, colClave, desde, hasta, esperados, notas) {
    const mapa = filasPorClave(lect, hoja, colClave, desde, hasta), lista = [];
    let faltan = 0;
    for (const { clave, celdas } of esperados) {
      const r = mapa[clave];
      if (!r) { faltan += celdas.length; continue; }
      celdas.forEach((c) => lista.push(Object.assign({}, c, { ref: c.col + r })));
    }
    if (faltan) notas.push(`${hoja}: no encontré algunas filas (clave en la columna ${colClave}). No borres ni cambies esos datos.`);
    const res = revisarCeldas(lect, hoja, lista, notas);
    return { ok: res.ok, total: res.total + faltan };
  }
  const usa = (lect, hoja, ref, re) => re.test(String(lect.celda(hoja, ref).f || ""));
  const finMes = (n) => { const d = fechaDe(n); return Math.round((Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0) - Date.UTC(1899, 11, 30)) / 86400000); };
  const diasLab = (a, b) => { let k = 0; for (let n = Math.min(a, b); n <= Math.max(a, b); n++) { const w = fechaDe(n).getUTCDay(); if (w !== 0 && w !== 6) k++; } return a <= b ? k : -k; };
  const mesesEntre = (a, b) => { const x = fechaDe(a), y = fechaDe(b); return (y.getUTCFullYear() - x.getUTCFullYear()) * 12 + (y.getUTCMonth() - x.getUTCMonth()) - (y.getUTCDate() < x.getUTCDate() ? 1 : 0); };
  const nompropio = (t) => t.toLowerCase().replace(/(^|[^a-záéíóúüñ])([a-záéíóúüñ])/g, (m, a, b) => a + b.toUpperCase());
  const espacios = (t) => t.trim().replace(/ +/g, " ");
  const cuotaDe = (r, n, P) => (P * r) / (1 - Math.pow(1 + r, -n));
  const tasaDe = (n, pago, va) => { let r = 0.01; for (let i = 0; i < 100; i++) { const f = va * r / (1 - Math.pow(1 + r, -n)) - pago, h = 1e-7, g = (va * (r + h) / (1 - Math.pow(1 + r + h, -n)) - pago - f) / h; r -= f / g; } return r; };
  const ZONAS = ["HER", "CAR", "ALA", "SJO", "PUN", "LIM", "GUA"];
  const revolver = (R, t) => t.split("").map((c) => (R.r() < 0.5 ? c.toUpperCase() : c.toLowerCase())).join("");

  // ---------- Misión 7 ----------
  M.push({
    n: 7, titulo: "Clientes y cuentas por cobrar", horas: 3,
    objetivo: "Limpiar la lista de clientes, calcular vencimientos y armar el resumen de cobro con funciones de texto, fecha y varias condiciones.",
    lecciones: [
      ["Limpiar texto", "<code>=NOMPROPIO(ESPACIOS(B5))</code> quita espacios de más y deja cada nombre con mayúscula inicial. <code>=MAYUSC(IZQUIERDA(A5;3))</code> toma las 3 primeras letras en mayúscula. <code>=DERECHA(A5;4)</code> toma las 4 últimas y <code>EXTRAE(A5;inicio;cantidad)</code> toma un pedazo del medio."],
      ["Unir textos", "<code>=D5&\"-\"&DERECHA(A5;4)</code> o <code>=CONCATENAR(D5;\"-\";DERECHA(A5;4))</code> arma un código nuevo como HER-0042."],
      ["Fechas", "Una fecha es un número: sumarle días da otra fecha (<code>=C5+D5</code>). <code>FIN.MES(C5;0)</code> da el último día del mes, <code>SIFECHA(C5;fin;\"m\")</code> los meses completos entre dos fechas y <code>DIAS.LAB(inicio;fin)</code> los días hábiles. <code>HOY()</code> da la fecha de hoy; aquí usamos la fecha de corte de «Parámetros» para que el resultado no cambie cada día."],
      ["SI anidada, Y, O", "<code>=SI(G5=0;\"Al día\";SI(G5<=30;\"1-30\";SI(G5<=60;\"31-60\";\"Más de 60\")))</code> clasifica en 4 grupos. <code>Y(...)</code> exige que se cumplan todas las condiciones; <code>O(...)</code>, al menos una."],
      ["Organizar la tabla", "Seleccioná los datos → Insertar → Tabla (o Datos → Filtro). Ordená de mayor a menor por días de atraso. Vista → Inmovilizar → Inmovilizar fila superior. El filtro avanzado (Datos → Avanzadas) copia a otro lugar solo las filas que cumplen un criterio."],
      ["Formato condicional", "Inicio → Formato condicional → Resaltar reglas de celdas → «Mayor que…». Pintá de rojo los días de atraso mayores que 60."],
      ["Contar y promediar con condiciones", "<code>CONTAR.SI.CONJUNTO(rango1;criterio1;rango2;criterio2)</code>, <code>PROMEDIO.SI.CONJUNTO(rango_promedio;rango1;criterio1;…)</code> y <code>MODA.UNO(rango)</code> (el valor que más se repite). Las funciones BD usan una tabla de criterios: <code>=BDSUMA(Facturas!A4:L20;\"Monto\";F3:F4)</code>."],
    ],
    guia: [["NOMPROPIO, ESPACIOS, MAYUSC", "Corregir nombres y letras"], ["IZQUIERDA, DERECHA, EXTRAE", "Tomar partes de un texto"], ["FIN.MES, SIFECHA, DIAS.LAB", "Trabajar con fechas"], ["SI anidada, Y, O", "Clasificar con varias condiciones"], ["Tabla, filtro, ordenar, inmovilizar", "Organizar la base"], ["Formato condicional", "Resaltar lo urgente"], ["CONTAR.SI.CONJUNTO, PROMEDIO.SI.CONJUNTO, MODA.UNO", "Resumir con condiciones"], ["BDSUMA, BDCONTAR", "Sumar y contar con tabla de criterios"]],
    videos: [["Funciones de texto: IZQUIERDA, DERECHA, EXTRAE, NOMPROPIO…", "https://www.youtube.com/watch?v=PhQX4oIDbU4"], ["Funciones de fecha: SIFECHA, DIA.LAB, HOY", "https://www.youtube.com/watch?v=aiIbI8bpkHk"], ["Función SI con Y y O", "https://www.youtube.com/watch?v=5wDR1dI5SIc"], ["Formato condicional de lo básico a lo avanzado", "https://www.youtube.com/watch?v=dvrv49xPmCM"], ["Filtros avanzados en tablas", "https://www.youtube.com/watch?v=3giTx552624"], ["CONTAR.SI y CONTAR.SI.CONJUNTO", "https://www.youtube.com/watch?v=hYdO_PPE4nw"], ["6 ejercicios de funciones de base de datos", "https://www.youtube.com/watch?v=pZUTDfn2ETE"]],
    datos(est) {
      const E = empresa(est), R = rng(est, "m7");
      const corte = serial(2027, R.ent(3, 10), R.ent(10, 25)), umbral = red(R.entre(80000, 180000), 5000);
      const usados = new Set(), clientes = R.mezcla(NOMBRES).slice(0, 10).map((nom) => {
        let num; do { num = R.ent(1, 9999); } while (usados.has(num)); usados.add(num);
        const z = R.uno(ZONAS), cod4 = String(num).padStart(4, "0");
        const crudoCod = revolver(R, z.toLowerCase()) + "-" + cod4;
        const partes = nom.split(" "), crudoNom = (R.r() < 0.5 ? "  " : " ") + partes.map((x) => revolver(R, x)).join(R.r() < 0.5 ? "   " : "  ") + (R.r() < 0.5 ? " " : "");
        return { crudoCod, crudoNom, nombre: nompropio(espacios(crudoNom)), zona: z, num, nuevo: z + "-" + cod4 };
      });
      let facturas, moda;
      for (let intento = 0; ; intento++) {
        facturas = [];
        for (let i = 0; i < 16; i++) {
          const cl = R.uno(clientes), plazo = R.uno([30, 30, 60, 60, 90]), emi = corte - R.ent(5, 160), monto = red(R.entre(15000, 400000), 500);
          const venc = emi + plazo, atraso = Math.max(0, corte - venc);
          const ant = atraso === 0 ? "Al día" : atraso <= 30 ? "1-30" : atraso <= 60 ? "31-60" : "Más de 60";
          facturas.push({ num: "F-" + (1001 + i), cli: cl.nuevo, emi, plazo, monto, venc, atraso, fin: finMes(emi), meses: mesesEntre(emi, corte), habiles: diasLab(emi, venc), ant,
            gestion: atraso > 60 || (atraso > 30 && monto >= umbral) ? "Prioridad" : "Normal" });
        }
        const cuenta = {}; facturas.forEach((f) => (cuenta[f.plazo] = (cuenta[f.plazo] || 0) + 1));
        const orden = Object.entries(cuenta).sort((a, b) => b[1] - a[1]);
        if ((orden.length === 1 || orden[0][1] > orden[1][1]) && facturas.some((f) => f.atraso > 0)) { moda = +orden[0][0]; break; }
      }
      const plazos = [...new Set(facturas.filter((f) => f.atraso > 0).map((f) => f.plazo))].sort();
      const pProm = R.uno(plazos), selProm = facturas.filter((f) => f.plazo === pProm && f.atraso > 0);
      const pBD = R.uno([...new Set(facturas.map((f) => f.plazo))]);
      return { E, corte, umbral, clientes, facturas, moda, pProm,
        res: { prioridad: facturas.filter((f) => f.atraso > 30 && f.monto >= umbral).length, prom: selProm.reduce((s, f) => s + f.monto, 0) / selProm.length, moda,
          bdsuma: facturas.filter((f) => f.plazo === pBD).reduce((s, f) => s + f.monto, 0), bdcontar: facturas.filter((f) => f.monto >= umbral).length }, pBD };
    },
    generar(est) {
      const D = this.datos(est);
      const { E, L } = libroBase(est, 7, this.titulo, [
        "1. Hoja «Clientes»: corregí el nombre (C), sacá la zona en mayúsculas (D), el número (E) y armá el código nuevo ZONA-NÚMERO (F). Todo con funciones de texto.",
        "2. Hoja «Facturas»: calculá vencimiento (F), días de atraso a la fecha de corte (G), cierre del mes de emisión (H), meses desde la emisión (I) y días hábiles del plazo (J).",
        "3. En «Facturas», clasificá la antigüedad (K: Al día, 1-30, 31-60, Más de 60) y la gestión (L): «Prioridad» si tiene más de 60 días de atraso, o más de 30 días y un monto igual o mayor que el monto alto de «Parámetros»; si no, «Normal».",
        "4. Convertí «Facturas» en tabla (o poné filtros), ordenala por días de atraso de mayor a menor, inmovilizá los encabezados y resaltá con formato condicional los atrasos mayores que 60.",
        "5. Hoja «Resumen»: completá los 5 resultados con funciones de varias condiciones y funciones BD."]);
      const pa = L.hoja("Parámetros"); pa.set("A1", "Parámetros", S.titulo).set("A3", "Fecha de corte", S.negrita).set("B3", D.corte, S.datoFecha).set("A4", "Monto alto", S.negrita).set("B4", D.umbral, S.datoMon).ancho("A", 22).ancho("B", 16);
      const c = L.hoja("Clientes"); c.set("A1", "Clientes de " + E.nombre + " (lista desordenada)", S.titulo);
      c.fila(4, "A", ["Código original", "Nombre original", "Nombre corregido", "Zona", "Número", "Código nuevo"], S.cabecera);
      D.clientes.forEach((x, i) => { const r = 5 + i; c.set("A" + r, x.crudoCod, S.dato).set("B" + r, x.crudoNom, S.dato).set("C" + r, null, S.entradaTxt).set("D" + r, null, S.entradaTxt).set("E" + r, null, S.entrada).set("F" + r, null, S.entradaTxt); });
      c.ancho("A", 16).ancho("B", 28).ancho("C", 24).ancho("D", 8).ancho("E", 10).ancho("F", 14);
      const f = L.hoja("Facturas"); f.set("A1", "Facturas pendientes · " + E.nombre, S.titulo);
      f.fila(4, "A", ["Factura", "Cliente", "Emisión", "Plazo", "Monto", "Vencimiento", "Días de atraso", "Cierre del mes", "Meses desde emisión", "Días hábiles del plazo", "Antigüedad", "Gestión"], S.cabecera);
      D.facturas.forEach((x, i) => { const r = 5 + i; f.set("A" + r, x.num, S.dato).set("B" + r, x.cli, S.dato).set("C" + r, x.emi, S.datoFecha).set("D" + r, x.plazo, S.dato).set("E" + r, x.monto, S.datoMon)
        .set("F" + r, null, S.entradaFecha).set("G" + r, null, S.entrada).set("H" + r, null, S.entradaFecha).set("I" + r, null, S.entrada).set("J" + r, null, S.entrada).set("K" + r, null, S.entradaTxt).set("L" + r, null, S.entradaTxt); });
      ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"].forEach((x, i) => f.ancho(x, [10, 12, 12, 8, 14, 13, 10, 13, 11, 11, 12, 11][i]));
      const rs = L.hoja("Resumen"); rs.set("A1", "Resumen de cobro", S.titulo);
      [["Facturas con más de 30 días de atraso y monto alto", S.entrada], [`Promedio del monto de las facturas a ${D.pProm} días atrasadas`, S.entradaMon], ["Plazo más frecuente (días)", S.entrada], [`Total de facturas a ${D.pBD} días (con BDSUMA)`, S.entradaMon], ["Facturas con monto alto (con BDCONTAR)", S.entrada]]
        .forEach(([t, s], i) => rs.set("B" + (4 + i), t, S.dato).set("C" + (4 + i), null, s));
      rs.set("F2", "Criterios para BDSUMA", S.negrita).set("F3", "Plazo", S.cabecera).set("F4", D.pBD, S.dato).set("H2", "Criterios para BDCONTAR", S.negrita).set("H3", "Monto", S.cabecera).set("H4", ">=" + D.umbral, S.dato);
      rs.ancho("B", 52).ancho("C", 16).ancho("F", 22).ancho("H", 22);
      return { libro: cierre(L, est, 7), E };
    },
    revisar(lect, est) {
      const D = this.datos(est), notas = [], inds = [];
      const a = revisarPorClave(lect, "Clientes", "A", 5, 20, D.clientes.map((x) => ({ clave: x.crudoCod, celdas: [{ col: "C", esperado: x.nombre, exacto: true }, { col: "D", esperado: x.zona, exacto: true }, { col: "E", esperado: x.num, entero: true }, { col: "F", esperado: x.nuevo, exacto: true }] })), notas);
      inds.push(indicador("I1", "Corrige nombres y códigos de clientes con funciones de texto, sin escribirlos a mano.", nivelDe(a.ok, a.total), `${a.ok} de ${a.total} correctos`));
      const b = revisarPorClave(lect, "Facturas", "A", 5, 30, D.facturas.map((x) => ({ clave: x.num, celdas: [{ col: "F", esperado: x.venc, fecha: true }, { col: "G", esperado: x.atraso, entero: true }, { col: "H", esperado: x.fin, fecha: true }, { col: "I", esperado: x.meses, entero: true }, { col: "J", esperado: x.habiles, entero: true }] })), notas);
      inds.push(indicador("I2", "Calcula vencimiento, atraso y plazos de cada factura con funciones de fecha.", nivelDe(b.ok, b.total), `${b.ok} de ${b.total} correctos`));
      const c = revisarPorClave(lect, "Facturas", "A", 5, 30, D.facturas.map((x) => ({ clave: x.num, celdas: [{ col: "K", esperado: x.ant, texto: true }, { col: "L", esperado: x.gestion, texto: true }] })), notas);
      inds.push(indicador("I3", "Clasifica cada cuenta por antigüedad y gestión con SI anidada, Y u O.", nivelDe(c.ok, c.total), `${c.ok} de ${c.total} correctos`));
      const d = revisarCeldas(lect, "Resumen", [{ ref: "C4", esperado: D.res.prioridad, entero: true }, { ref: "C5", esperado: D.res.prom, tol: 1 }, { ref: "C6", esperado: D.res.moda, entero: true }, { ref: "C7", esperado: D.res.bdsuma }, { ref: "C8", esperado: D.res.bdcontar, entero: true }], notas);
      const h = lect.hojas["Facturas"] || {}; let est4 = 0;
      if (h.tablas || h.filtro) est4++; else notas.push("Facturas: no tiene tabla ni filtros (Insertar → Tabla o Datos → Filtro).");
      if (h.inmovilizada) est4++; else notas.push("Facturas: falta inmovilizar los encabezados (Vista → Inmovilizar).");
      if (h.formatoCondicional) est4++; else notas.push("Facturas: no encontré formato condicional.");
      const mapa = filasPorClave(lect, "Facturas", "A", 5, 30), atr = Object.values(mapa).sort((x, y) => x - y).map((r) => num(lect.celda("Facturas", "G" + r).v));
      if (atr.length && atr.every((v, i) => i === 0 || (v !== null && atr[i - 1] !== null && v <= atr[i - 1]))) est4++; else notas.push("Facturas: la tabla no está ordenada por días de atraso de mayor a menor.");
      inds.push(indicador("I4", "Organiza y resume la cartera con tabla, filtros, formato condicional y funciones de varias condiciones.", nivelDe(d.ok + est4, d.total + 4), `${d.ok} de ${d.total} resultados y ${est4} de 4 herramientas`));
      return cerrarRevision(7, est, lect, inds, notas);
    },
  });

  // ---------- Misión 8 ----------
  const SUCURSALES = ["Norte", "Centro", "Sur"];
  M.push({
    n: 8, titulo: "Finanzas y sucursales", horas: 3,
    objetivo: "Calcular un préstamo con su tabla de amortización, evaluar una inversión y consolidar las ventas de 3 sucursales.",
    lecciones: [
      ["BUSCARH", "Es como BUSCARV, pero la tabla está acostada: busca en la primera fila. <code>=BUSCARH(Parámetros!B5;Parámetros!B8:F9;2;FALSO)</code> trae la tasa del plazo elegido."],
      ["Cuota de un préstamo", "<code>=PAGO(tasa_mensual;meses;-monto)</code>. La tasa anual se divide entre 12. El monto va negativo para que la cuota salga positiva."],
      ["Tabla de amortización", "Cada mes: interés = saldo inicial × tasa mensual; abono = cuota − interés; saldo final = saldo inicial − abono. El saldo inicial del mes siguiente es el saldo final del anterior. Si está bien, el último saldo da 0."],
      ["Buscar objetivo", "Datos → Análisis de hipótesis → Buscar objetivo. «Definir la celda» = la cuota (H5), «Con el valor» = la cuota máxima, «Cambiando la celda» = el monto (H4). Excel prueba montos hasta encontrar el que da esa cuota."],
      ["Escenarios", "Datos → Análisis de hipótesis → Administrador de escenarios → Agregar. Creá «Optimista» y «Pesimista» cambiando los flujos B5:B9 de «Inversión». Así comparás resultados sin perder los datos originales."],
      ["VNA, VF, NPER y TASA", "<code>=VNA(tasa;flujos)+inversión</code> dice si una inversión conviene (mayor que 0). <code>=VF(tasa/12;meses;-ahorro)</code> da cuánto juntás ahorrando. <code>=NPER(tasa/12;-ahorro;0;meta)</code> dice en cuántos meses llegás a la meta. <code>=TASA(cuotas;-cuota;precio)*12</code> da la tasa anual de un crédito."],
      ["Consolidar y subtotales", "Datos → Consolidar → Función Suma → agregá el rango de cada sucursal → Aceptar (sin «crear vínculos»). También sirve <code>=SUMA('Sucursal Norte:Sucursal Sur'!B5)</code>. Para subtotales: ordená por sucursal → Datos → Subtotal → «Para cada cambio en: Sucursal», «Usar función: Suma», «Monto». Aparecen el esquema y los botones 1 2 3."],
    ],
    guia: [["BUSCARH", "Buscar en una tabla horizontal"], ["PAGO", "Cuota de un préstamo"], ["Buscar objetivo", "Encontrar el dato que da un resultado"], ["Escenarios", "Comparar situaciones"], ["VNA, VF, NPER, TASA", "Evaluar inversiones y ahorro"], ["Consolidar", "Sumar varias hojas iguales"], ["Subtotal y esquema", "Totales por grupo"]],
    videos: [["Tabla de amortización con PAGO", "https://www.youtube.com/watch?v=TWnR965upiU"], ["VAN y TIR en Excel", "https://www.youtube.com/watch?v=9fI8_a0oZeo"], ["Buscar objetivo y administrador de escenarios", "https://www.youtube.com/watch?v=OuefNTrM3Mo"], ["Consolidar varias hojas en una", "https://www.youtube.com/watch?v=UqK9pT1zPZE"], ["Filtros, segmentación y subtotales", "https://www.youtube.com/watch?v=Gp9Gu7ECywA"]],
    datos(est) {
      const E = empresa(est), R = rng(est, "m8");
      const plazos = [12, 24, 36, 48, 60], base = R.uno([0.085, 0.09, 0.095, 0.1, 0.105]);
      const tasas = plazos.map((_, i) => Math.round((base + i * 0.005) * 10000) / 10000);
      const n = R.uno(plazos), anual = tasas[plazos.indexOf(n)], r = anual / 12, P = red(R.entre(2000000, 15000000), 100000);
      const cuota = cuotaDe(r, n, P), tabla = []; let s = P;
      for (let k = 1; k <= n; k++) { const i = s * r, ab = cuota - i; tabla.push({ k, ini: s, int: i, ab, fin: s - ab }); s -= ab; }
      const cuotaMax = red(cuota * R.entre(0.7, 0.9), 1000), montoMax = (cuotaMax * (1 - Math.pow(1 + r, -n))) / r;
      const td = R.uno([0.1, 0.11, 0.12, 0.13, 0.14]), inv = -red(R.entre(3000000, 9000000), 50000);
      const flujos = [1, 2, 3, 4, 5].map(() => red((-inv / 4) * R.entre(0.75, 1.3), 10000));
      const vna = flujos.reduce((acc, f, i) => acc + f / Math.pow(1 + td, i + 1), 0) + inv;
      const ah = red(R.entre(20000, 80000), 1000), ta = R.uno([0.04, 0.05, 0.06, 0.07]), mesesAh = R.uno([12, 18, 24, 36]), meta = red(ah * mesesAh * R.entre(1.3, 1.8), 10000);
      const vf = ah * ((Math.pow(1 + ta / 12, mesesAh) - 1) / (ta / 12)), nper = Math.log(1 + (meta * (ta / 12)) / ah) / Math.log(1 + ta / 12);
      const contado = red(R.entre(400000, 2000000), 10000), cuotasProv = R.uno([6, 10, 12, 18]), cuotaProv = red((contado / cuotasProv) * R.entre(1.04, 1.12), 500);
      const tasaProv = tasaDe(cuotasProv, cuotaProv, contado) * 12;
      const prods = E.productos.slice(0, 8).map((p) => p.nombre), suc = SUCURSALES.map(() => prods.map(() => [0, 1, 2].map(() => red(R.entre(50000, 900000), 1000))));
      const cons = prods.map((_, i) => [0, 1, 2].map((m) => suc.reduce((acc, s2) => acc + s2[i][m], 0)));
      const detalle = []; SUCURSALES.forEach((sn) => { const k = R.ent(8, 12); for (let j = 0; j < k; j++) detalle.push({ suc: sn, prod: R.uno(prods), monto: red(R.entre(10000, 300000), 500) }); });
      const subt = SUCURSALES.map((sn) => detalle.filter((x) => x.suc === sn).reduce((acc, x) => acc + x.monto, 0));
      return { E, plazos, tasas, n, anual, r, P, cuota, tabla, cuotaMax, montoMax, td, inv, flujos, vna, ah, ta, mesesAh, meta, vf, nper, contado, cuotasProv, cuotaProv, tasaProv, prods, suc, cons, detalle, subt };
    },
    generar(est) {
      const D = this.datos(est);
      const { E, L } = libroBase(est, 8, this.titulo, [
        "1. «Préstamo»: traé la tasa anual con BUSCARH (C4), calculá la tasa mensual (C5) y la cuota con PAGO (C6).",
        "2. «Préstamo»: completá la tabla de amortización (saldo inicial, interés, abono y saldo final). El último saldo debe dar 0.",
        "3. «Préstamo»: en H5 calculá la cuota para el monto de H4 y usá Buscar objetivo para que H5 dé la cuota máxima de «Parámetros».",
        "4. «Inversión»: calculá VNA y la decisión, creá 2 escenarios (Optimista y Pesimista) que cambien B5:B9 y resolvé VF, NPER y TASA.",
        "5. «Consolidado»: sumá las 3 sucursales con Consolidar. «Detalle»: agregá subtotales por sucursal (Datos → Subtotal)."]);
      const pa = L.hoja("Parámetros"); pa.set("A1", "Parámetros del préstamo", S.titulo);
      pa.set("A4", "Monto del préstamo", S.negrita).set("B4", D.P, S.datoMon).set("A5", "Plazo (meses)", S.negrita).set("B5", D.n, S.dato).set("A6", "Cuota máxima que puede pagar", S.negrita).set("B6", D.cuotaMax, S.datoMon);
      pa.set("A8", "Plazo (meses)", S.cabecera).set("A9", "Tasa anual", S.cabecera);
      D.plazos.forEach((p, i) => pa.set(XL.colLetra(2 + i) + "8", p, S.dato).set(XL.colLetra(2 + i) + "9", D.tasas[i], S.datoPct));
      pa.ancho("A", 30).ancho("B", 16);
      const pr = L.hoja("Préstamo"); pr.set("A1", "Préstamo para equipo · " + E.nombre, S.titulo);
      pr.set("B4", "Tasa anual", S.dato).set("C4", null, S.entradaPct).set("B5", "Tasa mensual", S.dato).set("C5", null, S.entradaPct).set("B6", "Cuota mensual", S.dato).set("C6", null, S.entradaMon);
      pr.fila(9, "A", ["Mes", "Saldo inicial", "Interés", "Abono a capital", "Saldo final"], S.cabecera);
      for (let k = 1; k <= D.n; k++) { const r = 9 + k; pr.set("A" + r, k, S.dato); ["B", "C", "D", "E"].forEach((x) => pr.set(x + r, null, S.entradaMon)); }
      pr.set("G3", "Buscar objetivo", S.negrita).set("G4", "Monto a probar", S.dato).set("H4", 1000000, S.entradaMon).set("G5", "Cuota con ese monto", S.dato).set("H5", null, S.entradaMon);
      pr.ancho("A", 8).ancho("B", 18).ancho("C", 16).ancho("D", 18).ancho("E", 18).ancho("G", 22).ancho("H", 18);
      const iv = L.hoja("Inversión"); iv.set("A1", "Evaluación de una inversión", S.titulo);
      iv.set("A3", "Tasa de descuento", S.negrita).set("B3", D.td, S.datoPct).set("A4", "Inversión inicial", S.negrita).set("B4", D.inv, S.datoMon);
      D.flujos.forEach((x, i) => iv.set("A" + (5 + i), "Flujo año " + (i + 1), S.dato).set("B" + (5 + i), x, S.datoMon));
      iv.set("B11", "VNA", S.dato).set("C11", null, S.entradaMon).set("B12", "Decisión (Conviene / No conviene)", S.dato).set("C12", null, S.entradaTxt);
      iv.set("A14", "Plan de ahorro", S.negrita).set("A15", "Ahorro mensual", S.dato).set("B15", D.ah, S.datoMon).set("A16", "Tasa anual", S.dato).set("B16", D.ta, S.datoPct).set("A17", "Meses", S.dato).set("B17", D.mesesAh, S.dato).set("A18", "Meta", S.dato).set("B18", D.meta, S.datoMon);
      iv.set("B20", "Monto ahorrado al final (VF)", S.dato).set("C20", null, S.entradaMon).set("B21", "Meses para llegar a la meta (NPER)", S.dato).set("C21", null, S.entrada);
      iv.set("A23", "Crédito de un proveedor", S.negrita).set("A24", "Precio de contado", S.dato).set("B24", D.contado, S.datoMon).set("A25", "Número de cuotas", S.dato).set("B25", D.cuotasProv, S.dato).set("A26", "Cuota", S.dato).set("B26", D.cuotaProv, S.datoMon);
      iv.set("B27", "Tasa anual del crédito (TASA × 12)", S.dato).set("C27", null, S.entradaPct);
      iv.ancho("A", 24).ancho("B", 36).ancho("C", 18);
      SUCURSALES.forEach((sn, k) => { const h = L.hoja("Sucursal " + sn); h.set("A1", "Ventas de la sucursal " + sn + " (primer trimestre)", S.titulo); h.fila(4, "A", ["Producto", "Enero", "Febrero", "Marzo"], S.cabecera);
        D.prods.forEach((p, i) => { h.set("A" + (5 + i), p, S.dato); D.suc[k][i].forEach((v, m) => h.set(XL.colLetra(2 + m) + (5 + i), v, S.datoMon)); }); h.ancho("A", 26).ancho("B", 15).ancho("C", 15).ancho("D", 15); });
      const co = L.hoja("Consolidado"); co.set("A1", "Ventas consolidadas de las 3 sucursales", S.titulo); co.fila(4, "A", ["Producto", "Enero", "Febrero", "Marzo"], S.cabecera);
      D.prods.forEach((p, i) => { co.set("A" + (5 + i), p, S.dato); ["B", "C", "D"].forEach((x) => co.set(x + (5 + i), null, S.entradaMon)); }); co.ancho("A", 26).ancho("B", 15).ancho("C", 15).ancho("D", 15);
      const de = L.hoja("Detalle"); de.set("A1", "Detalle de ventas por sucursal", S.titulo); de.fila(4, "A", ["Sucursal", "Producto", "Monto"], S.cabecera);
      D.detalle.forEach((x, i) => de.set("A" + (5 + i), x.suc, S.dato).set("B" + (5 + i), x.prod, S.dato).set("C" + (5 + i), x.monto, S.datoMon)); de.ancho("A", 12).ancho("B", 26).ancho("C", 15);
      return { libro: cierre(L, est, 8), E };
    },
    revisar(lect, est) {
      const D = this.datos(est), notas = [], inds = [];
      const a = revisarCeldas(lect, "Préstamo", [{ ref: "C4", esperado: D.anual, tol: 0.00005, pct: true }, { ref: "C5", esperado: D.r, tol: 0.00001, pct: true }, { ref: "C6", esperado: D.cuota, tol: 1 }], notas);
      let n1 = nivelDe(a.ok, a.total);
      if (!usa(lect, "Préstamo", "C4", /HLOOKUP|BUSCARH/i)) { notas.push("Préstamo!C4: la tasa debe venir de la tabla con BUSCARH."); n1 = Math.min(n1, 2); }
      if (!usa(lect, "Préstamo", "C6", /PMT|PAGO/i)) { notas.push("Préstamo!C6: la cuota debe calcularse con PAGO."); n1 = Math.min(n1, 2); }
      inds.push(indicador("I1", "Calcula la cuota del préstamo con PAGO y la tasa que trae BUSCARH según el plazo.", n1, `${a.ok} de ${a.total} correctos`));
      const filas = [1, Math.ceil(D.n / 2), D.n].map((k) => D.tabla[k - 1]);
      const lista = []; filas.forEach((t) => { const r = 9 + t.k; lista.push({ ref: "B" + r, esperado: t.ini, tol: 1 }, { ref: "C" + r, esperado: t.int, tol: 1 }, { ref: "D" + r, esperado: t.ab, tol: 1 }, { ref: "E" + r, esperado: t.fin, tol: 1 }); });
      const b = revisarCeldas(lect, "Préstamo", lista, notas);
      inds.push(indicador("I2", "Construye la tabla de amortización con interés, abono y saldo que termina en cero.", nivelDe(b.ok, b.total), `${b.ok} de ${b.total} correctos (meses 1, ${Math.ceil(D.n / 2)} y ${D.n})`));
      const c1 = revisarCeldas(lect, "Préstamo", [{ ref: "H4", esperado: D.montoMax, tol: 50, formula: false }, { ref: "H5", esperado: D.cuotaMax, tol: 5 }], notas);
      const c2 = revisarCeldas(lect, "Inversión", [{ ref: "C11", esperado: D.vna, tol: 1 }, { ref: "C12", esperado: D.vna > 0 ? "Conviene" : "No conviene", texto: true }, { ref: "C20", esperado: D.vf, tol: 1 }, { ref: "C21", esperado: D.nper, tol: 0.05, entero: true }, { ref: "C27", esperado: D.tasaProv, tol: 0.0005, pct: true }], notas);
      const esc = (lect.hojas["Inversión"] || {}).escenarios || 0;
      if (esc < 2) notas.push(`Inversión: encontré ${esc} escenario(s). Se piden 2 (Optimista y Pesimista).`);
      inds.push(indicador("I3", "Determina con buscar objetivo y escenarios el monto o plazo que cumple la cuota máxima, y evalúa la inversión con VNA.", nivelDe(c1.ok + c2.ok + (esc >= 2 ? 1 : 0), c1.total + c2.total + 1), `${c1.ok + c2.ok} de ${c1.total + c2.total} resultados y ${esc} escenario(s)`));
      const lc = []; D.cons.forEach((fila, i) => fila.forEach((v, m) => lc.push({ ref: ["B", "C", "D"][m] + (5 + i), esperado: v, formula: false })));
      const notasC = []; const d = revisarCeldas(lect, "Consolidado", lc, notasC); notas.push(...notasC.slice(0, 6)); if (notasC.length > 6) notas.push(`Consolidado: …y ${notasC.length - 6} celda(s) más.`);
      const det = lect.hojas["Detalle"]; let okS = 0;
      if (det) {
        const vals = Object.values(det.celdas).filter((x) => /SUBTOTAL\(\s*(9|109)\b/i.test(String(x.f || ""))).map((x) => num(x.v));
        D.subt.forEach((t, i) => { if (vals.some((v) => v !== null && Math.abs(v - t) <= 1)) okS++; else notas.push(`Detalle: no encontré el subtotal de la sucursal ${SUCURSALES[i]} (${col(t)}).`); });
        if (det.esquema) okS++; else notas.push("Detalle: no hay esquema. Usá Datos → Subtotal para que aparezcan los niveles 1 2 3.");
      } else notas.push("Falta la hoja «Detalle».");
      inds.push(indicador("I4", "Consolida las ventas de las 3 sucursales y las resume con subtotales y esquema.", nivelDe((d.ok / d.total) * 4 + okS, 8), `${d.ok} de ${d.total} celdas consolidadas y ${okS} de 4 subtotales/esquema`));
      return cerrarRevision(8, est, lect, inds, notas);
    },
  });

  // ---------- Misión 9 ----------
  M.push({
    n: 9, titulo: "Reporte profesional y automatización", horas: 3, conMacros: true,
    objetivo: "Preparar el reporte final de tu empresa: entradas validadas, panel con controles, impresión profesional y una macro con botón.",
    lecciones: [
      ["Validación de datos", "Datos → Validación de datos. «Lista» para elegir de una lista (escribí el rango, ej. <code>=Clientes!$A$5:$A$9</code>). «Número entero» entre 1 y 50 para la cantidad. En la pestaña «Mensaje de entrada» escribí una ayuda que aparezca al seleccionar la celda."],
      ["Auditoría", "Fórmulas → Rastrear precedentes dibuja flechas hacia las celdas de las que depende una fórmula. Úsalo para revisar tu factura del pedido. Quitar flechas las borra."],
      ["Controles de formulario", "Activá la pestaña Programador (Archivo → Opciones → Personalizar cinta). Programador → Insertar → Cuadro combinado: clic derecho → Formato de control → «Rango de entrada» = los meses, «Vincular con la celda» = Panel!B3. La celda guarda el número de la opción elegida. La casilla de verificación se vincula a B4 y guarda VERDADERO o FALSO."],
      ["Usar lo que eligen", "<code>=INDICE(Datos!B5:B10;B3)</code> trae las ventas del mes elegido. <code>=SI(B4;C6*1,13;C6)</code> suma el IVA solo si la casilla está marcada."],
      ["Preparar para imprimir", "Diseño de página: Orientación horizontal; Ajustar a 1 página de ancho; Área de impresión → Establecer. Insertar → Encabezado y pie: el nombre de la empresa arriba y el número de página abajo (botón «Número de página»)."],
      ["Portada", "En la hoja «Portada» insertá una imagen, una forma, un SmartArt o un WordArt con el nombre de la empresa."],
      ["Grabar una macro", "Programador → Grabar macro → nombre «DarFormato» → aplicá el formato al reporte (negrita, colores, bordes) → Detener grabación. Insertá un botón (Programador → Insertar → Botón) y asignale la macro. Guardá como <strong>Libro de Excel habilitado para macros (.xlsm)</strong>."],
    ],
    guia: [["Validación de datos", "Controlar lo que se escribe"], ["Rastrear precedentes", "Ver de dónde sale una fórmula"], ["Cuadro combinado y casilla", "Elegir opciones en el panel"], ["INDICE", "Traer el dato de la opción elegida"], ["Configurar página", "Imprimir bien el reporte"], ["Grabar macro + botón", "Automatizar el formato"]],
    videos: [["Validación de datos de lo básico a lo avanzado", "https://www.youtube.com/watch?v=okL87ND49vM"], ["Controles de formulario desde cero", "https://www.youtube.com/watch?v=WWG1faGNRXY"], ["Dashboard con controles de formulario", "https://www.youtube.com/watch?v=AVs4vv4Rm5g"], ["Configurar una hoja para imprimir", "https://www.youtube.com/watch?v=1j6j8uiwpj8"], ["Grabar macros desde cero", "https://www.youtube.com/watch?v=YfyvCmADevE"]],
    datos(est) {
      const E = empresa(est), R = rng(est, "m9");
      const clientes = R.mezcla(NOMBRES).slice(0, 5);
      const base = R.entre(800000, 2500000), meses = MESES.map((m, i) => ({ mes: m, v: red(base * (1 + R.entre(-0.2, 0.3)), 1000) }));
      const reporte = E.productos.map((p) => ({ prod: p.nombre, m: [0, 1, 2].map(() => red(R.entre(40000, 600000), 1000)) }));
      return { E, clientes, meses, reporte };
    },
    generar(est) {
      const D = this.datos(est);
      const { E, L } = libroBase(est, 9, this.titulo, [
        "1. «Pedidos»: poné validación de datos en B4 (lista de clientes), B5 (lista de códigos) y B6 (número entero de 1 a 50, con mensaje de entrada). Calculá el precio (B7) y el total (B8).",
        "2. «Panel»: insertá un cuadro combinado con los meses vinculado a B3 y una casilla «Con IVA» vinculada a B4. En C6 traé las ventas del mes elegido y en C7 el monto con IVA si la casilla está marcada.",
        "3. «Reporte»: orientación horizontal, ajustado a 1 página de ancho, área de impresión, encabezado con el nombre de la empresa y número de página en el pie. En «Portada» poné una imagen, forma, SmartArt o WordArt.",
        "4. Grabá una macro que dé formato al reporte, asignala a un botón y guardá el archivo como .xlsm (Libro habilitado para macros).",
        "Revisá tu pedido con Fórmulas → Rastrear precedentes."]);
      const ca = L.hoja("Catálogo"); ca.set("A1", "Catálogo de " + E.nombre, S.titulo); ca.fila(4, "A", ["Código", "Producto", "Precio"], S.cabecera);
      E.productos.forEach((p, i) => ca.set("A" + (5 + i), p.codigo, S.dato).set("B" + (5 + i), p.nombre, S.dato).set("C" + (5 + i), p.precio, S.datoMon)); ca.ancho("A", 10).ancho("B", 26).ancho("C", 14);
      const cl = L.hoja("Clientes"); cl.set("A1", "Clientes", S.titulo); cl.set("A4", "Cliente", S.cabecera); D.clientes.forEach((n, i) => cl.set("A" + (5 + i), n, S.dato)); cl.ancho("A", 26);
      const pe = L.hoja("Pedidos"); pe.set("A1", "Pedido · " + E.nombre, S.titulo);
      [["Cliente", S.entradaTxt], ["Código del producto", S.entradaTxt], ["Cantidad", S.entrada], ["Precio", S.entradaMon], ["Total", S.entradaMon]].forEach(([t, s], i) => pe.set("A" + (4 + i), t, S.dato).set("B" + (4 + i), null, s));
      pe.ancho("A", 22).ancho("B", 24);
      const da = L.hoja("Datos"); da.set("A1", "Ventas por mes", S.titulo); da.fila(4, "A", ["Mes", "Ventas"], S.cabecera); D.meses.forEach((x, i) => da.set("A" + (5 + i), x.mes, S.dato).set("B" + (5 + i), x.v, S.datoMon)); da.ancho("A", 14).ancho("B", 16);
      const pn = L.hoja("Panel"); pn.set("A1", "Panel de ventas", S.titulo).set("A3", "Mes elegido (n.°)", S.dato).set("B3", 1, S.entrada).set("A4", "Con IVA", S.dato).set("B4", null, S.entrada)
        .set("B6", "Ventas del mes", S.dato).set("C6", null, S.entradaMon).set("B7", "Monto mostrado", S.dato).set("C7", null, S.entradaMon).ancho("A", 18).ancho("B", 18).ancho("C", 18);
      const rp = L.hoja("Reporte"); rp.set("A1", "Reporte trimestral de ventas · " + E.nombre, S.titulo); rp.fila(3, "A", ["Producto", "Enero", "Febrero", "Marzo", "Total"], S.cabecera);
      D.reporte.forEach((x, i) => { const r = 4 + i; rp.set("A" + r, x.prod, S.dato); x.m.forEach((v, k) => rp.set(XL.colLetra(2 + k) + r, v, S.datoMon)); rp.f("E" + r, `SUM(B${r}:D${r})`, S.datoMon); });
      rp.ancho("A", 26).ancho("B", 15).ancho("C", 15).ancho("D", 15).ancho("E", 16);
      const po = L.hoja("Portada"); po.set("A1", E.nombre, S.titulo).set("A3", "Reporte de ventas", S.negrita).ancho("A", 40);
      return { libro: cierre(L, est, 9), E };
    },
    revisar(lect, est) {
      const D = this.datos(est), notas = [], inds = [];
      const pe = lect.hojas["Pedidos"] || { validaciones: [] }, V = pe.validaciones || [];
      let a = 0;
      if (V.length >= 3) a++; else notas.push(`Pedidos: encontré ${V.length} validación(es). Se piden 3 (B4, B5 y B6).`);
      if (V.some((x) => x.tipo === "list")) a++; else notas.push("Pedidos: falta una validación de tipo Lista.");
      if (V.some((x) => x.tipo === "whole" || x.tipo === "decimal")) a++; else notas.push("Pedidos: falta la validación de número entero en la cantidad.");
      if (V.some((x) => x.mensaje)) a++; else notas.push("Pedidos: ninguna validación tiene mensaje de entrada.");
      const cod = String(lect.celda("Pedidos", "B5").v || "").trim(), prod = D.E.productos.find((p) => p.codigo.toLowerCase() === cod.toLowerCase()), cant = num(lect.celda("Pedidos", "B6").v);
      if (prod && cant) { const r = revisarCeldas(lect, "Pedidos", [{ ref: "B7", esperado: prod.precio }, { ref: "B8", esperado: prod.precio * cant }], notas); a += r.ok; }
      else notas.push("Pedidos: elegí un código (B5) y una cantidad (B6) para revisar el precio y el total.");
      inds.push(indicador("I1", "Restringe las celdas de entrada con validación de datos y mensaje de ayuda.", nivelDe(a, 6), `${V.length} validación(es); ${a} de 6 requisitos`));
      const ctr = lect.controles || [], combo = ctr.find((x) => /^(Drop|List)$/i.test(x.tipo)), casilla = ctr.find((x) => /^Check(Box)?$/i.test(x.tipo));
      let b = 0;
      if (combo) { b++; if (/B\$?3$/i.test(combo.vinculo)) b++; else notas.push("Panel: el cuadro combinado no está vinculado a B3."); } else notas.push("Panel: no encontré el cuadro combinado.");
      if (casilla) b++; else notas.push("Panel: no encontré la casilla de verificación.");
      const k = num(lect.celda("Panel", "B3").v), iva = lect.celda("Panel", "B4").v;
      if (k >= 1 && k <= 6) {
        const ventas = D.meses[k - 1].v, conIva = iva === true || String(iva).toUpperCase() === "TRUE" || String(iva).toUpperCase() === "VERDADERO";
        const r = revisarCeldas(lect, "Panel", [{ ref: "C6", esperado: ventas }, { ref: "C7", esperado: conIva ? ventas * (1 + IVA) : ventas, tol: 1 }], notas); b += r.ok;
      } else notas.push("Panel: B3 debe tener el número del mes elegido (1 a 6).");
      inds.push(indicador("I2", "Vincula controles de formulario a celdas para que el panel cambie al elegir una opción.", nivelDe(b, 5), `${ctr.length} control(es); ${b} de 5 requisitos`));
      const rp = lect.hojas["Reporte"] || {}, im = rp.impresion || {}, po = (lect.hojas["Portada"] || {}).dibujo || {};
      let c = 0;
      if (im.horizontal) c++; else notas.push("Reporte: la orientación no es horizontal.");
      if (im.ajustada) c++; else notas.push("Reporte: no está ajustado a 1 página de ancho.");
      if (im.area) c++; else notas.push("Reporte: falta establecer el área de impresión.");
      if (im.encabezado && im.encabezado.toLowerCase().includes(D.E.nombre.toLowerCase())) c++; else notas.push("Reporte: el encabezado debe llevar el nombre de la empresa.");
      if (/&P/.test(im.pie || "")) c++; else notas.push("Reporte: el pie de página debe llevar el número de página.");
      if ((po.imagenes || 0) + (po.formas || 0) + (po.smartart || 0) > 0) c++; else notas.push("Portada: no encontré imagen, forma, SmartArt ni WordArt.");
      inds.push(indicador("I3", "Configura el reporte para imprimir con encabezado, pie, área de impresión y portada.", nivelDe(c, 6), `${c} de 6 requisitos`));
      const vba = lect.vba, asign = lect.macrosAsignadas || [];
      const nombreMacro = (x) => x.replace(/^.*!/, "").replace(/^'|'$/g, "");
      let n4 = 0, ev;
      if (vba && vba.modulos.length && asign.length) { n4 = 3; ev = `Macro en ${vba.modulos.join(", ")} asignada a ${asign.map(nombreMacro).join(", ")}`; }
      else if (vba && vba.modulos.length) { n4 = 2; ev = "Macro grabada, sin botón"; notas.push("La macro existe, pero no está asignada a ningún botón."); }
      else if (asign.length) { n4 = 1; ev = "Botón con macro, pero el archivo no trae la macro"; notas.push("El botón apunta a una macro, pero el archivo no la tiene. Guardalo como «Libro de Excel habilitado para macros (.xlsm)»."); }
      else { ev = "Sin macro"; notas.push("No encontré ninguna macro. Grabala, asignala a un botón y guardá como .xlsm."); }
      inds.push(indicador("I4", "Graba una macro que dé formato al reporte y la asigna a un botón que funcione.", n4, ev, ["Hay un botón, pero el archivo no trae la macro.", "La macro está grabada, pero no tiene botón.", "Macro grabada y asignada a un botón."]));
      return cerrarRevision(9, est, lect, inds, notas);
    },
  });

  // ======================= PRUEBA FINAL (estilo MOS) =======================
  // Las tareas describen lo que hay que lograr sin decir qué función usar. Se califica con puntos reales (40).
  const PRUEBA = {
    n: 10, titulo: "Prueba final", minutos: 60, total: 50,
    datos(est) {
      const E = empresa(est), R = rng(est, "prueba");
      const vend = R.mezcla(NOMBRES).slice(0, 3).map((n) => n.split(" ")[0]);
      const comision = R.uno([0.03, 0.04, 0.05, 0.06, 0.07, 0.08]);
      const lineas = []; for (let i = 0; i < 20; i++) { const p = R.uno(E.productos); lineas.push({ cod: p.codigo, vend: R.uno(vend), cant: R.ent(1, 9), precio: p.precio }); }
      lineas.forEach((l) => (l.total = l.cant * l.precio));
      const tg = lineas.reduce((s, l) => s + l.total, 0);
      const umbral = red((tg / 20) * R.entre(0.9, 1.3), 1000);
      lineas.forEach((l) => (l.clase = l.total > umbral ? "Alta" : "Normal"));
      const porV = vend.map((v) => lineas.filter((l) => l.vend === v).reduce((s, l) => s + l.total, 0));
      lineas.forEach((l) => (l.codigo = l.vend.slice(0, 3).toUpperCase() + "-" + l.cod));
      const prestamo = red(R.entre(1000000, 6000000), 50000), tasaP = R.uno([0.09, 0.1, 0.11, 0.12]), plazoP = R.uno([12, 24, 36]);
      return { E, vend, comision, lineas, tg, iva: r2(tg * IVA), umbral, porV, com: porV.map((x) => r2(x * comision)), altas: lineas.filter((l) => l.clase === "Alta").length,
        prestamo, tasaP, plazoP, cuotaP: cuotaDe(tasaP / 12, plazoP, prestamo) };
    },
    tareas: [
      ["T1", "En «Ventas», columna E, traé el precio de cada línea desde «Catálogo» a partir del código del producto.", 6],
      ["T2", "En la columna F, calculá el total de cada línea.", 4],
      ["T3", "En «Resultados», C5, obtené el total vendido de todas las líneas.", 4],
      ["T4", "En C6, calculá el IVA del total vendido usando la tasa de «Parámetros», de forma que se actualice si la tasa cambia.", 4],
      ["T5", "En «Ventas», columna G, mostrá «Alta» cuando el total de la línea supere el umbral de «Parámetros» y «Normal» en los demás casos.", 6],
      ["T6", "En «Resultados», C9 a C11, obtené cuánto vendió en total cada vendedor.", 6],
      ["T7", "En D9 a D11, calculá la comisión de cada vendedor con el porcentaje de «Parámetros».", 6],
      ["T8", "En C13, indicá cuántas líneas quedaron clasificadas como «Alta».", 4],
      ["T9", "En «Ventas», columna H, armá un código para cada línea con las 3 primeras letras del vendedor en mayúsculas, un guion y el código del producto (ej.: SOF-P03).", 5],
      ["T10", "En «Resultados», C15, calculá la cuota mensual del préstamo de «Parámetros» (monto, tasa anual y plazo en meses).", 5],
    ],
    generar(est) {
      const D = this.datos(est);
      const { E, L } = libroBase(est, 10, this.titulo, [`Tenés ${this.minutos} minutos. Valor total: ${this.total} puntos.`, ...this.tareas.map(([c, t, p]) => `${c} (${p} pts). ${t}`)]);
      const c = L.hoja("Catálogo"); c.set("A1", "Catálogo de " + E.nombre, S.titulo); c.fila(4, "A", ["Código", "Producto", "Precio"], S.cabecera);
      E.productos.forEach((p, i) => c.set("A" + (5 + i), p.codigo, S.dato).set("B" + (5 + i), p.nombre, S.dato).set("C" + (5 + i), p.precio, S.datoMon));
      c.ancho("A", 10).ancho("B", 26).ancho("C", 14);
      const pa = L.hoja("Parámetros"); pa.set("A1", "Parámetros", S.titulo).set("A3", "Tasa de IVA", S.negrita).set("B3", IVA, S.datoPct).set("A4", "Porcentaje de comisión", S.negrita).set("B4", D.comision, S.datoPct).set("A5", "Umbral de venta alta", S.negrita).set("B5", D.umbral, S.datoMon)
        .set("A6", "Monto del préstamo", S.negrita).set("B6", D.prestamo, S.datoMon).set("A7", "Tasa anual del préstamo", S.negrita).set("B7", D.tasaP, S.datoPct).set("A8", "Plazo (meses)", S.negrita).set("B8", D.plazoP, S.dato).ancho("A", 26).ancho("B", 16);
      const v = L.hoja("Ventas"); v.set("A1", "Ventas del día · " + E.nombre, S.titulo); v.fila(4, "A", ["N.°", "Código", "Vendedor", "Cantidad", "Precio", "Total", "Clasificación", "Código de línea"], S.cabecera);
      D.lineas.forEach((l, i) => { const r = 5 + i; v.set("A" + r, i + 1, S.dato).set("B" + r, l.cod, S.dato).set("C" + r, l.vend, S.dato).set("D" + r, l.cant, S.dato).set("E" + r, null, S.entradaMon).set("F" + r, null, S.entradaMon).set("G" + r, null, S.entradaTxt).set("H" + r, null, S.entradaTxt); });
      v.ancho("H", 16).ancho("A", 6).ancho("B", 10).ancho("C", 14).ancho("D", 10).ancho("E", 14).ancho("F", 16).ancho("G", 14);
      const rs = L.hoja("Resultados"); rs.set("A1", "Resultados", S.titulo);
      rs.set("B5", "Total vendido", S.dato).set("C5", null, S.entradaMon).set("B6", "IVA del total vendido", S.dato).set("C6", null, S.entradaMon);
      rs.fila(8, "B", ["Vendedor", "Total vendido", "Comisión"], S.cabecera);
      D.vend.forEach((n, i) => rs.set("B" + (9 + i), n, S.dato).set("C" + (9 + i), null, S.entradaMon).set("D" + (9 + i), null, S.entradaMon));
      rs.set("B13", "Líneas «Alta»", S.dato).set("C13", null, S.entrada).set("B15", "Cuota mensual del préstamo", S.dato).set("C15", null, S.entradaMon).ancho("B", 24).ancho("C", 18).ancho("D", 16);
      return { libro: cierre(L, est, 10), E };
    },
    revisar(lect, est) {
      const D = this.datos(est), notas = [], tareas = [];
      const pts = (r, max) => Math.round(((max * r.ok) / r.total) * 2) / 2;
      const T = (k, r, extra) => { const [c, t, max] = this.tareas[k]; let p = pts(r, max); if (extra) p = Math.min(p, extra); tareas.push({ cod: c, texto: t, max, puntos: p, evidencia: `${r.ok} de ${r.total} correctos` }); };
      T(0, revisarCeldas(lect, "Ventas", D.lineas.map((l, i) => ({ ref: "E" + (5 + i), esperado: l.precio })), notas));
      T(1, revisarCeldas(lect, "Ventas", D.lineas.map((l, i) => ({ ref: "F" + (5 + i), esperado: l.total })), notas));
      T(2, revisarCeldas(lect, "Resultados", [{ ref: "C5", esperado: D.tg }], notas));
      const f6 = String(lect.celda("Resultados", "C6").f || ""), lit = /0[.,]13|13\s*%/.test(f6);
      if (lit) notas.push("Resultados!C6: la tasa está escrita dentro de la fórmula; no se actualizaría si cambia la tasa.");
      T(3, revisarCeldas(lect, "Resultados", [{ ref: "C6", esperado: D.iva, tol: 1 }], notas), lit ? 2 : null);
      T(4, revisarCeldas(lect, "Ventas", D.lineas.map((l, i) => ({ ref: "G" + (5 + i), esperado: l.clase, texto: true })), notas));
      T(5, revisarCeldas(lect, "Resultados", D.porV.map((x, i) => ({ ref: "C" + (9 + i), esperado: x })), notas));
      const f7 = String(lect.celda("Resultados", "D9").f || ""), lit7 = /0[.,]0\d|\d\s*%/.test(f7);
      if (lit7) notas.push("Resultados!D9: el porcentaje de comisión está escrito dentro de la fórmula.");
      T(6, revisarCeldas(lect, "Resultados", D.com.map((x, i) => ({ ref: "D" + (9 + i), esperado: x, tol: 1 })), notas), lit7 ? 3 : null);
      T(7, revisarCeldas(lect, "Resultados", [{ ref: "C13", esperado: D.altas }], notas));
      T(8, revisarCeldas(lect, "Ventas", D.lineas.map((l, i) => ({ ref: "H" + (5 + i), esperado: l.codigo, exacto: true })), notas));
      T(9, revisarCeldas(lect, "Resultados", [{ ref: "C15", esperado: D.cuotaP, tol: 1 }], notas));
      const R = cerrarRevision(10, est, lect, [], notas);
      const puntos = tareas.reduce((s, t) => s + t.puntos, 0);
      return Object.assign(R, { prueba: true, tareas, indicadores: [], puntos, total: this.total, nota: Math.round((puntos * 100) / this.total * 100) / 100 });
    },
  };

  // ======================= RETO DE BIENVENIDA (7 días) =======================
  const RETOS7 = [
    { t: "¿Dónde está la celda?", tabla: [["", "A", "B"], ["1", "Producto", "Precio"], ["2", "Café", "₡1 200"]], p: "¿En qué celda está el precio del café?", o: ["A2", "B2", "B1"], ok: 1, e: "Primero va la columna (B) y luego la fila (2)." },
    { t: "Tu primera fórmula", tabla: [["", "A", "B", "C"], ["1", "Cantidad", "Precio", "Total"], ["2", "3", "₡500", "?"]], p: "¿Qué escribís en C2 para el total?", o: ["=3*500", "=A2*B2", "A2*B2"], ok: 1, e: "Con referencias (A2, B2) el total cambia solo si cambia un dato. Toda fórmula empieza con =." },
    { t: "Sumar un rango", tabla: [["", "A"], ["1", "₡1 000"], ["2", "₡2 500"], ["3", "₡700"], ["4", "?"]], p: "¿Cuál fórmula suma A1 a A3?", o: ["=SUMA(A1:A3)", "=SUMA(A1;A3)", "=A1:A3"], ok: 0, e: "Los dos puntos (:) indican un rango: desde A1 hasta A3." },
    { t: "El promedio", tabla: [["", "A"], ["1", "8"], ["2", "6"], ["3", "10"]], p: "¿Qué da =PROMEDIO(A1:A3)?", o: ["24", "8", "10"], ok: 1, e: "(8 + 6 + 10) ÷ 3 = 8." },
    { t: "El signo $", tabla: [["", "A", "B"], ["1", "IVA", "13 %"], ["2", "Monto", "IVA"], ["3", "₡10 000", "=A3*$B$1"]], p: "Si copiás B3 hacia abajo, ¿qué pasa con $B$1?", o: ["Cambia a B2", "Se queda en B1", "Da error"], ok: 1, e: "El $ fija la celda: así todas las filas usan la misma tasa." },
    { t: "Decidir con SI", tabla: [["", "A", "B"], ["1", "Saldo", "Estado"], ["2", "4", "?"]], p: "Con =SI(A2<5;\"Reponer\";\"OK\"), ¿qué aparece en B2?", o: ["OK", "Reponer", "4"], ok: 1, e: "4 es menor que 5, así que se cumple la condición." },
    { t: "Contar con condición", tabla: [["", "A"], ["1", "Heredia"], ["2", "Cartago"], ["3", "Heredia"]], p: "¿Qué da =CONTAR.SI(A1:A3;\"Heredia\")?", o: ["1", "2", "3"], ok: 1, e: "Hay dos celdas que dicen Heredia." },
  ];

  // ======================= DEMOSTRACIONES ANIMADAS =======================
  // Una por misión: se ve una hoja pequeña donde se escribe la fórmula y aparece el resultado.
  const DEMOS = {
    1: { cols: ["Producto", "Precio", "Existencias", "Valor"], filas: [["Cuaderno", 1500, 10, ""], ["Lapicero", 400, 25, ""], ["Goma", 300, 12, ""], ["", "", "Total", ""]],
      pasos: [["D2", "=B2*C2", 15000, "Precio × existencias, usando las celdas."], ["D3", "=B3*C3", 10000, "Al arrastrar, la fila cambia sola."], ["D4", "=B4*C4", 3600, ""], ["D5", "=SUMA(D2:D4)", 28600, "SUMA de todo el rango."]] },
    2: { cols: ["Código", "Cantidad", "Precio", "Importe"], filas: [["P03", 2, "", ""], ["P01", 3, "", ""], ["", "", "Subtotal", ""], ["", "", "IVA 13 %", ""]],
      pasos: [["C2", "=BUSCARV(A2;Productos!$A$5:$C$12;3;FALSO)", 2500, "Busca el código P03 y trae su precio."], ["D2", "=B2*C2", 5000, ""], ["C3", "=BUSCARV(A3;Productos!$A$5:$C$12;3;FALSO)", 1200, ""], ["D3", "=B3*C3", 3600, ""], ["D4", "=SUMA(D2:D3)", 8600, ""], ["D5", "=D4*Parámetros!$B$3", 1118, "La tasa con $ para que no se corra."]] },
    3: { cols: ["Detalle", "Entrada", "Salida", "Saldo", "Estado"], filas: [["Inicial", "", "", 12, ""], ["Venta", 0, 5, "", ""], ["Venta", 0, 4, "", ""], ["Compra", 15, 0, "", ""]],
      pasos: [["D3", "=D2+B3-C3", 7, "Saldo anterior + entrada − salida."], ["E3", "=SI(D3<8;\"Reponer\";\"OK\")", "Reponer", "Mínimo de 8: hay que reponer."], ["D4", "=D3+B4-C4", 3, ""], ["E4", "=SI(D4<8;\"Reponer\";\"OK\")", "Reponer", ""], ["D5", "=D4+B5-C5", 18, ""], ["E5", "=SI(D5<8;\"Reponer\";\"OK\")", "OK", "Con la compra se recupera."]] },
    4: { cols: ["Mes", "Tipo", "Monto", "", "Ingresos de enero"], filas: [[1, "Ingreso", 50000, "", ""], [1, "Gasto", 20000, "", ""], [2, "Ingreso", 40000, "", ""], [1, "Ingreso", 30000, "", ""]],
      pasos: [["E2", "=SUMAR.SI.CONJUNTO(C2:C5;A2:A5;1;B2:B5;\"Ingreso\")", 80000, "Suma solo lo que es del mes 1 y es ingreso."]] },
    5: { cols: ["Venta", "Producto", "Total", "", "Indicador"], filas: [[1, "Café", 3000, "", ""], [2, "Queque", 8000, "", ""], [3, "Café", 4500, "", ""], [4, "Té", 2000, "", ""]],
      pasos: [["E2", "=PROMEDIO(C2:C5)", 4375, "Venta promedio."], ["E3", "=CONTAR.SI(C2:C5;\">3500\")", 2, "Ventas mayores a ₡3 500."], ["E4", "=SUMAR.SI(B2:B5;\"Café\";C2:C5)", 7500, "Total vendido de café."]] },
    6: { cols: ["Mes", "Ventas", "Gastos", "", "Indicador"], filas: [["Enero", 900000, 600000, "", ""], ["Febrero", 1100000, 700000, "", ""], ["Marzo", 1000000, 650000, "", ""], ["", "", "", "", ""]],
      pasos: [["E2", "=SUMA(B2:B4)-SUMA(C2:C4)", 1050000, "Utilidad del trimestre."], ["E3", "=E2/SUMA(B2:B4)", "35,0 %", "Margen: utilidad ÷ ventas."], ["E4", "=INDICE(A2:A4;COINCIDIR(MAX(B2:B4);B2:B4;0))", "Febrero", "El mes con más ventas."]] },
    7: { cols: ["Código", "Nombre", "Emisión", "Plazo", "Nombre corregido", "Vencimiento", "Antigüedad"], filas: [["hEr-0042", "  mARÍA   bRENES", "10/03/2027", 30, "", "", ""], ["CaR-0107", " luis MORA ", "02/05/2027", 60, "", "", ""]],
      pasos: [["E2", "=NOMPROPIO(ESPACIOS(B2))", "María Brenes", "Quita espacios y corrige mayúsculas."], ["F2", "=C2+D2", "09/04/2027", "Fecha + días = otra fecha."], ["G2", "=SI(F2>=Corte;\"Al día\";SI(Corte-F2<=30;\"1-30\";\"Más de 30\"))", "Más de 30", "SI anidada: cada SI abre otra posibilidad."], ["E3", "=NOMPROPIO(ESPACIOS(B3))", "Luis Mora", ""], ["F3", "=C3+D3", "01/07/2027", ""], ["G3", "=SI(F3>=Corte;\"Al día\";SI(Corte-F3<=30;\"1-30\";\"Más de 30\"))", "Al día", "Con fecha de corte 30/06/2027."]] },
    8: { cols: ["Mes", "Saldo inicial", "Interés", "Abono", "Saldo final"], filas: [[1, 1000000, "", "", ""], [2, "", "", "", ""], [3, "", "", "", ""]],
      pasos: [["C2", "=B2*$C$5", 10000, "Interés = saldo × tasa mensual (1 %)."], ["D2", "=$C$6-C2", 330035, "Abono = cuota (₡340 035) − interés."], ["E2", "=B2-D2", 669965, "Lo que queda debiendo."], ["B3", "=E2", 669965, "El saldo final pasa al mes siguiente."], ["C3", "=B3*$C$5", 6700, ""], ["D3", "=$C$6-C3", 333335, ""], ["E3", "=B3-D3", 336630, ""], ["B4", "=E3", 336630, ""], ["C4", "=B4*$C$5", 3366, ""], ["D4", "=$C$6-C4", 336669, ""], ["E4", "=B4-D4", 0, "Después de la última cuota, el saldo es 0."]] },
    9: { cols: ["Mes", "Ventas", "", "Elegido (B3)", "Con IVA (B4)", "Mostrar"], filas: [["Enero", 900000, "", 2, "VERDADERO", ""], ["Febrero", 1100000, "", "", "", ""], ["Marzo", 1000000, "", "", "", ""]],
      pasos: [["F2", "=INDICE(B2:B4;D2)", 1100000, "El cuadro combinado puso 2 en D2: trae febrero."], ["F3", "=SI(E2;F2*1,13;F2)", 1243000, "La casilla marcada vale VERDADERO: suma el IVA."]] },
  };

  G.EXCEL_CURSO = { misiones: M, prueba: PRUEBA, retos: RETOS7, demos: DEMOS, empresa, codigo, col, NOTA_APROBAR: 70, PESO_MISIONES: 0.7, PESO_PRUEBA: 0.3 };
})(typeof window !== "undefined" ? window : globalThis);

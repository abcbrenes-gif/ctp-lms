/* Mini librería para escribir y leer archivos .xlsx en el navegador (usa JSZip).
   Escribe: hojas, estilos fijos, fórmulas, anchos de columna, hoja oculta.
   Lee: valores guardados, fórmulas, gráficos, tablas dinámicas, hipervínculos y protección. */
(function (G) {
  "use strict";
  // Estilos disponibles (índice en cellXfs)
  const S = { normal: 0, titulo: 1, cabecera: 2, dato: 3, entrada: 4, datoMon: 5, entradaMon: 6, datoPct: 7, nota: 8, negrita: 9, datoFecha: 10, entradaPct: 11, entradaTxt: 12 };
  G.XS = S;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const colNum = (l) => l.split("").reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
  const colLetra = (n) => { let s = ""; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  const partir = (ref) => { const m = /^([A-Z]+)(\d+)$/.exec(ref); return [colNum(m[1]), +m[2]]; };
  G.XL = { colNum, colLetra, partir };

  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="2"><numFmt numFmtId="164" formatCode="&quot;₡&quot;#,##0.00"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts>
<fonts count="5">
<font><sz val="11"/><name val="Arial"/></font>
<font><b/><sz val="14"/><color rgb="FF1D6E64"/><name val="Arial"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font>
<font><b/><sz val="11"/><name val="Arial"/></font>
<font><i/><sz val="9"/><color rgb="FF555555"/><name val="Arial"/></font>
</fonts>
<fills count="5">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF1D6E64"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFEEEEEE"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFFFF2B3"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left style="thin"><color rgb="FFBBBBBB"/></left><right style="thin"><color rgb="FFBBBBBB"/></right><top style="thin"><color rgb="FFBBBBBB"/></top><bottom style="thin"><color rgb="FFBBBBBB"/></bottom><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="13">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1"/>
<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1"/>
<xf numFmtId="164" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="164" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="10" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="165" fontId="0" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="10" fontId="0" fillId="4" borderId="1" xfId="0" applyNumberFormat="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFill="1" applyBorder="1"/>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

  class Hoja {
    constructor(nombre, oculta) { this.nombre = nombre; this.oculta = !!oculta; this.celdas = {}; this.anchos = {}; this.validaciones = []; }
    set(ref, v, estilo) { this.celdas[ref] = { v, s: estilo || 0 }; return this; }
    f(ref, formula, estilo) { this.celdas[ref] = { f: formula.replace(/^=/, ""), s: estilo || 0 }; return this; }
    fila(fila, colIni, valores, estilo) { valores.forEach((v, i) => this.set(colLetra(colNum(colIni) + i) + fila, v, Array.isArray(estilo) ? estilo[i] : estilo)); return this; }
    ancho(col, w) { this.anchos[colNum(col)] = w; return this; }
    lista(rango, opciones) { this.validaciones.push({ rango, opciones }); return this; }
    xml() {
      const filas = {};
      for (const [ref, c] of Object.entries(this.celdas)) { const [col, r] = partir(ref); (filas[r] = filas[r] || []).push([col, ref, c]); }
      const cuerpo = Object.keys(filas).map(Number).sort((a, b) => a - b).map((r) => {
        const cs = filas[r].sort((a, b) => a[0] - b[0]).map(([, ref, c]) => {
          const s = c.s ? ` s="${c.s}"` : "";
          if (c.f !== undefined) return `<c r="${ref}"${s}><f>${esc(c.f)}</f></c>`;
          if (c.v === null || c.v === undefined || c.v === "") return `<c r="${ref}"${s}/>`;
          if (typeof c.v === "number") return `<c r="${ref}"${s}><v>${c.v}</v></c>`;
          return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`;
        }).join("");
        return `<row r="${r}">${cs}</row>`;
      }).join("");
      const cols = Object.keys(this.anchos).length ? `<cols>${Object.entries(this.anchos).sort((a, b) => a[0] - b[0]).map(([c, w]) => `<col min="${c}" max="${c}" width="${w}" customWidth="1"/>`).join("")}</cols>` : "";
      const dv = this.validaciones.length ? `<dataValidations count="${this.validaciones.length}">${this.validaciones.map((d) => `<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${d.rango}"><formula1>"${esc(d.opciones.join(","))}"</formula1></dataValidation>`).join("")}</dataValidations>` : "";
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${cols}<sheetData>${cuerpo}</sheetData>${dv}</worksheet>`;
    }
  }

  class Libro {
    constructor(autor) { this.hojas = []; this.autor = autor || "Aula Fácil"; this.activa = 0; }
    hoja(nombre, oculta) { const h = new Hoja(nombre, oculta); this.hojas.push(h); return h; }
    async blob() {
      const z = new (G.JSZip || JSZip)(), n = this.hojas.length;
      z.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>${this.hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`);
      z.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`);
      z.file("docProps/core.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:creator>${esc(this.autor)}</dc:creator></cp:coreProperties>`);
      z.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView activeTab="${this.activa}"/></bookViews><sheets>${this.hojas.map((h, i) => `<sheet name="${esc(h.nombre)}" sheetId="${i + 1}"${h.oculta ? ' state="veryHidden"' : ""} r:id="rId${i + 1}"/>`).join("")}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`);
      z.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${this.hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${n + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
      z.file("xl/styles.xml", STYLES);
      this.hojas.forEach((h, i) => z.file(`xl/worksheets/sheet${i + 1}.xml`, h.xml()));
      return z.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", compression: "DEFLATE" });
    }
  }
  G.XLibro = Libro;

  // ---------- lectura (sin DOMParser: sirve en el navegador y en el servidor) ----------
  const dec = (t) => String(t).replace(/&(lt|gt|amp|quot|apos|#\d+|#x[0-9a-f]+);/gi, (m, e) => ({ lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" }[e.toLowerCase()] || (e[1] === "x" || e[1] === "X" ? String.fromCharCode(parseInt(e.slice(2), 16)) : String.fromCharCode(+e.slice(1)))));
  const attr = (s, n) => { const m = new RegExp("(?:^|\\s)" + n + '="([^"]*)"').exec(s); return m ? dec(m[1]) : null; };
  const textos = (s) => { const out = []; const re = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g; let m; while ((m = re.exec(s))) out.push(dec(m[1])); return out.join(""); };
  async function leer(buffer) {
    const JZ = G.JSZip || (typeof JSZip !== "undefined" ? JSZip : null);
    const z = await JZ.loadAsync(buffer);
    const txt = async (p) => (z.file(p) ? z.file(p).async("string") : null);
    const wb = (await txt("xl/workbook.xml")) || "", rels = (await txt("xl/_rels/workbook.xml.rels")) || "";
    const relMap = {}; let m;
    const reR = /<Relationship\b([^>]*)\/?>/g; while ((m = reR.exec(rels))) relMap[attr(m[1], "Id")] = attr(m[1], "Target");
    const ssTxt = await txt("xl/sharedStrings.xml"), shared = [];
    if (ssTxt) { const reS = /<si>([\s\S]*?)<\/si>|<si\/>/g; while ((m = reS.exec(ssTxt))) shared.push(m[1] ? textos(m[1]) : ""); }
    const hojas = {};
    const reH = /<sheet\b([^>]*)\/?>/g;
    while ((m = reH.exec(wb))) {
      const a = m[1], nombre = attr(a, "name"), rid = attr(a, "r:id") || attr(a, "[a-zA-Z0-9]+:id");
      let ruta = (relMap[rid] || "").replace(/^\/?xl\//, "").replace(/^\//, "");
      const s = await txt("xl/" + ruta); if (!s) continue;
      const celdas = {}; let c;
      const reC = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
      while ((c = reC.exec(s))) {
        const ca = c[1], cuerpo = c[2] || "", ref = attr(ca, "r"), t = attr(ca, "t");
        const fm = /<f\b([^>]*?)(?:\/>|>([\s\S]*?)<\/f>)/.exec(cuerpo), vm = /<v>([\s\S]*?)<\/v>/.exec(cuerpo);
        let v = null;
        if (t === "inlineStr") v = textos(cuerpo);
        else if (vm && vm[1] !== "") { v = dec(vm[1]); if (t === "s") v = shared[+v]; else if (t === "str" || t === "e") v = String(v); else if (t === "b") v = v === "1"; else v = Number(v); }
        celdas[ref] = { v, f: fm ? (fm[2] ? dec(fm[2]) : "(compartida)") : null };
      }
      hojas[nombre] = { celdas, estado: attr(a, "state") || "visible", hipervinculos: (s.match(/<hyperlink\b/g) || []).length, protegida: /<sheetProtection\b[^>]*\bsheet="(1|true)"/.test(s) };
    }
    const archivos = Object.keys(z.files);
    const core = (await txt("docProps/core.xml")) || "";
    return {
      hojas,
      graficos: archivos.filter((p) => /^xl\/charts\/chart\d*\.xml$/.test(p)).length,
      dinamicas: archivos.filter((p) => /^xl\/pivotTables\/pivotTable\d*\.xml$/.test(p)).length,
      autor: dec((/<dc:creator>([^<]*)</.exec(core) || [])[1] || ""),
      celda(hoja, ref) { const h = this.hojas[hoja]; return (h && h.celdas[ref]) || { v: null, f: null }; },
    };
  }
  G.XLeer = leer;
})(typeof window !== "undefined" ? window : globalThis);

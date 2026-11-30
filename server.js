// Servidor para correr la plataforma en un VPS propio (Hostinger), sin Vercel.
// Sirve los archivos estáticos (con URLs limpias, como Vercel) y las funciones de /api
// con la misma interfaz que Vercel: req.query, req.body, res.status().json().
// Uso: node server.js   (puerto 3000 por defecto; nginx queda delante con HTTPS)
const http = require("http");
const fs = require("fs");
const path = require("path");
const { URL } = require("url");

// Variables de entorno desde .env (sin dependencias extra)
try {
  fs.readFileSync(path.join(__dirname, ".env"), "utf8").split(/\r?\n/).forEach(l => {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  });
} catch (e) {}

const RAIZ = __dirname;
const PUERTO = +process.env.PORT || 3000;
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".gif": "image/gif", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".webp": "image/webp", ".pdf": "application/pdf", ".woff2": "font/woff2", ".woff": "font/woff", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".txt": "text/plain; charset=utf-8", ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
const PRIVADO = /^\/(\.env|\.git|node_modules|lib|server\.js|package(-lock)?\.json|deploy)(\/|$)/;

// Reescrituras de vercel.json (/api/x → /api/ia?fn=x)
let REESCRIBIR = [];
try { REESCRIBIR = JSON.parse(fs.readFileSync(path.join(RAIZ, "vercel.json"), "utf8")).rewrites || []; } catch (e) {}

function adaptarRes(res) {
  res.status = c => { res.statusCode = c; return res; };
  res.json = o => { if (!res.headersSent) res.setHeader("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(o)); return res; };
  res.send = b => { if (typeof b === "object" && !Buffer.isBuffer(b)) return res.json(b); res.end(b); return res; };
  return res;
}
function leerCuerpo(req) {
  return new Promise(ok => {
    const partes = []; let tam = 0;
    req.on("data", c => { tam += c.length; if (tam > 25 * 1024 * 1024) { req.destroy(); return; } partes.push(c); });
    req.on("end", () => {
      const txt = Buffer.concat(partes).toString("utf8");
      const tipo = String(req.headers["content-type"] || "");
      if (!txt) return ok(undefined);
      if (tipo.includes("application/json")) { try { return ok(JSON.parse(txt)); } catch (e) { return ok(txt); } }
      if (tipo.includes("application/x-www-form-urlencoded")) return ok(Object.fromEntries(new URLSearchParams(txt)));
      ok(txt);
    });
    req.on("error", () => ok(undefined));
  });
}
const cacheFn = {};
function funcion(nombre) {
  if (!/^[a-z0-9-]+$/.test(nombre)) return null;
  const f = path.join(RAIZ, "api", nombre + ".js");
  if (!fs.existsSync(f)) return null;
  return cacheFn[nombre] || (cacheFn[nombre] = require(f));
}

async function atender(req, res) {
  adaptarRes(res);
  let u = new URL(req.url, "http://local");
  let ruta = decodeURIComponent(u.pathname);
  const r = REESCRIBIR.find(x => x.source === ruta);
  if (r) u = new URL(r.destination, "http://local"), ruta = u.pathname;

  if (ruta.startsWith("/api/")) {
    const h = funcion(ruta.slice(5).replace(/\.js$/, ""));
    if (!h) return res.status(404).json({ error: "Función no encontrada" });
    req.query = Object.fromEntries(u.searchParams);
    if (!["GET", "HEAD"].includes(req.method)) req.body = await leerCuerpo(req);
    try { await h(req, res); } catch (e) { console.error(ruta, e); if (!res.headersSent) res.status(500).json({ error: "Error del servidor" }); }
    return;
  }
  if (PRIVADO.test(ruta) || ruta.includes("..")) { res.statusCode = 404; return res.end("No encontrado"); }
  let f = path.join(RAIZ, ruta);
  const cands = ruta.endsWith("/") ? [path.join(f, "index.html")] : [f, f + ".html", path.join(f, "index.html")];
  f = cands.find(c => { try { return fs.statSync(c).isFile(); } catch (e) { return false; } });
  if (!f) { res.statusCode = 404; res.setHeader("Content-Type", "text/html; charset=utf-8"); return res.end('<h1>Página no encontrada</h1><p><a href="/">Ir a la plataforma</a></p>'); }
  const ext = path.extname(f).toLowerCase();
  res.setHeader("Content-Type", TIPOS[ext] || "application/octet-stream");
  res.setHeader("Cache-Control", ext === ".html" || ruta === "/sw.js" || ruta === "/manifest.json" ? "no-cache" : "public, max-age=3600");
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(f).pipe(res);
}

http.createServer((req, res) => { atender(req, res).catch(e => { console.error(e); try { res.statusCode = 500; res.end("Error"); } catch (x) {} }); })
  .listen(PUERTO, "127.0.0.1", () => console.log("Plataforma CTP en http://127.0.0.1:" + PUERTO));

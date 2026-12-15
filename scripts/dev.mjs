// Lokale testserver: serveert de pagina en /api/extract zoals Vercel dat doet.
// Gebruik: node scripts/dev.mjs [poort]   (ANTHROPIC_API_KEY of `ant auth login` nodig voor echte extractie)
import http from "http";
import { readFile } from "fs/promises";
import { extname, join, normalize } from "path";
import { fileURLToPath } from "url";
import handler from "../api/extract.js";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const port = Number(process.argv[2] || 5181);
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".pdf": "application/pdf", ".png": "image/png", ".jsx": "text/plain; charset=utf-8" };

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://x");
    if (url.pathname === "/api/extract") {
      let raw = "";
      for await (const c of req) raw += c;
      let body = null;
      try { body = JSON.parse(raw); } catch {}
      const r = {
        status(c) { res.statusCode = c; return r; },
        json(o) { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(o)); return r; },
      };
      return handler({ method: req.method, body }, r);
    }
    const p = normalize(decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname)).replace(/^([/\\])+/, "");
    if (p.startsWith("..") || p.includes("node_modules")) { res.statusCode = 403; return res.end(); }
    try {
      const data = await readFile(join(root, p));
      res.setHeader("content-type", MIME[extname(p)] || "application/octet-stream");
      res.end(data);
    } catch {
      res.statusCode = 404;
      res.end("Niet gevonden");
    }
  })
  .listen(port, () => console.log(`AutoFlow AI lokaal: http://localhost:${port}`));

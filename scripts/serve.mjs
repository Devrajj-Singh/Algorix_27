/** Minimal static server for previewing the exported site in ./out */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { resolve } from "node:path";

const root = resolve("out");
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml", ".json": "application/json" };

export function serve(port = Number(process.env.PORT ?? 4173)) {
  const server = createServer(async (req, res) => {
    try {
      let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (base && path.startsWith(base)) path = path.slice(base.length) || "/";
      let file = normalize(join(root, path));
      if (file !== root && !file.startsWith(root + sep)) throw new Error("outside root");
      try {
        if ((await stat(file)).isDirectory()) file = join(file, "index.html");
      } catch (err) {
        // Next.js 16 static export places segment payloads in __next.<seg>/__PAGE__.txt while prefetch requests dotted paths.
        const m = path.match(/^(.*\/__next\.[^/.]+)\.(__PAGE__\.txt)$/);
        if (!m) throw err;
        file = normalize(join(root, `${m[1]}/${m[2]}`));
        if (!file.startsWith(root + sep)) throw err;
      }
      res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" });
      res.end(await readFile(file));
    } catch {
      res.writeHead(404, { "content-type": types[".html"] });
      res.end(await readFile(join(root, "404.html")).catch(() => "Not found"));
    }
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok(server)));
}

if (process.argv[1]?.endsWith("serve.mjs")) {
  await serve();
  console.log(`Preview: http://127.0.0.1:${process.env.PORT ?? 4173}${base}/`);
}

import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
const port = Number(process.env.PORT || 8080);
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".map": "application/json",
};
http
  .createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(
        new URL(req.url, "http://localhost").pathname,
      );
      const file = path.resolve(root, "." + pathname);
      if (file !== root && !file.startsWith(root + path.sep)) {
        res.writeHead(403).end("Forbidden");
        return;
      }
      const target = (await stat(file)).isDirectory()
        ? path.join(file, "index.html")
        : file;
      const data = await readFile(target);
      res.writeHead(200, {
        "Content-Type":
          mime[path.extname(target)] || "application/octet-stream",
        "Cache-Control":
          path.extname(target) === ".html" || target.endsWith("sw.js")
            ? "no-cache"
            : "public, max-age=3600",
      });
      res.end(data);
    } catch {
      res
        .writeHead(404, { "Content-Type": "text/plain; charset=utf-8" })
        .end("找不到檔案。請先確認已執行 npm run build。");
    }
  })
  .listen(port, "127.0.0.1", () =>
    console.log(`HUMAN LAB 已啟動：http://127.0.0.1:${port}\n按 Ctrl+C 結束。`),
  );

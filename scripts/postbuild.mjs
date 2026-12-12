import { readFile, writeFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
const files = [
  "/",
  "/index.html",
  "/favicon.svg",
  "/manifest.webmanifest",
  ...(await readdir("dist/assets"))
    .filter((x) => !x.endsWith(".map"))
    .map((x) => "/assets/" + x),
];
const version = createHash("sha256")
  .update(await readFile("dist/index.html"))
  .digest("hex")
  .slice(0, 12);
const worker = `const CACHE='human-lab-${version}';
const FILES=${JSON.stringify(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('human-lab-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;const path=new URL(e.request.url).pathname;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('/index.html')));return;}if(FILES.includes(path))e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request)));});
`;
await writeFile("dist/sw.js", worker);
console.log("Offline application cache generated:", files.length, "resources");

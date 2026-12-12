const CACHE='human-lab-cb0493a0c66b';
const FILES=["/","/index.html","/favicon.svg","/manifest.webmanifest","/assets/index-BvBcWk0g.js","/assets/index-q9OceqlY.css"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('human-lab-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;const path=new URL(e.request.url).pathname;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('/index.html')));return;}if(FILES.includes(path))e.respondWith(caches.match(e.request).then(cached=>cached||fetch(e.request)));});

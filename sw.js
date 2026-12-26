// Offline-first service worker. Bump CACHE when you ship a new version.
const CACHE = "peptide-tracker-v1.12.0";
const ASSETS = ["./", "./index.html", "./manifest.webmanifest", "./app-1.js", "./app-2.js", "./app-3.js", "./app-4.js", "./app-5.js", "./app-6.js", "./app-7.js", "./app-8.js", "./app-9.js", "./app-10.js", "./app-11.js", "./app-12.js", "./app-13.js", "./app-14.js", "./app-15.js", "./app-16.js", "./logo.svg?v=1106", "./icons/icon.svg", "./icons/maskable.svg"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => self.clients.matchAll({type:"window"})).then(cs => cs.forEach(c => { try { c.navigate(c.url); } catch (e) {} })));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Pages: try the network first so updates arrive, fall back to cache offline.
  if (req.mode === "navigate") {
    e.respondWith(fetch(req, { cache: "no-store" }).then(r => { caches.open(CACHE).then(c => c.put("./index.html", r.clone())); return r; }).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); return r; })));
});

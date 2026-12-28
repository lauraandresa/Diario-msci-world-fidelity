const CACHE = 'ledger-v4';
const ASSETS = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  );
  self.clients.claim();
});

// Red primero, caché solo como respaldo sin conexión: así, cuando subes una
// versión nueva de index.html, la ves al recargar (antes se quedaba la vieja
// en caché hasta recargar dos veces). Los precios (/data/) nunca se cachean aquí.
self.addEventListener('fetch', e=>{
  const url = e.request.url;
  if(e.request.method !== 'GET') return;
  if(!url.startsWith(self.location.origin)) return;
  if(url.includes('/data/')) return;
  e.respondWith(
    fetch(e.request).then(res=>{
      const copy = res.clone();
      caches.open(CACHE).then(c=>c.put(e.request, copy));
      return res;
    }).catch(()=>caches.match(e.request))
  );
});

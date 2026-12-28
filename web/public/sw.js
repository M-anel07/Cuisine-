// Réseau d'abord, cache si hors ligne : les pages déjà ouvertes restent disponibles.
const CACHE="cuisine-next-v1";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
 const r=e.request;
 if(r.method!="GET"||!r.url.startsWith(location.origin))return;
 e.respondWith(fetch(r).then(rep=>{if(rep.ok){const copie=rep.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copie)))}return rep}).catch(async()=>await caches.match(r)??Response.error()));
});

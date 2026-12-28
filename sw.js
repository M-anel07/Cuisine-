// Réseau d'abord (les nouvelles recettes arrivent tout de suite), cache si hors ligne.
const CACHE="cuisine-v1";
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE),html=await (await fetch("index.html",{cache:"no-cache"})).text();
 const fichiers=[...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m=>m[1]);
 await c.addAll(["./","index.html",...fichiers]);
 await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
 const r=e.request;
 if(r.method!="GET"||!r.url.startsWith(location.origin))return;
 e.respondWith(fetch(r).then(rep=>{if(rep.ok){const copie=rep.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copie)))}return rep}).catch(()=>caches.match(r,{ignoreSearch:true})));
});

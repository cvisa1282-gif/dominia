const CACHE='dominia-v22';
const ASSETS=['./','./index.html','./world.js','./city3d.js','./life.js','./tech.js','./autonomie.js','./interface.js','./realisme.js','./desaturation.js','./missions.js','./economie.js','./societe.js','./puissance.js','./onglets.js','./etat.js','./pack1.js','./pack2.js','./stabilisation.js','./pack3.js','./pack4.js','./pack5.js','./sauvegarde.js','./manifest.json','./icons/icon.svg','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(ASSETS.map(a=>c.add(a)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{
    const copy=r.clone();
    caches.open(CACHE).then(c=>c.put(e.request,copy));
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});

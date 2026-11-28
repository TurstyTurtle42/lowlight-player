// Lowlight Player service worker: caches the app shell so listening, the journal,
// check-ins and the emergency card work with no connection.
const CACHE='lowlight-player-2';
const CORE=['./','index.html','manifest.webmanifest','sw.js','icon-bloom.svg','icon-plain.svg','404.html'];
const OPTIONAL=['icon-bloom-180.png','icon-bloom-192.png','icon-bloom-512.png','icon-plain-180.png','icon-plain-192.png','icon-plain-512.png'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(CORE);
  await Promise.all(OPTIONAL.map(f=>c.add(f).catch(()=>{})));
  await self.skipWaiting();
})());});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin||e.request.method!=='GET') return;
  e.respondWith(
    caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{
      const cp=res.clone(); caches.open(CACHE).then(c=>c.put(e.request,cp)); return res;
    }).catch(()=>caches.match(new Request(new URL('index.html', self.registration.scope)))));
  );
});

const CACHE='sultan-v19';
const CORE=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
const EXTRA=['app','auth','firestore'].map(n=>`https://www.gstatic.com/firebasejs/10.13.0/firebase-${n}-compat.js`);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{
  await c.addAll(CORE);
  await Promise.allSettled(EXTRA.map(u=>c.add(u)));
}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sultan-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const own=u.origin===location.origin;
  const stat=['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname);
  if(!own&&!stat)return;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(r,{ignoreSearch:own});
    const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit;}
    return net.catch(async()=>(r.mode==='navigate'&&await c.match('./index.html'))||Response.error());
  }));
});

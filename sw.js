/* Lets the page open with no signal. The newest page always wins when there is internet. */
const C='tallroute-1',own=u=>u.origin===location.origin&&!/\/(voice|site)\//.test(u.pathname);
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request('./',{cache:'reload'}))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('tallroute-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||!own(u))return;const page=e.request.mode==='navigate',key=page?new URL('./',self.registration.scope).href:u.origin+u.pathname;
  e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(key);const net=fetch(e.request).then(r=>{if(r.ok)e.waitUntil(c.put(key,r.clone()));return r});
    if(!old)return net;return Promise.race([net,new Promise(r=>setTimeout(()=>r(null),6000))]).then(r=>r||old,()=>old)})());
});

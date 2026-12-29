// garde le jeu sur l'appareil : démarrage rapide, et jeu possible sans réseau
const N='en-y-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=N).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
 const ici=u.origin==location.origin,fixe=ici&&u.searchParams.has('v')||/cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(u.host);
 if(fixe)return e.respondWith(caches.open(N).then(async c=>{const m=await c.match(r);if(m)return m;const p=await fetch(r);if(p.ok||p.type=='opaque'){if(ici)for(const k of await c.keys()){const q=new URL(k.url);if(q.origin==u.origin&&q.pathname==u.pathname&&q.search!=u.search)c.delete(k)}c.put(r,p.clone()).catch(()=>{})}return p}));
 // page et petits fichiers : le réseau d'abord, la copie gardée si on est hors ligne
 if(ici)e.respondWith(fetch(r).then(p=>{if(p.ok)caches.open(N).then(c=>c.put(new Request(u.origin+u.pathname),p.clone()));return p.clone()}).catch(()=>caches.match(u.origin+u.pathname).then(m=>m||Response.error())))});

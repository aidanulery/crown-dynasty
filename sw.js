// Crown & Dynasty as an app: the newest game when online, the last one played when not.
// The site shares its address with other games, so only this game's own caches are ever cleared.
const C='crown-dynasty-app-v1', SHELL=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{ self.skipWaiting(); e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL))); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('crown-dynasty-app-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
const keep=(key,r)=>{ if(r.ok||r.type==='opaque'){ const cp=r.clone(); caches.open(C).then(c=>c.put(key,cp)).catch(()=>{}); } return r; };
self.addEventListener('fetch',e=>{ const q=e.request, u=new URL(q.url), home=new URL('./',self.location).href; if(q.method!=='GET') return;
 // the lettering never changes: keep it once it has been fetched
 if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){ e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>keep(q,r)))); return; }
 if(!q.url.startsWith(home)||u.pathname.includes('/versions/')) return;
 const key=q.mode==='navigate'?home:q; e.respondWith(fetch(q,{cache:'no-cache'}).then(r=>keep(key,r)).catch(()=>caches.match(key,{ignoreSearch:true}).then(r=>r||Response.error()))); });

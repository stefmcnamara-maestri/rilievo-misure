/* Rilievo misure (app v2): tutta l'app resta nel telefono e si apre anche senza rete.
   I dati non passano di qui: li gestisce la pagina (coda di invio verso lo script). */
const C='rv2-2026-12-10f';
const F=['./','index.html','motore.json','manifest.webmanifest','../config.js','../icona-192.png','../icona-512.png','../icona-maskable-512.png','../apple-touch-icon.png','../favicon.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('rv2-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{ const u=new URL(e.request.url); if(e.request.method!=='GET'||u.origin!==location.origin) return;
  const motore=u.pathname.endsWith('/motore.json');
  e.respondWith(caches.open(C).then(async c=>{ const hit=await c.match(e.request,{ignoreSearch:true});
    /* subito dalla memoria; la pagina e la configurazione si rinfrescano in sottofondo (il motore solo con una versione nuova dell'app) */
    const rete=motore?null:fetch(e.request).then(r=>{ if(r.ok) c.put(e.request,r.clone()); return r; }).catch(()=>null);
    if(hit) return hit; const r=rete?await rete:await fetch(e.request).catch(()=>null);
    return r||(e.request.mode==='navigate'?c.match('index.html'):Response.error()); })); });

// Only the public landing page and versioned application code are cached.
// Account, content API, payment, bid and order requests always bypass this worker.
const version='lp-pocket-__VERSION__'
const shell=['/app','/pocket-ika.webp','/pocket-print.webp',...__FILES__]
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(shell))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(
 keys.filter(k=>k.startsWith('lp-pocket-')&&k!==version).map(k=>caches.delete(k))
))))
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin||u.search)return
 if((u.pathname==='/app'||u.pathname==='/app/')&&r.mode==='navigate'){
  event.respondWith(fetch(r).catch(()=>caches.match('/app')))
 }else if(shell.includes(u.pathname)&&u.pathname!=='/app'){
  event.respondWith(caches.open(version).then(async c=>(await c.match(r))||fetch(r)))
 }
})



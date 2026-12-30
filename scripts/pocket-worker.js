// Only the public landing page and versioned application code are cached.
// Account, content API, payment, bid and order requests always bypass this worker.
const version='lp-pocket-__VERSION__'
const shell=['/app/','/favicon.svg?potion','/pocket-ika.webp','/app-table.webp','/roots/kwali-cover.jpg','/community.json','/apple-touch-icon.png','/apple-touch-icon-180x180.png','/potion-180.png','/potion-192.png','/potion-512.png',...__FILES__]
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(shell))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(
 keys.filter(k=>k.startsWith('lp-pocket-')&&k!==version).map(k=>caches.delete(k))
))))
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin||(u.search && !shell.includes(u.pathname+u.search)))return
 if((u.pathname==='/app'||u.pathname==='/app/')&&r.mode==='navigate'){
  event.respondWith(fetch(r).catch(()=>caches.open(version).then(c=>c.match('/app/',{ignoreVary:true}))))
 }else if(shell.includes(u.pathname+u.search)&&u.pathname!=='/app/'){
  event.respondWith(caches.open(version).then(async c=>(await c.match(r,{ignoreVary:true}))||fetch(r)))
 }
})

// Local read-only design review. Public routes only, no saved browser sessions.
const {chromium}=require('playwright')
const fs=require('fs')
const routes=['/','/app','/roots/','/roots/kwali/','/roots/listen/','/artists','/artists/the-maker','/artists/the-maker/practice','/exhibitions','/exhibitions/metavase','/ika','/drops','/drops/metavase-flower-vase','/auctions','/cart','/checkout','/account','/join?artist=1','/studio','/account/shelf','/account/requests','/account/orders','/account/profile','/admin','/about','/privacy.html']
async function audit(){
 const {preview}=await import('vite')
 const server=await preview({preview:{port:4296,strictPort:true,host:'127.0.0.1',open:false}})

 let browser
 try{
 browser=await chromium.launch({channel:'chrome'})
 const out='../shop-review'
 fs.mkdirSync(out,{recursive:true})
 const work=[...routes.map((r,i)=>[r,i,390]),...routes.map((r,i)=>[r,i,1360])]
 const results=[]
 await Promise.all([0,1,2].map(async()=>{
 const p=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce',deviceScaleFactor:.6})
 p.setDefaultTimeout(12000)
 await p.route('**/*',r=>{
 const u=new URL(r.request().url())
 if(u.hostname==='127.0.0.1'||u.hostname==='pbpmaairxptihmvmolld.supabase.co'&&(r.request().method()==='GET'||u.pathname.endsWith('/lp_public')))return r.continue()
 return r.abort()
 })
 while(work.length){
 const [path,i,width]=work.shift()
 try{
 await p.setViewportSize({width,height:844})
 await p.goto('http://127.0.0.1:4296'+path,{waitUntil:'domcontentloaded',timeout:30000})
 await p.waitForFunction(()=>document.querySelector('main')?.innerText.length>28&&!/(Opening LUVPOTION|Loading object|Uncovering the|Gathering the collection|Loading your bag|Opening account)/.test(document.querySelector('main').innerText),null,{timeout:25000})
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(570)
 const data=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,title:document.querySelector('h1')?.innerText,text:document.querySelector('main')?.innerText.slice(0,1700),broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.alt)}))
 results.push({path,width,...data})
 await p.screenshot({path:out+'/'+width+'-'+i+'.jpg',quality:84})
 if(i===12)for(const name of ['Side','Rear','Paint detail']){
 await p.getByRole('button',{name,exact:true}).click({timeout:9000})
 await p.waitForTimeout(400)
 await p.screenshot({path:out+'/'+width+'-'+name+'.jpg'})
 }
 }catch(e){process.exitCode=1;console.log(path,width,e.message.slice(0,90))}
 }
 }))
 fs.writeFileSync(out+'/report.json',JSON.stringify(results,null,2))
 console.log('Reviewed',results.length,results.filter(r=>r.overflow>1||r.broken.length).map(r=>[r.width,r.path,r.overflow,r.broken]))
 }finally{await browser?.close();server.httpServer.close()}
}
audit().catch(e=>{console.error(e);process.exitCode=1})

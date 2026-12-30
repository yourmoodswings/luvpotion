// Run after npm run build with Playwright available. All remote requests intercepted.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function main(){
 const server=await (await import('vite')).preview({preview:{host:'127.0.0.1',port:4283,strictPort:true}})
 let browser
 try{
 browser=await chromium.launch({channel:'chrome',headless:true})
 const page=await browser.newPage({viewport:{width:375,height:812},serviceWorkers:'block'})
 page.setDefaultTimeout(8500)
 const base='http://127.0.0.1:4283'
 const user={id:'demo',email:'demo@example.invalid',app_metadata:{lp_role:'admin'}}
 const session={user,access_token:'mock',refresh_token:'mock',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,token_type:'bearer'}
 await page.addInitScript(s=>localStorage.setItem('lp-auth-v1',JSON.stringify(s)),session)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 let draft,show
 await page.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url())
  if(u.origin===base)return route.continue()
  if(!u.hostname.endsWith('.supabase.co'))return route.abort()
  const table=u.pathname.split('/').pop()
  let json=[]
  if(table==='token')json=session
  if(table==='profiles')json={id:'demo',artist:true,name:'Artist',city:'Abuja'}
  if(table==='lp_content'&&req.method()==='POST'){draft=req.postDataJSON();json={slug:draft.slug}}
  if(u.pathname.includes('/storage/'))json={Key:'example'}
  if(table==='shows'&&req.method()==='POST'){show=req.postDataJSON();json=[{id:'demo-show'}]}
  return route.fulfill({json})
 })
 const btn=name=>page.getByRole('button',{name,exact:true})
 const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page.url())
 await page.goto(base+'/app')
 await page.getByLabel('Search LUVPOTION').fill('kwali')
 await page.locator('.pocket-search a[href="/roots/kwali/"]').waitFor()
 await fits()
 console.log('PASS mobile search')
 await page.goto(base+'/admin')
 await btn('+ New story').click()
 await page.locator('.lp-edit input').first().fill('Studio test')
 await page.getByLabel('Body',{exact:true}).fill('A private draft')
 await fits()
 await btn('Save draft').click()
 await page.getByText('Draft saved.').waitFor()
 assert.equal(draft.draft.text,'A private draft')
 console.log('PASS admin draft')
 await page.goto(base+'/studio/show')
 await page.getByLabel('Exhibition title').fill('First show')
 await page.getByLabel('Artist statement').fill('Two works')
 await page.locator('input[type=file]').setInputFiles(['public/potion-192.png','public/potion-512.png'])
 await page.getByLabel('Artwork title').nth(0).fill('First')
 await page.getByLabel('Artwork title').nth(1).fill('Second')
 await btn('Use as cover').click()
 await btn('Preview exhibition').click()
 await fits()
 await page.locator('.lp-wall>button').first().click()
 await page.locator('dialog p').filter({hasText:'Second'}).waitFor()
 await btn('Next').click()
 await page.locator('dialog p').filter({hasText:'First'}).waitFor()
 await btn('Close').click()
 await btn('Return to editor').click()
 await btn('Request review').click()
 await page.waitForURL(base+'/studio')
 assert.equal(show.status,'submitted')
 assert.deepEqual(show.works.map(x=>x.title),['Second','First'])
 assert.deepEqual(errors,[])
 console.log('PASS mobile upload, cover, preview, navigation, submission')
 }finally{await browser?.close();server.httpServer.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const server=await (await import('vite')).preview({preview:{host:'127.0.0.1',port:4297,strictPort:true}})
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:375,height:812},serviceWorkers:'block'})
 p.setDefaultTimeout(9000)
 let items=[]
 await p.route('**/*',r=>{
 const url=new URL(r.request().url())
 if(url.hostname==='127.0.0.1')return r.continue()
 if(!url.pathname.endsWith('/lp_discuss'))return r.fulfill({json:[]})
 const {action,target,message}=r.request().postDataJSON()
 if(action==='post')items.unshift({body:message,id:String(items.length+1),parent:target,name:'Reader',mine:true,created:new Date(),replyTo:'Reader'})
 if(action==='edit'||action==='remove')items.find(i=>i.id===target).body=message
 return r.fulfill({json:{items,signed:true,count:items.filter(i=>i.body).length}})
 })
 await p.goto('http://127.0.0.1:4297/roots/kwali/')
 const section=p.locator('#discussion'),field=section.locator('textarea')
 const click=name=>section.getByRole('button',{name,exact:true}).first().click()
 await field.fill('Memory');await click('Post comment');await click('Reply')
 await field.fill('My reply');await click('Post reply')
 await section.getByText('My reply').waitFor()
 await click('Edit');await field.fill('New memory');await click('Save edit')
 await section.getByText('New memory').waitFor()
 p.once('dialog',d=>d.accept());await click('Remove')
 await section.getByText('This comment was removed.').waitFor()
 assert(await section.getByText('My reply').isVisible())
 assert(await section.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 console.log('PASS mobile web create, reply, edit, remove, thread continuity, width')
 }finally{await b.close();server.httpServer.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

import {createApp} from '../server/app.mjs'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import assert from 'node:assert/strict'
const dataDir=mkdtempSync(join(tmpdir(),'lpcommunity-')),password=randomUUID(),origin='http://127.0.0.1:3087'
const {server}=createApp({dataDir,password,origin})
await new Promise(resolve=>server.listen(3087,'127.0.0.1',resolve))
function client(){
 let cookie='',csrf=''
 return async(path,method='GET',data,code=200)=>{
 const res=await fetch(origin+'/api/'+(path.startsWith('admin/')?'':'community/')+path,{method,headers:{cookie,origin,'x-csrf-token':csrf,'content-type':'application/json'},body:JSON.stringify(data)})
 const result=await res.json()
 assert.equal(res.status,code,path+' '+result.error)
 cookie=res.headers.get('set-cookie')?.split(';')[0]??cookie
 csrf=result.csrf||csrf
 return result}
}
try{
 const a=client(),b=client(),admin=client(),guest=client()
 for(const c of [a,b]){
 await c('register','POST',{name:'Maker',email:randomUUID()+'@example.org',password:randomUUID()})
 await c('profile','PUT',{artist:true,name:'Maker',city:'Lagos',bio:'Clay'})
 }
 await a('bookmark','POST',{id:'ankara'})
 assert.deepEqual((await a('library')).saved,['ankara'])
 assert.equal((await b('library')).saved.length,0)
 await a('bookmark','DELETE',{id:'ankara'})
 assert.equal((await a('library')).saved.length,0)
 const data={title:'Show',story:'Story',works:[{image:'data:image/jpeg;base64,/9j/2Q==',title:'Pot',medium:'Clay'}],submit:true}
 const {id}=await a('shows','POST',data)
 await b('shows','POST',{...data,id},404)
 await b('shows','DELETE',{id},404)
 await guest('show/'+id,'GET',undefined,404)
 await guest('admin/shows','GET',undefined,401)
 await admin('admin/login','POST',{password})
 const rows=await admin('admin/shows')
 assert.equal((await admin('admin/shows/'+id)).works.length,1)
 await admin('admin/shows','PATCH',{id,updated:rows[0].updated,status:'published'})
 assert.equal((await guest('show/'+id)).title,'Show')
 await a('shows','POST',{...data,id,submit:false})
 assert.equal((await guest('gallery')).shows.length,0)
 await a('shows','POST',{...data,id,launch:true,submit:false})
 assert.equal((await guest('show/'+id)).title,'Show')
 await a('shows','DELETE',{id})
 await guest('show/'+id,'GET',undefined,404)
 await a('logout','POST',{})
 assert.equal((await a('me')).me,null)
 console.log('PASS signup, profile, ownership, review, launch, withdrawal, delete and logout')
}finally{server.close(()=>rmSync(dataDir,{recursive:true,force:true}))}

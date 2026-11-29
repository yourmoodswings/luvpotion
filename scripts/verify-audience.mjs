import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createApp} from '../server/app.mjs';
const dir=mkdtempSync(path.join(tmpdir(),'luvpotion-audience-')),origin='http://localhost',password='test-audience-password-123456';
let app,base,cookie,csrf;
async function start(){app=createApp({dataDir:dir,password,origin});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));base=`http://127.0.0.1:${app.server.address().port}`;}
async function req(p,method='GET',data,auth=false,source=origin){const r=await fetch(base+p,{method,headers:{Origin:source,'Content-Type':'application/json',...(auth?{Cookie:cookie,'X-CSRF-Token':csrf}:{})},...(data?{body:JSON.stringify(data)}:{})});return {r,data:await r.json()};}
try{await start();assert.equal((await req('/api/audience/status')).data.accepting,true);assert.equal((await req('/api/admin/audience')).r.status,401);
const record={name:'Test',email:'review@example.test',interest:'stories',consent:true};
assert.equal((await req('/api/audience','POST',record,false,'https://other.example')).r.status,403);
assert.equal((await req('/api/audience','POST',{...record,consent:false})).r.status,400);
assert.equal((await req('/api/audience','POST',record)).data.ok,true);assert.equal((await req('/api/audience','POST',record)).data.ok,true);
let login=await req('/api/admin/login','POST',{password});cookie=login.r.headers.get('set-cookie').split(';')[0];csrf=login.data.csrf;
let list=(await req('/api/admin/audience','GET',null,true)).data;assert.equal(list.length,1);assert.equal(list[0].status,'pending');assert.ok(list[0].consent.includes('email'));
assert.equal((await req('/api/admin/audience/'+list[0].id,'PATCH',{status:'unsubscribed'},true)).r.status,200);await req('/api/audience','POST',record);
assert.equal((await req('/api/admin/audience','GET',null,true)).data[0].status,'unsubscribed');
await new Promise(r=>app.server.close(r));await start();assert.equal(app.db.prepare('SELECT count(*) n FROM audience').get().n,1);
console.log('PASS consent, origin, duplicate safety, private admin, suppression and restart persistence');
}finally{if(app?.server.listening)await new Promise(r=>app.server.close(r));assert.equal(path.dirname(path.resolve(dir)),path.resolve(tmpdir()));assert.ok(path.basename(dir).startsWith('luvpotion-audience-'));rmSync(dir,{recursive:true,force:true});}

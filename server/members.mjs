import {readFileSync} from 'node:fs'
const stories=['library','first','power','more','school'].flatMap(file=>JSON.parse(readFileSync(new URL('../src/roots/'+file+'.json',import.meta.url),'utf8'))).map(({id,title,place,kind})=>({id,title,place,kind}))
import {randomUUID,randomBytes,createHash,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
const derive=promisify(scrypt)
const digest=x=>createHash('sha256').update(x).digest('hex')
export function members({db,input,json,sameOrigin,rate,production,fail}){
 db.exec(`CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY,email TEXT UNIQUE,salt TEXT,secret BLOB,name TEXT,bio TEXT DEFAULT '',city TEXT DEFAULT '',artist INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS logins(token TEXT PRIMARY KEY,owner TEXT,expires INTEGER);
 CREATE TABLE IF NOT EXISTS bookmarks(owner TEXT,story TEXT,PRIMARY KEY(owner,story));
 CREATE TABLE IF NOT EXISTS shows(id TEXT PRIMARY KEY,owner TEXT,title TEXT,story TEXT,works TEXT,status TEXT,updated INTEGER);`)
 const q=s=>db.prepare(s)
 const profile='id,name,bio,city,artist'
 const summary='s.id,s.title,s.story,s.status,s.updated,s.owner,m.name,m.city'
 return async(req,res,p)=>{
  const method=req.method,admin=p==='/api/admin/shows'
  const send=x=>{json(res,200,x);return true}
  if(p.startsWith('/api/admin/shows/')&&method==='GET'){
   const r=q('SELECT updated,works FROM shows WHERE id=?').get(p.split('/').at(-1))
   if(!r)throw fail('Show not found',404)
   return send({...r,works:JSON.parse(r.works)})
  }
  if(admin){
   if(method==='GET')return send(q('SELECT '+summary+' FROM shows s JOIN members m ON m.id=s.owner ORDER BY updated DESC').all())
   if(method==='PATCH'){
    const {id,status,updated}=await input(req)
    if(!['published','draft'].includes(status))throw fail('Invalid status')
    if(!q("UPDATE shows SET status=?,updated=? WHERE id=? AND updated=? AND status IN ('submitted','published')").run(status,Date.now(),id,updated).changes)throw fail('Refresh before reviewing this revision.',409)
    return send({ok:true})
   }
   if(method==='DELETE'){const {id}=await input(req);q('DELETE FROM shows WHERE id=?').run(id);return send({ok:true})}
   return false
  }
  if(!p.startsWith('/api/community/'))return false
  const key=p.slice(15),token=digest(req.headers.cookie?.match(/(?:^|; *)lp_member=([a-f0-9]{64})/)?.[1]||'')
  const me=q('SELECT '+profile+' FROM members JOIN logins ON members.id=logins.owner WHERE token=? AND expires>?').get(token,Date.now())
  if(method==='GET'){
   if(key==='library')return send({stories,saved:me?q('SELECT story FROM bookmarks WHERE owner=?').all(me.id).map(x=>x.story):[]})
   if(key==='me')return send(me?{me,shows:q('SELECT id,title,status,updated FROM shows WHERE owner=? ORDER BY updated DESC').all(me.id)}:{me:null})
   if(key==='gallery')return send({artists:q('SELECT '+profile+' FROM members WHERE artist=1').all(),shows:q("SELECT "+summary+" FROM shows s JOIN members m ON m.id=s.owner WHERE s.status='published' AND m.artist=1 ORDER BY updated DESC").all()})
   if(key.startsWith('show/')){
    const row=q('SELECT '+summary+',s.works,m.bio,m.artist FROM shows s JOIN members m ON m.id=s.owner WHERE s.id=?').get(key.slice(5))
    if(!row||(!(row.status==='published'&&row.artist)&&row.owner!==me?.id))throw fail('Exhibition unavailable.',404)
    return send({...row,works:JSON.parse(row.works)})
   }
   throw fail('Not found',404)
  }
  sameOrigin(req)
  const d=await input(req)
  const field=(x,n,min=1)=>{if(typeof x!=='string'||x.trim().length<min||x.length>n)throw fail('Check the required fields and text lengths.');return x.trim()}
  const cookie=(v,age)=>res.setHeader('Set-Cookie','lp_member='+v+'; HttpOnly; SameSite=Lax; Path=/api/community; Max-Age='+age+(production?'; Secure':''))
  if(method==='POST'&&['register','login'].includes(key)){
   rate('member:'+req.socket.remoteAddress,20)
   const email=field(d.email,254).toLowerCase()
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||typeof d.password!=='string'||d.password.length<12||d.password.length>256)throw fail('Enter an email and a password of 12–256 characters.')
   const existing=q('SELECT * FROM members WHERE email=?').get(email)
   const salt=existing?.salt||randomBytes(24).toString('hex'),hash=await derive(d.password,salt,64)
   let id=existing?.id
   if(key==='register'){
    id=randomUUID()
    if(!q('INSERT OR IGNORE INTO members(id,email,salt,secret,name) VALUES(?,?,?,?,?)').run(id,email,salt,hash,field(d.name,80)).changes)throw fail('Unable to register. Try signing in.',409)
   }else if(!existing||!timingSafeEqual(hash,existing.secret))throw fail('Check your email and password.',401)
   const value=randomBytes(32).toString('hex')
   q('DELETE FROM logins WHERE expires<=? OR token=?').run(Date.now(),token)
   q('INSERT INTO logins VALUES(?,?,?)').run(digest(value),id,Date.now()+604800000)
   cookie(value,604800);return send({ok:true})
  }
  if(!me)throw fail('Sign in first.',401)
  if(key==='logout'&&method==='POST'){q('DELETE FROM logins WHERE token=?').run(token);cookie('',0);return send({ok:true})}
  rate('write:'+me.id,100)
  if(key==='bookmark'&&['POST','DELETE'].includes(method)){
   if(!stories.some(s=>s.id===d.id))throw fail('Unknown story',404)
   q(method==='POST'?'INSERT OR IGNORE INTO bookmarks VALUES(?,?)':'DELETE FROM bookmarks WHERE owner=? AND story=?').run(me.id,d.id)
   return send({ok:true})
  }
  if(key==='profile'&&method==='PUT'){
   const artist=d.artist===true?1:0
   q('UPDATE members SET name=?,bio=?,city=?,artist=? WHERE id=?').run(field(d.name,80),field(d.bio,800,artist),field(d.city,90,0),artist,me.id)
   if(!artist)q("UPDATE shows SET status='draft' WHERE owner=?").run(me.id)
   return send({ok:true})
  }
  if(key!=='shows'||!me.artist)throw fail('Publish your artist profile first.',403)
  if(d.id&&!q('SELECT id FROM shows WHERE id=? AND owner=?').get(d.id,me.id))throw fail('Exhibition unavailable.',404)
  if(method==='DELETE'&&d.id){q('DELETE FROM shows WHERE id=? AND owner=?').run(d.id,me.id);return send({ok:true})}
  if(d.launch===true)d.submit=true
  if(method!=='POST'||!Array.isArray(d.works)||d.works.length>10||(!d.works.length&&d.submit))throw fail('Include 1–10 artworks before submitting.')
  const works=d.works.map(w=>{
   if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(w.image)||w.image.length>650000)throw fail('Use a smaller JPEG.')
   return {title:field(w.title,100),image:w.image,medium:field(w.medium,120,0)}
  })
  const id=d.id||randomUUID()
  q('INSERT OR REPLACE INTO shows VALUES(?,?,?,?,?,?,?)').run(id,me.id,field(d.title,120),field(d.story,2400),JSON.stringify(works),d.launch===true?'published':d.submit?'submitted':'draft',Date.now())
  return send({id})
 }
}

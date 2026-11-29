import {randomUUID} from 'node:crypto';
export function audienceService({db,input,json,sameOrigin,rate}){
 db.exec("CREATE TABLE IF NOT EXISTS audience(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,name TEXT NOT NULL,interest TEXT NOT NULL,consent TEXT NOT NULL,created TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'pending')");
 const consent='I would like LUVPOTION to email me about IKA exhibitions, stories and releases.';
 return {
  async publicRoute(req,res,p){
   if(p==='/api/audience/status'&&req.method==='GET'){json(res,200,{accepting:true,consent});return true;}
   if(p!=='/api/audience'||req.method!=='POST')return false;
   sameOrigin(req);rate('audience:'+req.socket.remoteAddress,12);
   const d=await input(req),email=String(d.email||'').trim().toLowerCase(),name=String(d.name||'').trim(),interest=String(d.interest||'stories');
   if(d.website){json(res,200,{ok:true});return true;}
   if(email.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||name.length>100||d.consent!==true||!['stories','visits','collecting'].includes(interest))throw Object.assign(new Error('Enter a valid email and agree to receive exhibition updates.'),{status:400});
   db.prepare('INSERT OR IGNORE INTO audience(id,email,name,interest,consent,created) VALUES(?,?,?,?,?,?)').run(randomUUID(),email,name,interest,consent,new Date().toISOString());
   json(res,200,{ok:true});return true;
  },
  async adminRoute(req,res,p){
   if(p==='/api/admin/audience'&&req.method==='GET'){json(res,200,db.prepare('SELECT * FROM audience ORDER BY created DESC LIMIT 5000').all());return true;}
   const match=p.match(/^\/api\/admin\/audience\/([a-f0-9-]+)$/);if(!match)return false;
   if(req.method==='PATCH'){const d=await input(req);if(!['pending','confirmed','unsubscribed'].includes(d.status))throw Object.assign(new Error('Invalid audience status.'),{status:400});db.prepare('UPDATE audience SET status=? WHERE id=?').run(d.status,match[1]);json(res,200,{ok:true});return true;}
   return false;
  }
 };
}

import {useEffect,useState} from 'react'
import {db,result} from '../lib/cloud'
import {money} from '../lib/storeApi'
export default function Insights(){
 const [days,choose]=useState(30),[data,set]=useState(null),[error,fail]=useState('')
 useEffect(()=>{
  let current=true
  set(null);fail('')
  async function load(){
   const now=Date.now(),start=now-days*86400000,mid=new Date(start).toISOString()
   const [members,requests,inventory]=await Promise.all([
    result(db.rpc('lp_members').select('joined,artist')),
    result(db.from('lp_requests').select('placed,status,total,lines').gte('placed',mid)),
    result(db.from('lp_content').select('kind,slug,title:live->>title,stock:live->>stock,price:live->>price').eq('kind','shop').not('live','is',null))
   ])
   const count=new Map()
   for(const r of requests)for(const item of r.lines)count.set(item.name,(count.get(item.name)||0)+item.quantity)
   if(current)set({members:members.length,artists:members.filter(m=>m.artist).length,joined:members.filter(m=>Date.parse(m.joined)>=start).length,
    requests,amount:requests.reduce((n,r)=>n+Number(r.total),0),top:[...count].sort((a,b)=>b[1]-a[1]).slice(0,8),inventory})
  }
  load().catch(e=>{if(current)fail(e.message)})
  return()=>{current=false}
 },[days])
 return <><div className="hub-tools"><h2>Activity</h2>{[7,30,90].map(d=><button key={d} aria-pressed={d===days} onClick={()=>choose(d)}>{d} days</button>)}</div>
 {error?<p role="alert">{error}</p>:!data?<p>Loading activity…</p>:<div className="hub-cols"><div>
 <section className="hub-panel"><small>Order requests · {days} days</small><h2>{money(data.amount)}</h2><p>Value of all {data.requests.length} requests, including cancellations. No payments collected.</p>
 {data.top.map(([title,n])=><div className="hub-item" key={title}><strong>{title}</strong><b>{n} requested</b></div>)}</section>
 <section className="hub-panel"><small>Current inventory</small><h2>Stock check</h2>
 {data.inventory.map(p=><div className="hub-item" key={p.slug}><strong>{p.title||p.slug}</strong><span>{Number(p.price)>0?p.stock+' units':'Preview'}</span></div>)}</section>
 </div><aside className="hub-panel"><small>Community</small><h2>{data.members} members</h2>
 <p>{data.artists} public artist profiles</p><p>{data.joined} joined in the last {days} days</p>
 <small>Request status · {days} days</small>
 {['Requested','Reviewing','Available','Closed','Cancelled','Declined'].map(s=><div className="hub-item" key={s}>{s}<b>{data.requests.filter(r=>r.status===s).length}</b></div>)}
 </aside></div>}</>
}

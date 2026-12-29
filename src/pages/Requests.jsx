import {useState,useEffect,useRef} from 'react'
import {Link,useLocation} from 'react-router-dom'
import {db,result} from '../lib/cloud'
import {money} from '../lib/storeApi'
import {stages,actions,summarize} from '../lib/requests.mjs'
import './members.css'
import './dashboard.css'
import './requests.css'

const verbs={Reviewing:'Start review',Available:'Mark available',Closed:'Close request',Cancelled:'Cancel request',Declined:'Decline'}
const ref=id=>'LP-'+id.slice(0,8).toUpperCase()
export function RequestList({rows,viewer,staff=false,change,busy,selected}){
 const [filter,choose]=useState('All'),[search,query]=useState('')
 const stats=summarize(rows)
 const visible=rows.filter(r=>(filter==='All'||filter===r.status)&&[ref(r.id),r.contact_name,r.contact_email,...r.lines.map(l=>l.name)].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
 return <>
 {staff&&<div className="hub-stats">{[['Awaiting review',stats.waiting,'Requested'],['Open requests',stats.open,'All'],['Items requested',stats.items,'All']].map(([label,n,f])=><button key={label} onClick={()=>{choose(f);query('')}}><small>{label}</small><b>{n}</b></button>)}</div>}
 <div className="hub-tools"><input type="search" aria-label="Search requests" value={search} placeholder="Search requests…" onChange={e=>query(e.target.value)}/><select aria-label="Status" value={filter} onChange={e=>choose(e.target.value)}>{['All',...Object.keys(stages)].map(s=><option key={s}>{s}</option>)}</select></div>
 {!visible.length&&<p>{rows.length?'No matches.':staff?'New customer requests will appear here.':'No order requests yet.'}</p>}
 {visible.map(r=><details key={r.id} className="rq-card" open={selected===r.id||undefined}>
 <summary><div><small>{ref(r.id)} · {new Date(r.placed).toLocaleDateString()}</small><strong>{staff?r.contact_name:r.lines[0].name}{!staff&&r.lines.length>1?' + '+(r.lines.length-1):''}</strong></div><span>{r.status}</span><b>{money(r.total)}</b></summary>
 <div className="rq-body">
 <p>{r.contact_name} · {r.contact_email}</p>
 {r.lines.map(i=><div className="hub-item" key={i.slug}><span>{i.quantity} × {i.name}</span><strong>{money(i.unit*i.quantity)}</strong></div>)}
 <p>Updated {new Date(r.changed).toLocaleString()} · Unpaid</p>
 <div className="hub-actions">{actions(r,viewer,staff).map(next=><button key={next} disabled={busy} onClick={()=>change(r,next)}>{verbs[next]}</button>)}</div>
 </div></details>)}
 </>
}
export function Requests({staff=false}){
 const [state,set]=useState(null),[busy,lock]=useState(false),[message,say]=useState(''),[error,fail]=useState('')
 const version=useRef(0)
 const selected=new URLSearchParams(useLocation().search).get('request')
 async function load(){
  const token=++version.current,apply=value=>{if(token===version.current)set(value)}
  fail('')
  try{
   const {session}=await result(db.auth.getSession())
   if(!session){apply({guest:true});return}
   const viewer=session.user.id
   if(staff&&!await result(db.rpc('lp_order_staff'))){apply({denied:true});return}
   let query=db.from('lp_requests').select().order('placed',{ascending:false})
   if(!staff)query=query.eq('buyer',viewer)
   apply({viewer,rows:await result(query)})
  }catch(e){if(token===version.current){set(null);fail(e.message)}}
 }
 useEffect(()=>{
  load()
  const {data:{subscription}}=db.auth.onAuthStateChange(event=>{if(['SIGNED_IN','SIGNED_OUT'].includes(event)){version.current++;set(null);say('');setTimeout(load,0)}})
  return()=>subscription.unsubscribe()
 },[staff])
 async function change(row,next){
  if(!confirm(verbs[next]+' · '+ref(row.id)+'? This change will be visible to the customer.'))return
  lock(true);fail('');say('')
  try{
   await result(db.rpc('lp_status',{request_id:row.id,expected:row.status,next_status:next}))
   await load();say(ref(row.id)+' · '+next)
  }catch(e){fail(e.message)}finally{lock(false)}
 }
 return <section className="hub-panel"><div className="hub-actions"><h2>{staff?'Order desk':'My requests'}</h2><button disabled={busy} onClick={load}>Refresh</button></div>
 <p>Requests check availability. They don’t reserve stock or collect payment.</p>
 {error&&<p role="alert">{error}</p>}{message&&<p role="status">{message}</p>}
 {state?.guest?<Link to={staff?"/account?next=order-desk":"/account?next=requests"}>Sign in to view requests →</Link>:state?.denied?<p>Order management access required.</p>:state?.rows?<><RequestList {...state} staff={staff} change={change} busy={busy} selected={selected}/>
 {!staff&&<div className="hub-actions"><Link to="/drops">Browse shop →</Link><Link to="/account/orders">Previous orders on this device</Link></div>}</>:!error&&<p>Loading requests…</p>}
 </section>
}
export default function OrdersPage({staff}){return <section className="members"><div className="hub"><Link to="/account">← My account</Link><h1>{staff?'Studio orders':'Order requests'}</h1><Requests staff={staff}/></div></section>}

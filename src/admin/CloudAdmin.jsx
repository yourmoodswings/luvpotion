import {checkDesk} from '../lib/checkDesk.mjs'
import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {db,result,review} from '../lib/cloud'
import Reviews from './Reviews'
import '../pages/members.css'

export default function CloudAdmin(){
 const [access,permit]=useState(null),[rows,set]=useState([]),[edit,select]=useState({}),[error,fail]=useState(''),[busy,pending]=useState(false)
 async function run(action){
  pending(true);fail('')
  try{await action()}catch(e){fail(e.message)}finally{pending(false)}
 }
 async function refresh(){set(await result(db.from('catalog').select().order('title')))}
 const [attempt,retry]=useState(0)
 useEffect(()=>{
  let active=true
  permit(null);set([]);select({});fail('')
  const {data:{subscription}}=db.auth.onAuthStateChange(event=>{
   if(event==='SIGNED_OUT'){
    active=false;permit({status:'signedOut'});set([]);select({})
   }
  })
  checkDesk(db.auth).then(async state=>{
   if(!active)return
   permit(state)
   if(state.status==='admin'){
    const entries=await result(db.from('catalog').select().order('title'))
    if(active)set(entries)
   }
  }).catch(e=>{if(active){permit({status:'error'});fail(e.message)}})
  return ()=>{active=false;subscription.unsubscribe()}
 },[attempt])
 return <main className="lp-world"><section className="members">
 <Link to="/app">← LUVPOTION</Link><h1>Publishing desk</h1>
 {error&&<p role="alert">{error}</p>}
 {!access&&<p role="status">Checking permissions…</p>}
 {['signedOut','expired'].includes(access?.status)&&<p>{access.status==='expired'?'Your session expired.':'You’re signed out.'} <Link to="/account?next=admin">Sign in to the publishing desk ↗</Link></p>}
 {access?.status==='member'&&<p>Signed in as <strong>{access.name}</strong>. This account does not have publishing access. <Link to="/account">Open account ↗</Link></p>}
 {['error','member'].includes(access?.status)&&<button type="button" onClick={()=>retry(n=>n+1)}>Check access again</button>}
 {access?.status==='admin'&&<><small>Signed in as {access.name}</small><h2>Collection notes and ROOTS articles</h2>
 <form key={edit.id||'new'} onSubmit={e=>{
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.currentTarget))
  const form=e.currentTarget
  run(async()=>{await result(db.from('catalog').upsert({...data,published:!!data.published,...(edit.id?{id:edit.id}:{})}).select('id').single());form.reset();select({});await refresh()})
 }}>
 <fieldset disabled={busy}>
 <label>Section<select name="section" defaultValue={edit.section||'roots'}><option value="roots">ROOTS</option><option value="shop">Shop</option><option value="auctions">Auctions</option></select></label>
 <label>Title<input required name="title" defaultValue={edit.title} maxLength={150}/></label>
 <label>Text<textarea required name="body" defaultValue={edit.body} maxLength={40000}/></label>
 <label><input type="checkbox" name="published" defaultChecked={edit.published}/> Published</label>
 <button>Save</button>{edit.id&&<button type="button" onClick={()=>select({})}>Cancel</button>}</fieldset></form>
 {rows.map(r=><article key={r.id}><small>{r.section} · {r.published?'Published':'Draft'}</small><h3>{r.title}</h3>
 <button onClick={()=>{select(r);window.scrollTo(0,0)}}>Edit</button>
 <button onClick={()=>{if(confirm('Delete this entry?'))run(async()=>{await result(db.from('catalog').delete().eq('id',r.id).select('id').single());select({});await refresh()})}}>Delete</button></article>)}
 <Reviews api={review} run={run}/></>}
 </section></main>
}

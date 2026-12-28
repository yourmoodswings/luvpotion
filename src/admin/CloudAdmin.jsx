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
 useEffect(()=>{run(async()=>{
  const {session}=await result(db.auth.getSession())
  if(!session||session.user.app_metadata?.lp_role!=='admin')return permit(false)
  permit(true);await refresh()
 })},[])
 return <main className="lp-world"><section className="members">
 <Link to="/app">← LUVPOTION</Link><h1>Publishing desk</h1>
 {error&&<p role="alert">{error}</p>}
 {access===false&&<p>Administrator access required. <Link to="/account">Open account ↗</Link></p>}
 {access===null&&busy&&<p>Checking permissions…</p>}
 {access&&<><h2>Collection notes and ROOTS articles</h2>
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

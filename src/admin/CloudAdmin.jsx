import {checkDesk} from '../lib/checkDesk.mjs'
import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {db,result,review} from '../lib/cloud'
import Desk from './Desk'
import {pack,unpack} from '../lib/storyNotes.mjs'
import '../pages/members.css'

export default function CloudAdmin(){
 const [access,permit]=useState(null),[rows,set]=useState([]),[artists,select]=useState(null),[error,fail]=useState(''),[busy,pending]=useState(false)
 async function run(action){
  pending(true);fail('')
  try{await action()}catch(e){fail(e.message)}finally{pending(false)}
 }
 async function refresh(){set(await result(db.from('catalog').select().order('title')))}
 const [attempt,retry]=useState(0)
 useEffect(()=>{
  let active=true
  permit(null);set([]);select(null);fail('')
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
    const {data,error}=await db.from('profiles').select('id,name,city').eq('artist',true).order('name')
    if(active)select(error?{error:error.message}:data)
   }
  }).catch(e=>{if(active){permit({status:'error'});fail(e.message)}})
  return ()=>{active=false;subscription.unsubscribe()}
 },[attempt])
 return <main className="lp-world"><section className="members hub-admin"><div className="hub">
 <Link to="/app">← LUVPOTION</Link>{access?.status!=='admin'&&<h1>Publishing desk</h1>}
 {error&&<p role="alert">{error}</p>}
 {!access&&<p role="status">Checking permissions…</p>}
 {['signedOut','expired'].includes(access?.status)&&<p>{access.status==='expired'?'Your session expired.':'You’re signed out.'} <Link to="/account?next=admin">Sign in to the publishing desk ↗</Link></p>}
 {access?.status==='member'&&<p>Signed in as <strong>{access.name}</strong>. This account does not have publishing access. <Link to="/account">Open account ↗</Link></p>}
 {['error','member'].includes(access?.status)&&<button type="button" onClick={()=>retry(n=>n+1)}>Check access again</button>}
 {access?.status==='admin'&&<Desk name={access.name} rows={rows.map(unpack)} artists={artists} review={review} run={run} busy={busy}
 save={async row=>{
  const table=db.from('catalog')
  const request=row.id?table.update(pack(row)).eq('id',row.id):table.insert(pack(row))
  await result(request.select('id').single());await refresh()
 }}
 remove={async id=>{await result(db.from('catalog').delete().eq('id',id).select('id').single());await refresh()}}/>}
 </div></section></main>
}

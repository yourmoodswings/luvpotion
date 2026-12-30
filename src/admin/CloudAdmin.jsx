import {checkDesk} from '../lib/checkDesk.mjs'
import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {db,result,review} from '../lib/cloud'
import Desk from './Desk'
import '../pages/members.css'

export default function CloudAdmin(){
 const [access,permit]=useState(null),[error,fail]=useState(''),[busy,pending]=useState(false)
 async function run(action){
  pending(true);fail('')
  try{await action()}catch(e){fail(e.message)}finally{pending(false)}
 }
 const [attempt,retry]=useState(0)
 useEffect(()=>{
  let active=true
  permit(null);fail('')
  const {data:{subscription}}=db.auth.onAuthStateChange(event=>{
   if(event==='SIGNED_OUT'){
    active=false;permit({status:'signedOut'})
   }
  })
  checkDesk(db.auth).then(async state=>{
   if(!active)return
   permit(state)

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
 {access?.status==='admin'&&<Desk clearError={()=>fail('')} busy={busy} name={access.name} review={review} run={run}/> }
 </div></section></main>
}

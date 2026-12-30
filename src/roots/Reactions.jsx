import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {db} from '../lib/cloud'
import options from '../../mobile/feelings.json'
export default function Reactions({id}){
 const [info,show]=useState(null),[busy,lock]=useState(false),[message,note]=useState('')
 useEffect(()=>{
  let active=true
  const load=()=>db.rpc('lp_feel',{piece:id}).then(({data,error})=>{
   if(active){show(data);note(error?'Reactions are unavailable right now.':'')}
  })
  load()
  window.addEventListener('focus',load)
  return()=>{active=false;window.removeEventListener('focus',load)}
 },[id])
 async function choose(key){
  lock(true)
  try{
   if(!(await db.auth.getSession()).data.session){note('signin');return}
   const {data,error}=await db.rpc('lp_feel',{piece:id,choice:info?.mine===key?'clear':key})
   if(error)throw error
   show(data);note(data.mine?'Reaction saved':'Reaction removed')
  }catch{note('Couldn’t update your reaction. Please try again.')}finally{lock(false)}
 }
 return <section aria-label="Reader reactions" style={{marginBlock:30,borderBlock:'1px solid #93796155',paddingBlock:24}}>
 <h2>What stayed with you?</h2>
 <div className="rt-flex" style={{flexWrap:'wrap'}}>{options.map(([key,icon,label])=><button key={key} disabled={busy} aria-pressed={info?.mine===key} onClick={()=>choose(key)}>{icon} {label} {info?.counts?.[key]||''}</button>)}</div>
 <div role="status">{message==='signin'?<Link to={'/account?react='+encodeURIComponent(id)}>Sign in to react ↗</Link>:message}</div></section>
}

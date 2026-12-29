import {unpack} from '../lib/storyNotes.mjs'
import {useEffect,useState} from 'react'
import {sharedRequired} from '../lib/sharedApi'
export default function Notes({section,target}){
 const [rows,set]=useState([])
 useEffect(()=>{
  let current=true
  if(!sharedRequired)fetch('https://pbpmaairxptihmvmolld.supabase.co/rest/v1/catalog?select=id,title,body&published=eq.true&section=eq.'+section,{headers:{apikey:'sb_publishable_VvMWvPoNRs-3aHeQ9SE61g_SAG5AmBg'}})
  .then(r=>r.ok?r.json():[]).then(data=>{if(current)set(data.map(unpack).filter(r=>r.target===target))}).catch(()=>{})
  return ()=>{current=false}
 },[section,target])
 return rows.length&&rows[0].target===target?<section className="members inline">{target&&<h2>Story updates</h2>}{rows.map(r=><details key={r.id}><summary>{r.title}</summary><p style={{whiteSpace:'pre-line'}}>{r.body}</p></details>)}</section>:null
}

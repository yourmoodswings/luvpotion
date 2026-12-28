import {useState} from 'react'
import {Link} from 'react-router-dom'
const key='luvpotion.reading.v1'
function read(){
 try{
  const entries=JSON.parse(localStorage.getItem(key)||'[]')
  return entries.filter(s=>typeof s?.title==='string'&&/^[a-z0-9-]+$/i.test(s.id))
 }catch{return []}
}
export function DeviceBookmark({id,title}){
 const [saved,set]=useState(()=>read().some(s=>s.id===id))
 const [error,fail]=useState(false)
 function toggle(){
  const next=read().filter(s=>s.id!==id)
  if(!saved)next.unshift({id,title})
  try{localStorage.setItem(key,JSON.stringify(next));set(!saved);fail(false)}
  catch{fail(true)}
 }
 return <><button onClick={toggle} aria-pressed={saved}>{saved?'Saved ✓':'Save story'}</button>{error&&<span role="alert">Device storage unavailable</span>}</>
}
export function Shelf(){
 const entries=read()
 return <section><h2>Reading list</h2>{entries.length?<><small>ON THIS DEVICE</small>{entries.map(s=><Link className="pocket-row" key={s.id} to={'/roots/'+s.id+'/'}>{s.title} ↗</Link>)}</>:<Link className="pocket-row" to="/roots/">Save a ROOTS story to find it here ↗</Link>}</section>
}

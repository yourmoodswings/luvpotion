import {useState,useEffect} from 'react'
import {db,result} from '../lib/cloud'
import {Link} from 'react-router-dom'
export default function People({dirty}){
 const [rows,set]=useState(null),[item,choose]=useState(null),[q,search]=useState(''),[artists,filter]=useState(false),[error,fail]=useState(''),[busy,lock]=useState(false)
 const load=()=>Promise.all([result(db.rpc('lp_members')),result(db.from('lp_access').select('member,paused,orders'))]).then(([members,access])=>set(members.map(m=>({...m,...access.find(a=>a.member===m.id)})))).catch(e=>fail(e.message))
 async function permissions(r,pause,orders){
  const message=pause?'Pause profile edits, exhibition changes and new order requests? This also removes order staff access.':orders?'Grant access to all customer requests, names, contact emails and status changes?':r.paused?'Restore editing and order requests?':'Remove order staff access?'
  if(!confirm(r.name+' ('+r.handle+') · '+message))return
  lock(true);fail('')
  try{await result(db.rpc('lp_set_access',{target:r.id,pause,manage_orders:orders}));await load()}catch(e){fail(e.message)}finally{lock(false)}
 }
 useEffect(()=>{load()},[])
 function patch(data){dirty.current=true;choose({...item,...data})}
 async function save(e){
  e.preventDefault()
  if(!confirm(item.artist?'Save and list this profile publicly in Artists?':'Save this member profile? Unlisting an artist returns their exhibitions to drafts.'))return
  lock(true);fail('')
  try{
   const {id,name,bio,city,artist}=item
   await result(db.from('profiles').upsert({id,name:name.trim(),bio:bio?.trim()||'',city:city?.trim()||'',artist}).select('id').single())
   dirty.current=false;choose(null);await load()
  }catch(e){fail(e.message)}finally{lock(false)}
 }
 return <section className="hub-panel"><h2>Users & artists</h2>
 {error&&<p role="alert">{error}</p>}
 {item?<form onSubmit={save}><fieldset disabled={busy}><small>{item.handle}</small>
 <label>Display name<input required maxLength={80} value={item.name} onChange={e=>patch({name:e.target.value})}/></label>
 <label>City<input maxLength={90} value={item.city||''} onChange={e=>patch({city:e.target.value})}/></label>
 <label>Biography<textarea required={item.artist} maxLength={800} value={item.bio||''} onChange={e=>patch({bio:e.target.value})}/></label>
 <label><input type="checkbox" checked={item.artist} onChange={e=>patch({artist:e.target.checked})}/> Public artist profile</label>
 <div className="hub-actions"><button>Save profile</button><button type="button" onClick={()=>{dirty.current=false;choose(null)}}>Cancel</button></div></fieldset></form>:<>
 <div className="hub-tools"><input type="search" placeholder="Search names, cities or usernames" aria-label="Search members" value={q} onChange={e=>search(e.target.value)}/><button aria-pressed={!artists} onClick={()=>filter(false)}>All ({rows?.length??'…'})</button><button aria-pressed={artists} onClick={()=>filter(true)}>Artists ({rows?.filter(r=>r.artist).length??'…'})</button></div>
 {rows?.filter(r=>(!artists||r.artist)&&[r.handle,r.name,r.city].join(' ').toLowerCase().includes(q.toLowerCase())).map(r=><div className="hub-item" key={r.id}><div><small>{r.administrator?'Admin':r.paused?'Paused':r.orders?'Order staff':'Member'} · {r.handle} · Joined {new Date(r.joined).toLocaleDateString()}</small><strong>{r.name} {r.city&&' / '+r.city}</strong>{r.artist&&<Link to={'/artists/profile/'+r.id}>Public portfolio ↗</Link>}</div><div className="hub-actions"><button disabled={busy} onClick={()=>choose(r)}>Edit profile</button>
 {!r.administrator&&<><button disabled={busy} onClick={()=>permissions(r,!r.paused,false)}>{r.paused?'Restore access':'Pause access'}</button>
 {!r.paused&&<button disabled={busy} onClick={()=>permissions(r,false,!r.orders)}>{r.orders?'Remove order access':'Grant order access'}</button>}</>}</div></div>)}
 </>}</section>
}

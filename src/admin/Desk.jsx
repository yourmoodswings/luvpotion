import Insights from './Insights'
import {Requests} from '../pages/Requests'
import Settings from './Settings'
import {useEffect,useRef,useState} from 'react'
import {Link} from 'react-router-dom'
import {Banner,Stats} from '../pages/Dashboard'
import {db,result} from '../lib/cloud'
import Reviews from './Reviews'
import Manage from './Manage'
import People from './People'
import index from 'virtual:pocket-index'
const originals=new Map(Object.values(index).filter(x=>x[3]).map(x=>[x[3],x[4]]))
const types={ROOTS:'roots',Shop:'shop',Auctions:'auctions',Exhibitions:'exhibitions'}
export default function Desk({name,review,run,busy,clearError}){
 const dirty=useRef(false),version=useRef(0)
 const [query,search]=useState(''),[orders,count]=useState(null)
 const labels=Object.fromEntries(Object.entries(types).map(([label,key])=>[key,label]))
 const term=query.trim().toLowerCase()
 const [page,set]=useState({tab:'Overview',serial:0}),[shows,queue]=useState(null),[rows,update]=useState(null),[error,fail]=useState('')
 const {tab,serial,create}=page
 async function load(){
  fail('')
  const n=++version.current
  const current=fn=>value=>{if(n===version.current)fn(value)}
  try{await Promise.all([
   result(db.from('lp_requests').select('id').eq('status','Requested')).then(current(r=>count(r.length))),
   review('shows').then(current(queue)),result(db.from('lp_content').select('kind,slug,updated,title:live->>title,working:draft->>title,original').order('updated',{ascending:false})).then(current(data=>update(data.map(r=>({...r,title:r.title||(r.kind==='roots'?originals.get(r.slug):r.original?'IKA':null)})))))])}catch(e){current(fail)(e.message)}
 }
 useEffect(()=>{load()
  const guard=e=>{if(dirty.current){e.preventDefault();e.returnValue=''}}
  window.addEventListener('beforeunload',guard)
  return()=>window.removeEventListener('beforeunload',guard)
 },[])
 function go(next,create=false){
  if(busy)return
  clearError()
  if(dirty.current&&!confirm('Leave and discard unsaved edits?'))return
  dirty.current=false;set({tab:next,create,serial:serial+1});window.scrollTo(0,0);load()
 }
 const found=rows?.filter(r=>[r.title,r.working,r.slug.replaceAll('-',' '),r.slug,r.kind].join(' ').toLowerCase().includes(term))
 const drafts=rows?.filter(r=>r.working),waiting=shows?.filter(s=>s.status==='submitted')
 return <>
 <Banner admin label={'Publishing desk / '+name} title="Publishing desk"><button onClick={()=>go('ROOTS',true)}>+ New story</button><Link to="/account">My account ↗</Link><Link to="/studio">Artist studio ↗</Link></Banner>
 <Stats items={[[ 'ROOTS stories',rows?.filter(r=>r.kind==='roots').length,()=>go('ROOTS')],['Drafts',drafts?.length,()=>{go('Overview');requestAnimationFrame(()=>document.getElementById('desk-drafts')?.scrollIntoView())}],['For review',waiting?.length,()=>go('Reviews')]]}/>
 <nav className="hub-tools">{['Overview',...Object.keys(types),'Reviews','Orders','Insights','Users & artists','Settings'].map(t=><button key={t} aria-pressed={tab===t} onClick={()=>go(t)}>{t}</button>)}</nav>
 {error&&<p role="alert">{error} <button onClick={load}>Retry</button></p>}
 {tab==='Overview'&&<div className="hub-cols"><div>
 <section className="hub-panel">
 <div className="hub-actions"><h2>Find an entry</h2><button onClick={load}>Refresh</button></div>
 <input type="search" aria-label="Find content across collections" placeholder="Search by title, collection or page address…" value={query} onChange={e=>search(e.target.value)}/>
 <small>{term?(found?.length??0)+' matches':'Recently updated'}</small>
 {term&&found?.length===0&&<p role="status">No matching entries. <button onClick={()=>search('')}>Clear search</button></p>}
 {found?.slice(0,term?found.length:4).map(r=><div className="hub-item" key={r.kind+r.slug}>
 <div><small>{labels[r.kind]} · {r.working?'Draft':'Published'} · {new Date(r.updated).toLocaleDateString()}</small>
 <strong>{r.working||r.title||r.slug.replaceAll('-',' ')}</strong></div>
 <button onClick={()=>go(labels[r.kind],r.slug)}>Edit</button></div>)}
 </section>
 <section className="hub-panel"><small>Workspace</small><h2>Manage collections</h2>
 {Object.entries(types).map(([label,kind])=><div className="hub-item" key={kind}><div><small>{rows?.filter(r=>r.kind===kind).length??'…'} entries</small><strong>{label}</strong></div><div className="hub-actions"><button onClick={()=>go(label)}>Manage</button><button onClick={()=>go(label,true)}>+ New</button></div></div>)}</section>
 <section className="hub-panel"><h2 id="desk-drafts">Drafts</h2>{drafts?.length===0&&<p>Your unpublished work will appear here.</p>}{drafts?.map(r=><div className="hub-item" key={r.kind+r.slug}><div><small>{r.kind}</small><strong>{r.working}</strong></div><button onClick={()=>go(Object.keys(types).find(k=>types[k]===r.kind),r.slug)}>Open</button></div>)}</section>
 </div><aside><section className="hub-panel"><small>Order desk</small><h2>{orders??'…'} awaiting review</h2><button onClick={()=>go('Orders')}>Open requests →</button></section><section className="hub-panel"><small>Community</small><h2>Artist reviews</h2>
 {waiting?.length===0&&<p>No submissions waiting.</p>}{waiting?.map(s=><p key={s.id}>{s.title} · {s.name}</p>)}
 <button onClick={()=>go('Reviews')}>Review exhibitions →</button></section>
 <section className="hub-panel"><small>People</small><h2>Directory</h2><button onClick={()=>go('Users & artists')}>Manage profiles →</button></section></aside></div>}
 {types[tab]&&<Manage key={serial} kind={types[tab]} create={create} dirty={dirty} refresh={load}/>}
 {tab==='Insights'&&<Insights/>}{tab==='Orders'&&<Requests staff/>}
 {tab==='Settings'&&<Settings dirty={dirty}/>}
 {tab==='Users & artists'&&<People key={serial} dirty={dirty}/>}
 {tab==='Reviews'&&shows&&<div className="hub-panel"><Reviews busy={busy} key={serial} api={review} run={run} initial={shows} onChange={queue}/></div>}
 </>
}

import {useState,useEffect} from 'react'
import {Link} from 'react-router-dom'
import {Banner,Stats,Reading} from '../pages/Dashboard'
import Reviews from './Reviews'
import entries from 'virtual:pocket-index'
const stories=Object.values(entries).filter(x=>x[3]).map(x=>({id:x[3],title:x[4]}))
const labels={roots:'ROOTS',shop:'Shop',auctions:'Auctions'}
const pages={roots:'/roots',shop:'/drops',auctions:'/auctions'}

export default function Desk({name,rows,save,remove,review,run,busy,artists}){
 const [tab,set]=useState('Overview'),[edit,select]=useState(null),[preview,view]=useState(false)
 const [query,search]=useState(''),[status,filter]=useState('All'),[msg,say]=useState('')
 const [shows,queue]=useState(null),[issue,warn]=useState('')
 async function load(){
  warn('')
  try{queue(await review('shows'))}catch(e){warn(e.message)}
 }
 useEffect(()=>{load()},[])
 function go(t,item=null){
  if(edit&&!confirm('Leave the editor and discard unsaved changes?'))return
  set(t);select(item);view(false);search('');filter('All');say('');window.scrollTo(0,0)
 }
 const drafts=rows.filter(r=>!r.published),waiting=shows?.filter(s=>s.status==='submitted')
 const matches=rows.filter(r=>(status==='All'||(status==='Drafts'?!r.published:r.published))&&[r.title,r.body,r.section].join(' ').toLowerCase().includes(query.toLowerCase()))
 const start=(section='roots')=>go('Editor',{title:'',body:'',section,published:false})
 const list=items=>items.map(r=><div className="hub-item" key={r.id}><div><small>{labels[r.section]} · {r.published?'Published':'Draft'}</small><strong>{r.title}</strong></div><button onClick={()=>go('Editor',r)}>Edit →</button></div>)
 const patch=data=>select({...edit,...data})
 function store(published){
  if(!edit.title.trim()||!edit.body.trim()){say('Enter a title and text first.');return}
  if((published||edit.published)&&!confirm(published?'Publish these changes to '+labels[edit.section]+' now?':'Remove this entry from public view and keep a draft?'))return
  run(async()=>{await save({target:edit.target,...(edit.id?{id:edit.id}:{}),title:edit.title.trim(),body:edit.body.trim(),section:edit.section,published});select(null);set('Posts');search('');filter('All');say(published?'Published to '+labels[edit.section]+'.':'Saved to drafts.');window.scrollTo(0,0)})
 }
 return <>
 <Banner admin label={'Publishing desk / '+name} title="Publishing desk"><button onClick={()=>start()}>+ New post</button><Link to="/account">My account ↗</Link><Link to="/studio">Artist studio ↗</Link></Banner>
 <Stats items={[[ 'Archive stories',stories.length,()=>go('Archive')],['Draft posts',drafts.length,()=>{if(!edit){go('Posts');filter('Drafts')}else go('Posts')}],['For review',issue?'—':waiting?.length,()=>go('Exhibitions')]]}/>
 <nav className="hub-tools">{['Overview','Posts','Archive','Exhibitions','Artists'].map(t=><button key={t} disabled={busy} aria-pressed={tab===t} onClick={()=>go(t)}>{t}</button>)}</nav>
 {msg&&<p role="status">{msg}</p>}
 {issue&&<p role="alert">{issue} <button onClick={load}>Reload exhibitions</button></p>}
 {tab==='Overview'&&<div className="hub-cols"><div>
 <section className="hub-panel"><small>Editorial</small><h2>Work in progress</h2>{drafts.length?list(drafts.slice(0,4)):<p>No unpublished posts. Start a story or write a collection announcement.</p>}
 <div className="hub-actions">{Object.entries(labels).map(([k,t])=><button key={k} onClick={()=>start(k)}>+ {t}</button>)}</div></section>
 <section className="hub-panel"><small>Artist submissions</small><h2>Review queue</h2>
 {waiting?.length===0&&<p>All caught up. Artist submissions will appear here.</p>}
 {waiting?.map(r=><div className="hub-item" key={r.id}><div><small>{r.name}</small><strong>{r.title}</strong></div><button onClick={()=>go('Exhibitions')}>Review</button></div>)}
 <button onClick={()=>go('Exhibitions')}>Manage exhibitions →</button></section>
 </div><aside><section className="hub-panel"><small>Published posts</small>{Object.entries(labels).map(([k,t])=><Link className="hub-item" key={k} to={pages[k]}>{t} ↗<b>{rows.filter(r=>r.section===k&&r.published).length}</b></Link>)}</section>
 <section className="hub-panel"><small>ROOTS / Archive</small><h2>{stories.length} stories</h2><p>Browse the original library and add updates to individual stories.</p><button onClick={()=>go('Archive')}>Search archive →</button></section></aside></div>}
 {tab==='Archive'&&<section className="hub-panel"><h2>ROOTS archive</h2><p>Original editions are preserved. Published updates appear below the story. Manage those updates in Posts.</p><Reading stories={stories} action={s=><button onClick={()=>go('Editor',{section:'roots',title:'Update · '+s.title,body:'',target:s.id,published:false})}>+ Update</button>}/></section>}
 {tab==='Artists'&&<section className="hub-panel"><h2>Artist directory</h2><Link className="hub-item" to="/artists/the-maker">Anietie James Ekiko · Featured ↗</Link>
 {artists?.error?<p role="alert">{artists.error}</p>:artists?.map(a=><Link className="hub-item" key={a.id} to={'/artists/profile/'+a.id}>{a.name} · {a.city} ↗</Link>)}<Link to="/artists">View public directory →</Link></section>}
 {tab==='Exhibitions'&&shows&&<div className="hub-panel"><Reviews api={review} run={run} initial={shows} onChange={queue}/></div>}
 {tab==='Posts'&&<section className="hub-panel"><h2>Posts & updates</h2><div className="hub-tools"><input type="search" placeholder="Search text or section" aria-label="Search posts" value={query} onChange={e=>search(e.target.value)}/>{['All','Drafts','Published'].map(t=><button key={t} aria-pressed={status===t} onClick={()=>filter(t)}>{t}</button>)}</div>
 {list(matches)}{!matches.length&&<p>{rows.length?'No posts match this filter.':'Create your first post or browse the original stories in Archive.'}</p>}</section>}
 {edit&&<section className="hub-panel"><small>{edit.published?'Live post':edit.id?'Draft':'New post'}</small>
 <form onSubmit={e=>{e.preventDefault();store(true)}}><fieldset disabled={busy}>
 {edit.target?<p>Story update · <Link to={'/roots/'+edit.target+'/'}>{edit.target}</Link></p>:<label>Publish in <select value={edit.section} onChange={e=>patch({section:e.target.value})}>{Object.entries(labels).map(([k,t])=><option key={k} value={k}>{t}</option>)}</select></label>}
 {preview?<><h2>{edit.title}</h2><p>{edit.body}</p></>:<>
 <label>Title<input required maxLength={150} value={edit.title} onChange={e=>patch({title:e.target.value})}/></label>
 <label>{edit.section==='roots'?'Story text':'Collection announcement'}<textarea required maxLength={39900} value={edit.body} onChange={e=>patch({body:e.target.value})}/></label><small>{edit.body.trim().split(/\s+/).filter(Boolean).length} words</small></>}
 <div className="hub-actions"><button type="button" onClick={()=>view(!preview)}>{preview?'Keep editing':'Preview'}</button><button type="button" onClick={()=>store(false)}>{edit.published?'Unpublish to draft':'Save draft'}</button><button type="submit">{edit.published?'Publish changes':'Publish'}</button><button type="button" onClick={()=>go('Posts')}>Cancel</button>
 {edit.id&&<button type="button" onClick={()=>{if(confirm('Delete “'+edit.title+'” permanently?'))run(async()=>{await remove(edit.id);select(null);set('Posts');say('Post deleted.')})}}>Delete</button>}</div>
 </fieldset></form></section>}
 </>
}

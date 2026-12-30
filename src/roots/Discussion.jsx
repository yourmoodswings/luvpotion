import * as React from 'react'
import {Link} from 'react-router-dom'
import {db} from '../lib/cloud'
import {useDiscussion} from '../../mobile/useDiscussion'
import './discussion.css'

export default function Discussion({id}){
 const c=useDiscussion(React,db,id)
 const form=React.useRef(null)
 React.useEffect(()=>{if(c.data&&location.hash==='#discussion')document.getElementById('discussion')?.scrollIntoView()},[!!c.data])
 function start(row,edit){
  c.start(row,edit)
  requestAnimationFrame(()=>{form.current?.focus();form.current?.scrollIntoView({block:'center'})})
 }
 return <section id="discussion" aria-label="Story discussion" className="lp-talk">
 <header><h2>Comments {c.data&&'· '+c.data.count}</h2><button disabled={c.busy} onClick={c.refresh}>Refresh</button></header>
 {c.data?.signed?<form onSubmit={e=>{e.preventDefault();c.submit()}}>
 <label>{c.mode?c.mode.edit?'Edit your comment':'Reply to '+c.mode.row.name:'What does this story remind you of?'}
 <textarea ref={form} value={c.draft} onChange={e=>c.type(e.target.value)} maxLength={1200} rows="3" placeholder="Share a memory or ask a question…" disabled={c.busy}/></label>
 <small>Public with your display name · {c.draft.length}/1200</small>
 <div>{c.mode&&<button type="button" onClick={()=>c.start(null)}>Cancel</button>}
 <button className="lp-send" disabled={!c.draft.trim()||c.busy}>{c.mode?.edit?'Save edit':c.mode?'Post reply':'Post comment'}</button></div></form>
 :c.data&&<Link to={'/account?react='+id}>Sign in to comment or reply ↗</Link>}
 {c.error&&<p role="alert">{c.error}</p>}
 {c.data?.count===0&&<p>Be the first to share a memory.</p>}
 <div aria-live="polite">{c.rows.map(row=><article key={row.id} style={{marginLeft:Math.min(row.depth,3)*15}}>
 <strong>{row.name}</strong> <small>{new Date(row.created).toLocaleString()}{row.body&&row.edited?' · edited':''}</small>
 {row.parent&&<div><small>↳ Reply to {row.replyTo}</small></div>}
 <p>{row.body||'This comment was removed.'}</p>
 {row.body&&c.data.signed&&<div>
 <button disabled={c.busy} onClick={()=>start(row,false)}>Reply</button>
 {row.mine&&<button disabled={c.busy} onClick={()=>start(row,true)}>Edit</button>}
 {(row.mine||row.moderate)&&<button disabled={c.busy} onClick={()=>{if(confirm('Remove this comment? Replies will remain.'))c.remove(row.id)}}>Remove</button>}
 </div>}</article>)}</div>
 {c.data?.more&&<button disabled={c.busy} onClick={c.more}>Load older comments ↓</button>}
 </section>
}

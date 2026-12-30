import {useState,useEffect} from 'react'
export default function Reviews({api,run,initial,onChange,busy}){
 const [query,search]=useState(''),[status,filter]=useState('all'),[local,set]=useState([]),[detail,show]=useState(null)
 const rows=initial??local
 const results=rows.filter(r=>(status==='all'||r.status===status)&&[r.title,r.name,r.city].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 const load=async()=>{const next=await api('shows');set(next);onChange?.(next)}
 useEffect(()=>{if(!initial)run(load)},[])
 function decide(r,status){if(status&&!confirm((status==='published'?'Publish ':'Make private ')+r.title+'?'))return
 if(!status&&!confirm('Delete this exhibition?'))return
 run(async()=>{await api('shows',status?'PATCH':'DELETE',{id:r.id,updated:r.updated,status});show(null);await load()})}
 return <fieldset disabled={busy}><h2>Artist exhibitions</h2><p>Review the images and text before launch. Artists keep control of their drafts.</p>
 {!rows.length&&<p>No exhibitions yet.</p>}
 <div className="hub-tools"><input type="search" aria-label="Find exhibition" value={query} placeholder="Title, artist or city" onChange={e=>search(e.target.value)}/>
 {['all','submitted','published'].map(s=><button key={s} aria-pressed={status===s} onClick={()=>filter(s)}>{s==='submitted'?'Awaiting review':s==='all'?'All':'Published'}</button>)}</div>
 {busy&&<p role="status">Working…</p>}{!!rows.length&&!results.length&&<p>No matching exhibitions.</p>}
 {results.sort((a,b)=>Number(b.status==='submitted')-Number(a.status==='submitted')).map(r=><article key={r.id} style={{borderTop:'1px solid #aaa',padding:'20px 0'}}>
 <small>{r.status.toUpperCase()} · {r.name} · {r.city}</small><h3>{r.title}</h3><p>{r.story}</p>
 <button onClick={()=>run(async()=>show(await api('shows/'+r.id)))}>Review artwork</button>
 {detail?.id===r.id&&detail.updated!==r.updated&&<button onClick={()=>run(load)}>Revision changed · refresh</button>}
 {detail?.id===r.id&&detail.updated===r.updated&&<div>{detail.works.map((a,i)=><figure key={i}><img src={a.image} alt={a.title} style={{maxWidth:'100%',maxHeight:460}}/><figcaption>{a.title} · {a.medium}</figcaption></figure>)}
 {r.status==='submitted'&&detail.updated===r.updated&&<button onClick={()=>decide(r,'published')}>Launch exhibition</button>}
 {r.status!=='draft'&&<button onClick={()=>decide(r,'draft')}>Return to draft</button>}
 <button onClick={()=>decide(r)}>Delete exhibition</button></div>}
 </article>)}</fieldset>
}

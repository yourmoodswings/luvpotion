import {useState,useEffect} from 'react'
export default function Reviews({api,run,initial,onChange}){
 const [rows,set]=useState(initial||[]),[detail,show]=useState(null)
 const load=async()=>{const next=await api('shows');set(next);onChange?.(next)}
 useEffect(()=>{if(!initial)run(load)},[])
 function decide(r,status){if(!status&&!confirm('Delete this exhibition?'))return
 run(async()=>{await api('shows',status?'PATCH':'DELETE',{id:r.id,updated:r.updated,status});show(null);await load()})}
 return <section><h2>Artist exhibitions</h2><p>Review the images and text before launch. Artists keep control of their drafts.</p>
 {!rows.length&&<p>No exhibitions yet.</p>}
 {[...rows].sort((a,b)=>Number(b.status==='submitted')-Number(a.status==='submitted')).map(r=><article key={r.id} style={{borderTop:'1px solid #aaa',padding:'20px 0'}}>
 <small>{r.status.toUpperCase()} · {r.name} · {r.city}</small><h3>{r.title}</h3><p>{r.story}</p>
 <button onClick={()=>run(async()=>show(await api('shows/'+r.id)))}>Review artwork</button>
 {detail?.id===r.id&&<div>{detail.works.map((a,i)=><figure key={i}><img src={a.image} alt={a.title} style={{maxWidth:'100%',maxHeight:460}}/><figcaption>{a.title} · {a.medium}</figcaption></figure>)}
 {r.status==='submitted'&&detail.updated===r.updated&&<button onClick={()=>decide(r,'published')}>Launch exhibition</button>}
 {r.status!=='draft'&&<button onClick={()=>decide(r,'draft')}>Return to draft</button>}
 <button onClick={()=>decide(r)}>Delete exhibition</button></div>}
 </article>)}</section>
}

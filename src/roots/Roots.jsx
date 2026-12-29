
import Podcast,{Player} from './Podcast'
import {useState} from 'react'
import {Link,useParams,useSearchParams} from 'react-router-dom'
import {SaveStory} from '../pages/Members'
import Share from './Share'
import Print from './Print'
import './roots.css'
import {stories as original} from './originals'
import {usePublished,Copy} from '../pages/Publisher'
import {mergeStories} from '../lib/publishing'
function Jacket({story}) {
 if(story.cover||story.custom)return <img className="rt-jacket" loading="lazy" alt={story.caption||""} src={story.cover||"/assets/ika/paint-detail.webp"}/>
 return story.reading ? <img className="rt-jacket" src={'/roots/share/'+story.id+'-post.png'} alt="" loading="lazy"/> : <Print id={story.id}/>
}
function Library({stories}){
 const names=stories.filter(s=>s.reading).filter(s=>!["mbube","abebe-bikila","royal-niger","ankara"].includes(s.id))
 return <section className="rt-library">
  <small>LUVPOTION / ROOTS · {names.length} stories</small>
  <h2>Before it was called</h2>
  <p>What was your hometown called when your grandparents lived there? Follow the people behind the names on our maps, monuments and birth certificates.</p>
  <div>{names.map((s,i)=><Link to={'/roots/'+s.id+'/'} key={s.id}>
   <Jacket story={s}/><div><small>{String(i+1).padStart(2,'0')} / {s.year} · {s.place}</small><strong>{s.title}</strong><span>{s.hook}</span></div>
  </Link>)}</div>
 </section>
}
const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
function Family({story}) {
 const key='luvpotion.family.'+story.id
 const [note,setNote]=useState(()=>{try{return localStorage.getItem(key)||''}catch{return ''}})
 const [message,setMessage]=useState('')
 function save(){
  try{if(note.trim()) localStorage.setItem(key,note);else localStorage.removeItem(key)
   setMessage(note.trim()?'Saved in this browser. Download a copy to keep it.':'Saved note removed.')}
  catch{setMessage('Storage is unavailable. Download a copy instead.')}
 }
 function download(){
  const url=URL.createObjectURL(new Blob([[story.title,story.ask,note,'Reading source',story.url].join('\n\n')],{type:'text/plain;charset=utf-8'}))
  const a=document.createElement('a');a.href=url;a.download='Family-'+story.id+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)
 }
 return <div className="rt-family"><small>Ask at home</small><h2>{story.ask}</h2>
 <p>Ask permission first. Write in any language. Include who told you, where and when, if they agree.</p>
 <label>Our family’s version<textarea value={note} rows={4} onChange={e=>{setNote(e.target.value);setMessage('Unsaved changes')}}/></label>
 <p>Notes stay in this browser on this device. Anyone using this browser profile can read them. Nothing is submitted.</p>
 <div className="rt-flex"><button onClick={save}>Save on this device</button><button disabled={!note.trim()} onClick={download}>Download note ↓</button><button onClick={()=>{if(window.confirm('Remove this family note from this browser?')){try{localStorage.removeItem(key);setNote('');setMessage('Removed.')}catch{setMessage('Could not remove the note.')}}}}>Delete</button></div><p role="status">{message}</p></div>
}
function Reader({story:s,stories}){
 const [long,setLong]=useState(true)
 const [watch,setWatch]=useState(false)
 const next=stories[(stories.indexOf(s)+1)%stories.length]
 return <><Link className="rt-back" to="/roots">← All stories</Link>
 {!s.reading&&!s.video&&!['school','benin','linkup','kwali'].includes(s.id)&&<Link className="rt-school" to="/roots/school">Corporal punishment · The 1979 debate →</Link>}
 <article className={'rt-layout rt-'+s.id}>
 <aside>{s.cover||s.custom?<Jacket story={s}/>:s.id==="ankara"?<><img style={{width:"100%"}} src={s.filmCover} alt="Jumping Horse wax print from the Vlisco catalogue"/>{s.video&&<a href={"https://youtube.com/shorts/"+s.video}>Watch the Short ↗</a>}</>:s.id==="royal-niger"?<><img style={{width:"100%"}} src={s.filmCover} alt="Nembe canoes, reconstructed, and the Burutu postmark"/>{s.video&&<a href={"https://youtu.be/"+s.video}>▶ Watch the documentary on YouTube · 5:18 ↗</a>}<p><a href="https://youtube.com/shorts/32tewhyik7s" target="_blank" rel="noreferrer">Watch the 57-second Short ↗</a></p></>:s.id==="mbube"?<><a href="https://youtu.be/j2u9Su2XwBI" target="_blank" rel="noreferrer"><img style={{width:"100%",display:"block"}} src={s.filmCover} alt="The Missing Name"/><strong>▶ Watch the documentary on YouTube · 5:03 ↗</strong></a><p><a href="https://youtube.com/shorts/m8l4md0vy_w" target="_blank" rel="noreferrer">Watch the 60-second Short ↗</a></p><small>Studio reconstruction and original record label · LUVPOTION</small></>:s.video?<div className="von-film">{watch?<iframe title={s.title} src={'https://www.youtube-nocookie.com/embed/'+s.video+'?autoplay=1'} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>:<button onClick={()=>setWatch(true)}><img src={s.filmCover||'/roots/'+s.id+'-cover.jpg'} alt=""/><span>▶ Watch the film</span></button>}<a href={'https://youtube.com/shorts/'+s.video} target="_blank" rel="noreferrer">Open on YouTube ↗</a></div>:s.id==='kwali'?<><img style={{display:'block',width:'100%',maxHeight:'68vh',objectFit:'contain'}} src="/roots/kwali-cover.jpg" alt="Ladi Kwali at work. She’s on ₦20. Her pot? £5,500 asking price."/><small>Reconstruction based on a photograph by W. A. Ismay, courtesy of York Museums Trust (York Art Gallery).</small></>:s.id==='linkup'?<div className="von-film">{watch?<iframe title="Your voice note had a timetable" src="https://www.youtube-nocookie.com/embed/JE5QSJ44HYg?autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>:<button onClick={()=>setWatch(true)}><img src="/roots/share/linkup-story.png" alt=""/><span>▶ Watch the film · 47 sec</span></button>}<a href="https://youtube.com/shorts/JE5QSJ44HYg" target="_blank" rel="noreferrer">Open on YouTube ↗</a></div>:<><Jacket story={s}/><small>{s.id==='mbube'?'Studio reconstruction and original record label':s.id==='abebe-bikila'?'Original graphic':s.reading?'Before it was called':"Original illustration"} · LUVPOTION</small></>}</aside>
 <div className="rt-text"><small>{s.kind} / {s.place}</small><h1>{s.title}</h1>
 <p className="rt-lede">{s.hook}</p>
 <section className="rt-prompt"><small>Why it matters today</small><p>{s.why}</p></section>
 {s.warning&&<p className="rt-warning">Content note · {s.warning}</p>}
 <div className="rt-flex">{['Full story','Young readers'].map((v,i)=><button key={v} aria-pressed={long===(i===0)} onClick={()=>setLong(i===0)}>{v}</button>)}<SaveStory title={s.title} key={s.id} id={s.id}/>{!s.custom&&<Share story={s}/>}<button onClick={()=>window.print()}>Print</button></div>
 {s.custom||s.reading&&!s.video&&!['mbube','royal-niger','ankara'].includes(s.id)?null:['school','linkup'].includes(s.id)?<Player story={s}/>:(<div className="rt-audio"><small>{s.video||['mbube','royal-niger','ankara'].includes(s.id)?'Listen · LUVPOTION narration':s.id==='kwali'?'Listen · 19 seconds · LUVPOTION':s.id==='benin'?'Listen · 45 seconds · LUVPOTION':'Listen · Short version · English · synthetic voice'}</small><audio aria-label={'Listen to '+s.title} controls preload="none" src={'/roots/'+s.id+'.mp3'}/></div>)}
 {s.id==='benin'&&<figure className="rt-plaque"><a href="/roots/benin-oba.jpg" target="_blank" rel="noreferrer"><img width="504" height="625" src="/roots/benin-oba.jpg" alt="A brass plaque showing the Ọba on a small horse, with attendants on either side."/></a><figcaption>Brass plaque by Edo court artists, about 1540–1570. The Met, New York · 1978.412.309 · Public domain. This work is separate from the Smithsonian’s 29.</figcaption></figure>}
 <div className="rt-prose">{long&&s.text?<Copy text={s.text}/>:(long?s.body:[s.young]).map((p,i)=><div key={i}>{long&&s.heads?.[i]&&<h2>{s.heads[i]}</h2>}<p>{p}</p></div>)}</div>
 <Notes section="roots" target={s.id}/>
 <button className="rt-inline" onClick={e=>{setLong(!long);e.currentTarget.closest('.rt-text').querySelector('.rt-flex').scrollIntoView()}}>{long?'Read the short version':'Read the longer story'} →</button>
 
 <section className="rt-action"><small>Try this</small><p>{s.action}</p></section>
 <details className="rt-evidence"><summary>Evidence behind this story</summary>
 <p>{s.context}</p>{s.evidence&&<p>{s.evidence}</p>}
 <ol>{[s.source,...(s.extra||[]).map(e=>e[0]),...({
 school:['End Corporal Punishment · Nigeria country report, schools section'],
 daura:['The Journal of African History · The Bayajida Legend in Hausa Folklore']
 }[s.id]||[])].map((ref,i)=>{const url=i?s.extra?.[i-1]?.[1]:s.url;return <li key={ref}>{(s.text||s.reading||s.video||['benin','linkup','kwali'].includes(s.id))&&url?<a href={url} target="_blank" rel="noreferrer">{ref} ↗</a>:ref}</li>})}</ol></details>
 <Family key={s.id} story={s}/><Link className="rt-next" to={'/roots/'+next.id}>{s.id==='school'?'From the same magazine page':'Read next'} · {next.title} →</Link></div></article></>
}
function Shelf({stories}){
 const school=stories.find(s=>s.id==='school')
 const [params,set]=useSearchParams()
 const q=params.get('q')||'',type=params.get('type')||''
 const matches=stories.filter(s=>(!type||s.kind===type)&&fold([s.title,s.community,s.place,s.kind,s.terms,s.hook,s.description,s.why,s.young,...s.body].join(' ')).includes(fold(q)))
 const change=(key,value)=>{const copy=new URLSearchParams(params);if(value)copy.set(key,value);else copy.delete(key);set(copy,{replace:true})}
 return <>{!q&&!type&&<><Notes section="roots"/>{stories.filter(s=>s.id==="ankara").map(s=><Link key={s.id} className="rt-today rt-featured" to="/roots/ankara/"><img src="/roots/ankara-horse.webp" alt=""/><small>Nigeria · Côte d’Ivoire</small><strong>{s.title}</strong><span>Read &amp; listen ↗</span></Link>)}{stories.filter(s=>s.id==="royal-niger").map(s=><Link key={s.id} className="rt-today rt-featured" to="/roots/royal-niger/"><img src="/roots/royal-niger-cover.jpg" alt=""/><small>Nembe · 1895</small><strong>{s.title}</strong><span>Watch, read &amp; listen ↗</span></Link>)}{stories.filter(s=>s.id==="abebe-bikila").map(s=><Link key={s.id} className="rt-today rt-featured" to="/roots/abebe-bikila/"><img src="/roots/abebe-bikila-cover.jpg" alt=""/><small>Ethiopia · 1960</small><strong>{s.title}</strong><span>Watch, read &amp; listen ↗</span></Link>)}{stories.filter(s=>s.id==="mbube").map(s=><Link key={s.id} className="rt-today rt-featured" to="/roots/mbube/"><img src="/roots/mbube-cover.jpg" alt=""/><small>South Africa · 1939</small><strong>{s.title}</strong><span>Read &amp; listen ↗</span></Link>)}<Library stories={stories}/></>}<Link className="rp-listen" to="/roots/listen">Listen to Roots · Two podcast episodes ↗</Link><section className="rt-latest"><h2>From the films</h2><div>{['ijele','oloko','ghana-must-go'].map(id=>stories.find(s=>s.id===id)).filter(Boolean).map(s=><Link key={s.id} to={'/roots/'+s.id+'/'}><img src={'/roots/'+s.id+'-cover.jpg'} alt=""/><small>{s.community} · {s.place}</small><strong>{s.title}</strong><span>Watch, read &amp; listen ↗</span></Link>)}</div></section>{stories.filter(s=>s.id==="kwali").map(s=><Link key={s.id} className="rt-today rt-featured" to="/roots/kwali/"><img src="/roots/kwali-cover.jpg" alt=""/><small>Gbagyi · Kwali, FCT</small><strong>{s.title}</strong><span>Read &amp; listen ↗</span></Link>)}{stories.filter(s=>s.id==="linkup").map(s=><Link key={s.id} className="rt-today rt-featured" to="/roots/linkup/"><img src="/roots/share/linkup-post.png" alt=""/><small>VON Link-Up · 1979</small><strong>{s.title}</strong><span>Watch &amp; read ↗</span></Link>)}{school&&<div className="rt-hero"><div><small>LUVPOTION / Roots · Then &amp; now</small><h1>Should corporal punishment be <i>abolished?</i></h1>
 <p>Did everyone really accept the cane? In 1979, a Calabar radio producer put the disagreement in print. Decades later, Lagos schools faced a different question. What takes its place?</p>
 <Link to="/roots/school">Read the school story ↗</Link></div><Link aria-label={school.title} to="/roots/school"><Print id="school"/></Link></div>}
 {stories.filter(s=>s.id==="benin").map(s=><Link key={s.id} className="rt-today rt-featured" to="/roots/benin/"><img src="/roots/benin-oba.jpg" alt=""/><small>Benin City · 1897–2022</small><strong>{s.title}</strong><span>Read &amp; listen ↗</span></Link>)}
 <Link className="rt-inside" to="/roots/jazz">On air in 1978 · Who played your favourite part? →</Link>
 <div className="rt-find"><h2>Find a story</h2><input type="search" aria-label="Search stories" placeholder="Try Tiv, Kano, pottery or music" value={q} onChange={e=>change('q',e.target.value)}/></div>
 <div className="rt-flex">{['',...new Set(stories.map(s=>s.kind))].map(t=><button key={t} aria-pressed={type===t} onClick={()=>change('type',t)}>{t||'All stories'}</button>)}</div>
 <div className="rt-grid">{matches.map(s=><Link key={s.id} to={'/roots/'+s.id}><Jacket story={s}/><small>{s.community} / {s.place}</small><h3>{s.title} ↗</h3><p>{s.description}</p></Link>)}</div>
 {!matches.length&&<div className="rt-empty">We haven’t covered that combination yet. <button onClick={()=>set({})}>Show all stories</button></div>}
 <div className="rt-note"><small>About this collection</small><p>These English stories are a beginning. A town can hold many histories. We name the sources we used and welcome different tellings at home. The illustrations are interpretations. Local names in the synthetic readings may sound different from the way your family says them.</p></div></>
}
export default function Roots(){
 const rows=usePublished('roots'),stories=mergeStories(original,rows||[])
 const {id}=useParams(),story=stories.find(x=>x.id===id)
 return <div className="rt">{!id?<Shelf stories={stories}/>:id==='listen'?<Podcast stories={stories}/>:story?<Reader key={id} stories={stories} story={story}/>:!rows?<p>Opening story…</p>:<Link to="/roots">Story unavailable · Browse Roots →</Link>}</div>
}


import Notes from '../pages/Notes'

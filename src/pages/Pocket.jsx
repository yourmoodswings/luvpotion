import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'

import entries from 'virtual:pocket-index'
import {published,mergeStories} from '../lib/publishing'
import {Shelf} from './Shelf'

function Install(){
 const [help,setHelp]=useState(false)
 const [installed,setInstalled]=useState(()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone)
 useEffect(()=>{
  const done=()=>setInstalled(true)
  window.addEventListener('appinstalled',done)
  return ()=>window.removeEventListener('appinstalled',done)
 },[])
 if(installed)return null
 async function install(){
  const prompt=window.potionInstall
  if(!prompt)return setHelp(!help)
  window.potionInstall=null
  try{await prompt.prompt();if((await prompt.userChoice).outcome==='accepted')setInstalled(true)}
  catch{setHelp(true)}
 }
 return <><button aria-expanded={help} onClick={install}>{help?'Close guide':'＋ Install app'}</button>
 {help&&<aside><p><b>iPhone or iPad</b> · In Safari, tap Share, then Add to Home Screen. Turn on Open as Web App if shown.</p><p><b>Android</b> · Open Chrome’s menu and choose Install app or Add to Home screen.</p></aside>}</>
}
const base=Object.values(entries).filter(x=>x[3]).map(x=>({id:x[3],title:x[4],description:x[1]}))
const destinations=[['IKA · Anietie James Ekiko','/artists/the-maker','film sculpture painting'],['METAVASE · Online exhibition','/exhibitions/metavase','ika'],['Shop','/drops','vase concrete collect ika'],['Audio stories','/roots/listen/','podcast'],['Exhibitions','/exhibitions'],['Artists','/artists'],['Artist studio','/studio'],['Auctions','/auctions'],['Order requests','/account/requests'],['Account','/account'],['Saved stories','/account/shelf'],['ROOTS','/roots/']]
function Finder(){
 const [q,search]=useState(''),[rows,set]=useState(null),[offline,signal]=useState(!navigator.onLine)
 const term=q.toLowerCase().trim(),active=Boolean(term)
 useEffect(()=>{
  const online=()=>{signal(false);set(null)},lost=()=>signal(true)
  window.addEventListener('online',online);window.addEventListener('offline',lost)
  return()=>{window.removeEventListener('online',online);window.removeEventListener('offline',lost)}
 },[])
 useEffect(()=>{
  if(!active||offline||rows)return
  let current=true
  published('roots').then(r=>{if(current)set(mergeStories(base,r))}).catch(()=>{if(current)set([])})
  return()=>{current=false}
 },[active,offline,rows])
 const list=[...destinations,...(rows||[]).map(s=>[s.title,'/roots/'+s.id+'/',[s.place,s.community,s.description,s.kind].join(' ')])].filter(r=>term.split(/\s+/).every(word=>r.join(' ').toLowerCase().includes(word)))
 return <section className="pocket-search">
 <input type="search" aria-label="Search LUVPOTION" placeholder="Search by name, place or artwork" value={q} onChange={e=>search(e.target.value)}/>
 {offline&&<p role="status">You’re offline. Reconnect to open stories or update your account.</p>}
 {term&&!offline&&<><button onClick={()=>search('')}>Clear</button>
 {!rows?<p role="status">Searching ROOTS…</p>:!rows.length?<p>Library search unavailable. <button onClick={()=>set(null)}>Retry</button></p>:!list.length&&<p>No matches. Try a place or a name.</p>}
 {list.map(([title,url])=><Link key={url} className="pocket-row" to={url}>{title} ↗</Link>)}</>}
 </section>
}
const paths=[
 ['Art & memory','kwali','kwali-cover.jpg','Who’s on the other side of ₦20?','Meet Ladi Kwali, the potter whose hands you’ve seen on Nigerian money.'],
 ['Music','mbube','mbube-cover.jpg','Who sang it first?','Follow a hit song back to Solomon Linda and a Johannesburg recording studio.'],
 ['Sport','abebe-bikila','abebe-bikila-cover.jpg','Barefoot in Rome','Why an Ethiopian marathon win and an obelisk belong in the same story.'],
 ['Textiles','ankara','ankara-horse.webp','One print, two meanings','What does matching Ankara say in Nigeria and Côte d’Ivoire?']
]
export default function Pocket(){
 const [selected,pick]=useState(0)
 const [category,id,image,headline,summary]=paths[selected]
 return <div className="pocket edition">
 <header><h1>Explore</h1><Install/></header><Finder/>
 <div className="edition-tabs" role="group" aria-label="Choose a story theme">
 {paths.map(([name],i)=><button key={name} aria-pressed={selected===i} onClick={()=>pick(i)}>{name}</button>)}</div>
 <div className="edition-spread">
 <Link className="edition-story" to={'/roots/'+id+'/'} aria-live="polite">
 <img src={'/roots/'+image} alt="" fetchPriority="high"/>
 <div><small>ROOTS / {category.toUpperCase()}</small><h2>{headline}</h2><p>{summary}</p><b>Read the story ↗</b></div></Link>
 <Link className="edition-show" to="/exhibitions/metavase"><div><small>ON VIEW</small><h2>IKA</h2><p>Anietie James Ekiko</p><b>Enter exhibition ↗</b></div><img alt="IKA Vase 1" src="/pocket-ika.webp"/></Link>
 </div>
 <div className="edition-index">
 <section><h2>Inside ROOTS</h2><Link className="pocket-row" to="/roots/">Browse all stories ↗</Link><Link className="pocket-row" to="/roots/listen/">Listen to the audio series ↗</Link><Link className="pocket-row" to="/account/shelf">My reading shelf ↗</Link></section>
 <section><h2>Art &amp; artists</h2><Link className="pocket-row" to="/artists">Meet the artists ↗</Link><Link className="pocket-row" to="/drops">Visit the shop ↗</Link><Link className="pocket-row" to="/auctions">Auction previews ↗</Link></section>
 <section><h2>Your space</h2><Link className="pocket-row" to="/account">My account ↗</Link><Link className="pocket-row" to="/studio">Artist studio ↗</Link><Link className="pocket-row" to="/account/requests">Order requests ↗</Link></section>
 </div><Shelf/>
 </div>
}

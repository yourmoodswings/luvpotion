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
const destinations=[['Shop','/drops'],['Exhibitions','/exhibitions'],['Artists','/artists'],['Artist studio','/studio'],['Auctions','/auctions'],['Order requests','/account/requests'],['Account','/account'],['Saved stories','/account/shelf'],['ROOTS','/roots/']]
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
 const list=[...destinations,...(rows||[]).map(s=>[s.title,'/roots/'+s.id+'/',[s.place,s.community,s.description,s.kind].join(' ')])].filter(r=>r.join(' ').toLowerCase().includes(term))
 return <section className="pocket-search">
 <input type="search" aria-label="Search LUVPOTION" placeholder="Find a story, studio or collection…" value={q} onChange={e=>search(e.target.value)}/>
 {offline&&<p role="status">You’re offline. Reconnect to open stories or update your account.</p>}
 {term&&!offline&&<><button onClick={()=>search('')}>Clear</button>
 {!rows?<p role="status">Searching ROOTS…</p>:!rows.length?<p>Library search unavailable. <button onClick={()=>set(null)}>Retry</button></p>:!list.length&&<p>No matches. Try a place or a name.</p>}
 {list.map(([title,url])=><Link key={url} className="pocket-row" to={url}>{title} ↗</Link>)}</>}
 </section>
}
export default function Pocket(){
 return <div className="pocket">
 <header><h1>Explore</h1><Install/></header><Finder/>
 <div className="pocket-shortcuts"><Link to="/account">Account</Link><Link to="/studio">Studio</Link><Link to="/account/shelf">Saved</Link><Link to="/account/requests">Requests</Link></div>
 <Link className="pocket-feature" to="/roots/ankara/">
 <img src="/pocket-print.webp" alt="Jumping Horse wax print" fetchPriority="high"/>
 <div><small>ROOTS / TEXTILES</small><h2>One print,<br/><em>two meanings.</em></h2><p>What does matching Ankara say in Nigeria and Côte d’Ivoire?</p><b>Read the story ↗</b></div></Link>
 <Link className="pocket-show" to="/exhibitions/metavase"><div><small>EXHIBITION</small><h2>IKA</h2><p>Anietie James Ekiko</p><b>Enter the show ↗</b></div><img alt="IKA Vase 1" src="/pocket-ika.webp"/></Link>
 <nav aria-label="Collect"><Link to="/drops">Shop <span>↗</span></Link><Link to="/auctions">Auctions <span>↗</span></Link></nav>
 <><Link className="pocket-row" to="/join?artist=1">Create an artist profile ↗</Link></><Shelf/>
 <Link className="pocket-row" to="/artists">Meet the artists ↗</Link>
 <Link className="pocket-row" to="/roots/">Explore the ROOTS library ↗</Link>
 </div>
}

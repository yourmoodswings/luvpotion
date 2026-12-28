import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {sharedRequired} from '../lib/sharedApi'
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
export default function Pocket(){
 return <div className="pocket">
 <header><h1>Explore</h1><Install/></header>
 <Link className="pocket-feature" to="/roots/ankara/">
 <img src="/pocket-print.webp" alt="Jumping Horse wax print" fetchPriority="high"/>
 <div><small>ROOTS / TEXTILES</small><h2>One print,<br/><em>two meanings.</em></h2><p>What does matching Ankara say in Nigeria and Côte d’Ivoire?</p><b>Read the story ↗</b></div></Link>
 <Link className="pocket-show" to="/exhibitions/metavase"><div><small>EXHIBITION</small><h2>IKA</h2><p>Anietie James Ekiko</p><b>Enter the show ↗</b></div><img alt="IKA Vase 1" src="/pocket-ika.webp"/></Link>
 <nav aria-label="Collect"><Link to="/drops">Shop <span>↗</span></Link><Link to="/auctions">Auctions <span>↗</span></Link></nav>
 {sharedRequired?<><Link className="pocket-row" to="/account/shelf">My reading list ↗</Link><Link className="pocket-row" to="/join?artist=1">Create an artist profile ↗</Link><Link className="pocket-row" to="/studio">Artist studio ↗</Link></>:<Shelf/>}
 <Link className="pocket-row" to="/artists">Meet the artists ↗</Link>
 <Link className="pocket-row" to="/roots/">Explore the ROOTS library ↗</Link>
 </div>
}


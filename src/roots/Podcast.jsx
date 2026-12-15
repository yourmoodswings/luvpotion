import {useState,useRef} from 'react'
import {Link} from 'react-router-dom'
import Share from './Share'
import './podcast.css'

const episodes={
 school:['01','Who spoke for the child?', 'A pupil appears in the drawing. Three men are invited to speak. What would a child have asked on that Calabar radio programme?'],
 linkup:['02','A voice note in 1979','Your mother’s voice is coming over the radio on Wednesday at seven. If you miss it, there’s no replay. How did she get it there?']
}
function clock(t){return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
export function Player({story,series=false}){
 const [lines,show]=useState(null), player=useRef(null)
 const [no,title,hook]=episodes[story.id]
 const src='/roots/podcast/'+story.id
 async function transcript(){
  try{
   const res=await fetch(src+'.json')
   const data=await res.json()
   if(!Array.isArray(data))throw Error()
   show(data)
  }catch{show(false)}
 }
 return <section className="rp-player" id={'episode-'+no}>
 <div className="rp-track">
 {series&&<img src={src+'-cover.jpg'} alt="" width="400" height="400"/>}
 <div><small>LUVPOTION Roots · Podcast {no}</small>
 <h2>{title}</h2>
 {series&&<p>{hook}</p>}
 <audio controls ref={player} aria-label={title} preload="metadata" src={src+'.mp3'} onPlay={e=>document.querySelectorAll('.rt audio').forEach(el=>{if(el!==e.target)el.pause()})}/>
 <span>English · Three synthetic voices · Scripted conversation</span>
 <div className="rt-flex">{series?<Link to={'/roots/'+story.id}>Read the story ↗</Link>:<Link to="/roots/listen">All episodes ↗</Link>}
 {['YouTube','TikTok','Instagram','Spotify'].map(site=>{
 const href=import.meta.env['VITE_ROOTS_'+story.id.toUpperCase()+'_'+site.toUpperCase()]
 return href?.startsWith('https://')?<a key={site} href={href}>{site} ↗</a>:null
 })}
 <a download href={src+'.mp3'}>Save MP3 ↓</a>
 {series&&<Share story={story}/>}</div></div></div>
 <details onToggle={e=>{if(e.currentTarget.open&&!lines)transcript()}}><summary>Episode transcript</summary>
 {lines===false?<button onClick={transcript}>Retry loading transcript</button>:lines===null?'Loading…':lines.map(({time,speaker,line},i)=><p key={i}><button aria-label={'Play from '+clock(time)} onClick={()=>{player.current.currentTime=time;player.current.play()}}>{clock(time)}</button> <b>{speaker}</b> {line}</p>)}</details>
 </section>
}
export default function Podcast({stories}){
 return <><Link className="rt-back" to="/roots">← All stories</Link>
 <div className="rp-series"><small>Audio series / LUVPOTION</small><h1>Roots</h1>
 <p>One page of a Nigerian radio magazine. Two stories, nearly half a century later. Listen for the voice missing from a school debate and the one a family waited a week to hear.</p>
 {Object.keys(episodes).map(id=><Player key={id} series story={stories.find(s=>s.id===id)}/>)}
 {import.meta.env.PROD&&<a className="rt-back" href="/roots/podcast/feed.xml">Podcast RSS feed ↗</a>}
 </div></>
}

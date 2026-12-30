import {useState,useRef,useEffect} from 'react'
import {Link} from 'react-router-dom'
import art from './portraits.json'
import './power-room.css'

function Painting({work}){
 const image=<img src={'/power-room/'+work.n+'.webp'} alt={work.title+' by Anietie James Ekiko'}/>
 return <span className={'power-image'+(work.n===11?' painted-panel':'')} style={{'--ratio':work.ratio}}>{image}</span>
}
function Investigation(){
 const [list,set]=useState(null)
 useEffect(()=>{
  const controller=new AbortController()
  fetch('/power-room/archive.json',{signal:controller.signal}).then(r=>r.json()).then(set).catch(e=>{if(e.name!=='AbortError')set([])})
  return ()=>controller.abort()
 },[])
 return <><img className="power-map" src="/power-room/board.webp" alt="Investigation board of Nigerian leaders"/>
 <h2>Leadership files</h2>
 {!list?'Opening the archive…':!list.length?'Reconnect to load the archive.':list.map(file=><details key={file.number}><summary>{file.name} · {file.term}</summary><p>{file.context}</p></details>)}</>
}
export default function PowerRoom(){
 const [room,change]=useState('Museum'),[index,select]=useState(0),[playing,play]=useState(false)
 const dialog=useRef(null),cinema=room==='Cinema',work=art[cinema?0:index]
 function step(delta){select(i=>(i+delta+art.length)%art.length)}
 return <section className="power-room">
 <Link to="/exhibitions">← Exhibitions</Link>
 <h1>Heads of State</h1>
 <div className="power-tabs">{['Investigation','Museum','Cinema'].map(m=><button key={m} aria-pressed={m===room} onClick={()=>{if(m!==room){change(m);play(false)}}}>{m}</button>)}</div>
 {room==='Investigation'?<Investigation/>:<>
 {cinema&&playing?<video autoPlay playsInline controls src="/power-room/storm-vertical.mp4" aria-label="The Storm Rider"/>:
 <button className="power-picture" aria-label={(cinema?'Play ':'Enlarge ')+work.title} onClick={()=>cinema?play(true):dialog.current.showModal()}>
 <Painting work={work}/>{cinema&&<span className="power-play" aria-hidden="true">▶</span>}
 </button>}
 <div aria-live="polite"><h2>{work.title}</h2>{work.name} · {work.term}{cinema?' · 1:49':''}</div>
 {!cinema&&<>
 <div className="power-steps"><button onClick={()=>step(-1)}>← Prev</button><span>{index+1} / {art.length}</span><button onClick={()=>step(1)}>Next →</button></div>
 <dialog ref={dialog} aria-label={work.title}><button onClick={()=>dialog.current.close()}>Done</button><Painting work={work}/></dialog>
 {work.n===11&&<a href="https://www.youtube.com/shorts/vncDqyQA73o">Behind the scenes · Making of Indigo Blue ↗</a>}
 <h3>Artist’s editorial · Anietie James Ekiko</h3>
 {work.body.split('\n\n').map((p,i)=><p key={i}>{p}</p>)}
 </>}
 </>}
 </section>
}

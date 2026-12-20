import {useEffect,useRef,useState} from 'react'
import './share.css'

const formats={
 story:['Story','9:16','png','image/png'],
 post:['Feed','4:5','png','image/png'],
 reel:['Audio story','9:16','mp4','video/mp4']
}
function publicLink(id){
 const configured=import.meta.env.VITE_SITE_URL
 const url=new URL('/roots/'+id+'/',configured||location.origin)
 return url.protocol==='https:'&&!/^(localhost|127\.|192\.168\.|10\.|\[::1\])/.test(url.hostname)?url.href:''
}
export default function Share({story}) {
 const ref=useRef(null), [active,setActive]=useState(false)
 const [format,setFormat]=useState('story'),[message,report]=useState(''),[file,prepare]=useState(null)
 const [expanded,setExpanded]=useState(false)
 const [name,ratio,ext,type]=formats[format]
 const link=publicLink(story.id)
 const podcast=['school','linkup'].includes(story.id)
 const clip=podcast&&format==='reel'
 const caption=[story.caption,podcast?'Listen to the full conversation on LUVPOTION Roots.':'',story.title+' · LUVPOTION Roots',link,story.headsOfState?'#LUVPOTION #HEADSOFSTATE':'#LUVPOTION'].filter(Boolean).join('\n\n')
 const src=clip?'/roots/podcast/'+story.id+'-clip.mp4':'/roots/share/'+story.id+'-'+format+'.'+ext
 const download='LUVPOTION-'+story.id+'-'+format+'.'+ext
 useEffect(()=>{
  if(!active)return
  let stale=false
  fetch(src).then(r=>{
   if(!r.ok||!r.headers.get('content-type')?.includes(type))throw Error()
   return r.blob()
  }).then(blob=>{if(!stale)prepare(new File([blob],download,{type}))})
  .catch(()=>{if(!stale)report('The file could not load. Close this panel and retry.')})
  return ()=>{stale=true}
 },[src,active,download,type])
 function open(){
  document.querySelectorAll('.rt audio').forEach(a=>a.pause())
  report('');setActive(true);ref.current.showModal()
 }
 async function copy(text,what){
  try{await navigator.clipboard.writeText(text);report(what+' copied.')}
  catch{report('Select the text in the caption box to copy it manually.')}
 }
 const native=file&&navigator.share&&navigator.canShare?.({files:[file]})
 async function send(){
  try{await navigator.share({files:[file]});report('Share sheet closed.')}
  catch(e){report(e.name==='AbortError'?'Sharing cancelled.':'Save the file, then attach it in your app.')}
 }
 return <><button className="rt-share-open" onClick={open}>Share story ↗</button>
 <dialog aria-label="Share story" className={'rs-box'+(expanded?' rs-big':'')} ref={ref}
  onClose={()=>{setActive(false);setExpanded(false);prepare(null)}}
  onClick={e=>{if(e.target===ref.current)ref.current.close()}}>
 {active&&<div className="rs-inner">
 <div className="rs-preview">
 {format==='reel'?<video aria-label={'Narrated video of '+story.title} src={src} controls playsInline preload="metadata" poster={clip?undefined:src.replace('.mp4','.png')}/>:<button aria-label={expanded?'Return to sharing':'View artwork alone'} onClick={()=>setExpanded(!expanded)}><img src={src} alt={story.title+' · '+name}/></button>}
 </div>
 <div className="rs-tools"><div className="rs-heading"><span>LUVPOTION / ROOTS</span><button aria-label="Close sharing" onClick={()=>ref.current.close()}>×</button></div>
 <h2>Share this story</h2>
 <div className="rt-flex">{Object.entries(formats).filter(([id])=>(!story.reading&&!story.video&&story.id!=='benin')||id!=='reel').map(([id,[label]])=><button key={id} aria-pressed={id===format} onClick={()=>{if(id!==format){prepare(null);report('');setFormat(id)}}}>{podcast&&id==='reel'?'Podcast trailer':label}</button>)}</div>
 <p>{ratio} · {ext.toUpperCase()} · {format==='reel'?clip?'Three synthetic voices · Podcast trailer':'English narration with a synthetic voice':'Tap the artwork for a clean view. Tap again to return.'}</p>
 <div className="rt-flex">{native&&<button className="rs-send" onClick={send}>Share {ext==='mp4'?'video':'image'} ↗</button>}
 {file&&<a className="rs-file" href={src} download={download}>Download {ext.toUpperCase()} ↓</a>}</div>
 <label>Social caption<textarea readOnly rows={4} value={caption} onFocus={e=>e.target.select()}/></label>
 <div className="rt-flex"><button onClick={()=>copy(caption,'Caption')}>Copy caption</button>
 {link&&<button onClick={()=>copy(link,'Story link')}>Copy link</button>}</div>
 {!link&&<p>Local preview. Public links appear on the hosted site.</p>}
 <p role="status">{message}</p></div></div>}
 </dialog></>
}

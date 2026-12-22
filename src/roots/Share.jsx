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
  const controller=new AbortController()
  fetch(src,{signal:controller.signal}).then(r=>{
   if(!r.ok||!r.headers.get('content-type')?.includes(type))throw Error()
   return r.blob()
  }).then(blob=>{if(!controller.signal.aborted)prepare(new File([blob],download,{type}))})
  .catch(()=>{if(!controller.signal.aborted)report('The file could not load. Close this panel and retry.')})
  return ()=>{controller.abort()}
 },[src,active,download,type])
 function open(){
  document.querySelectorAll('.rt audio, .rt video').forEach(a=>a.pause())
  setFormat('story');report('');setActive(true);ref.current.showModal()
 }
 async function copy(text,what){
  try{await navigator.clipboard.writeText(text);report(what+' copied.')}
  catch{report('Select the text in the caption box to copy it manually.')}
 }

 let native=false
 try{native=!!(file&&navigator.share&&navigator.canShare?.({files:[file]}))}catch{native=false}
 const canCopy=ext==='png'&&!!window.ClipboardItem&&!!navigator.clipboard?.write
 async function copyCard(){
  try{
   await navigator.clipboard.write([new ClipboardItem({'image/png':file})])
   report('Card copied. Paste it into your Instagram Story.')
  }catch{report('Image copying unavailable. Try sharing the card from your phone.')}
 }
 async function sendLink(){
  try{await navigator.share({url:link,title:story.title})}
  catch(e){report(e.name==='AbortError'?'Sharing cancelled.':'Use Copy link instead.')}
 }
 async function send(){
  try{await navigator.share({files:[file]});report('Use Copy link for the Instagram Link sticker.')}
  catch(e){report(e.name==='AbortError'?'Sharing cancelled.':'This app could not share the file. Try Copy link.')}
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
 <div className="rs-actions">
 {native&&<button className="rs-send" onClick={send}>Share {ext==='mp4'?'video':'card'} ↗</button>}
 {canCopy&&<button disabled={!file} className={!native?'rs-send':''} onClick={copyCard}>Copy card</button>}
 {link&&<button onClick={()=>copy(link,'Story link')}>Copy link</button>}
 {link&&navigator.share&&!native&&<button onClick={sendLink}>Share link ↗</button>}
 </div>
 <p role="status">{message||(!file?'Preparing artwork…':format==='story'?
 native?'Choose Instagram in the share sheet, then Stories if offered. Add the story URL with a Link sticker.':
 canCopy?'Paste the copied card into Instagram Stories. Copy the link separately for the Link sticker.':'Download the card to add it to Instagram Stories. Copy the link for the Link sticker.':
 format==='post'?'Use the portrait card for your feed. Copy the caption separately.':clip?'Three synthetic voices · Podcast trailer':'English narration with a synthetic voice')}</p>
 <div className="rs-options">
 <button onClick={()=>copy(caption,'Caption')}>Copy caption</button>
 {file&&<a className="rs-file" href={src} download={download}>Download {ext.toUpperCase()} ↓</a>}
 </div>
 <details><summary>Preview caption · {ratio}</summary><label>Social caption<textarea readOnly rows={4} value={caption} onFocus={e=>e.target.select()}/></label></details>
 </div></div>}
 </dialog></>
}

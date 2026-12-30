import {useEffect,useState,useRef} from 'react'
import {Link} from 'react-router-dom'
import {db,result} from '../lib/cloud'
import {Copy} from '../pages/Publisher'
import {projectDefaults} from '../data/portfolios'
import {ikaDescription} from '../data/ika'
import './manage.css'

const names={roots:'story',shop:'product',auctions:'lot',exhibitions:'exhibition'}
const paths={roots:'/roots/',shop:'/drops/',exhibitions:'/exhibitions/'}
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').slice(0,80).replace(/^-|-$/g,'')
const fields={
 roots:['kind','place','community','hook','why','young','action','source','url','description'],
 shop:['artist','category','price','stock','collection','material','dimensions'],
 exhibitions:['artist','medium'],auctions:['artist','price','stage','start','end','url']
}
const labels={kind:'Topic',hook:'Opening hook',why:'Why it matters',young:'Young readers',action:'Question for readers',description:'Search description',url:'Link (https://)',source:'Source credit',price:'Price in naira',collection:'Exhibition slug',stage:'Sale status',start:'Starts · local time',end:'Ends · local time',stock:'Units available',cover:'Cover image URL',caption:'Image description'}
const localDate=x=>{const d=new Date(x);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}
function defaults(kind,row,stories){
 if(!row?.original)return {}
 if(kind==='roots'){
  const s=stories.find(s=>s.id===row.slug)
  if(!s)throw Error('Original unavailable. Reload the archive.')
  return {title:s.title,text:s.body.map((p,i)=>(s.heads?.[i]?'## '+s.heads[i]+'\n':'')+p).join('\n\n'),...Object.fromEntries(fields.roots.map(k=>[k,s[k]||'']))}
 }
 if(kind==='shop')return {title:'IKA — VASE 1',text:ikaDescription,category:'METAVASE',collection:'metavase',artist:'Anietie James Ekiko',stock:0,cover:'/assets/ika/front.webp'}
 const p=projectDefaults.find(p=>p.slug===row.slug)
 return {title:p.name,text:p.description||p.statement||'',medium:p.medium,artist:'Anietie James Ekiko',cover:'/assets/ika/front.webp'}
}
function Editor({stories,kind,row,initial,finish,close,dirty}){
 const [v,set]=useState(initial),[preview,toggle]=useState(false),[busy,lock]=useState(false),[error,fail]=useState('')
 const ref=useRef()
 const patch=changes=>{dirty.current=true;set(prev=>({...prev,...changes}))}
 const slug=row?.slug||clean(v.slug||v.title||'')
 function field(k){
  const type=['stock','price'].includes(k)?'number':['start','end'].includes(k)?'datetime-local':'text'
  const props={value:v[k]??'',onChange:e=>patch({[k]:e.target.value})}
  return <label key={k}>{labels[k]||k[0].toUpperCase()+k.slice(1)}
   {k==='stage'?<select {...props}>{['Preview','Scheduled','Closed','Withdrawn'].map(x=><option key={x}>{x}</option>)}</select>:['young','why','description','hook'].includes(k)?<textarea {...props}/>:<input {...props} type={type} maxLength={k==='title'?220:1500}/>}</label>
 }
 function format(a,b='',placeholder='Text'){
  const el=ref.current,from=el.selectionStart,to=el.selectionEnd,t=v.text||'',part=t.slice(from,to)||placeholder
  patch({text:t.slice(0,from)+a+part+b+t.slice(to)})
  requestAnimationFrame(()=>{el.focus();el.setSelectionRange(from+a.length,from+a.length+part.length)})
 }
 async function image(file){
  if(!file)return
  lock(true)
  try{
   const bitmap=await createImageBitmap(file),canvas=document.createElement('canvas'),scale=Math.min(1,960/Math.max(bitmap.width,bitmap.height))
   canvas.width=bitmap.width*scale;canvas.height=bitmap.height*scale
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close()
   const cover=canvas.toDataURL('image/webp',.78)
   if(cover.length>185000)throw Error('Choose a smaller or simpler image, or use an image URL.')
   patch({cover});fail('')
  }catch(e){fail(e.message)}finally{lock(false)}
 }
 async function submit(mode){
  if(busy)return
  lock(true);fail('')
  try{
   const doc={...v,title:v.title?.trim(),text:v.text?.trim()||''}
   delete doc.slug
   if(!doc.title||(!row&&kind==='roots'&&stories.some(s=>s.id===slug))||!slug||['listen','view','profile','courtyard'].includes(slug))throw Error('Enter a title and a unique URL slug.')
   if(doc.cover&&!/^(https:\/\/|\/(?!\/)|data:image\/(webp|png|jpeg);base64,)/i.test(doc.cover))throw Error('Use an uploaded image or an HTTPS image URL.')
   if(doc.url&&!/^https?:\/\//i.test(doc.url))throw Error('Use a complete web link.')
   for(const k of ['start','end'])if(doc[k])doc[k]=new Date(doc[k]).toISOString()
   if(mode==='publish'){
    if(!doc.text)throw Error('Write a description or story before publishing.')
    if(kind==='roots'&&!row?.original&&['hook','why','young','source','kind'].some(k=>!doc[k]?.trim()))throw Error('Add a topic, hook, significance, young readers version and source.')
    if(kind==='shop'&&(!Number.isSafeInteger(Number(doc.stock))||Number(doc.stock)<0||!/^[0-9]{1,10}([.][0-9]{1,2})?$/.test(String(doc.price))))throw Error('Enter stock as a whole number and a non-negative price. Use zero for a preview.')
    if(kind==='auctions'&&(!(Number(doc.price)>0)||!doc.start||!doc.end||doc.end<=doc.start))throw Error('Enter a positive opening price and a valid sale window.')
   }
   if(mode!=='draft'&&!confirm(mode==='publish'?'Publish “'+doc.title+'” now?':'Unpublish this item and keep it as a draft?'))return
   const change={updated:new Date().toISOString(),...(mode==='draft'?{draft:doc}:mode==='publish'?{live:doc,draft:null}:{draft:doc,live:null})}
   const table=db.from('lp_content')
   await result((row?table.update(change).eq('kind',kind).eq('slug',slug).eq('updated',row.updated):table.insert({kind,slug,...change})).select('slug').single())
   dirty.current=false;finish(mode==='publish'?'Published.':mode==='draft'?'Draft saved.':'Moved to drafts.')
  }catch(e){fail(e.message+' If someone changed this item, reopen it before saving.')}finally{lock(false)}
 }
 return <div className="hub-panel lp-edit">
 <div className="hub-actions"><button onClick={close}>← Back</button><small>{names[kind]} / {slug} · {(v.text||'').split(/\s+/).filter(Boolean).length} words</small></div>
 <fieldset disabled={busy}><div className="hub-actions"><button onClick={()=>toggle(!preview)}>{preview?'Edit':'Preview'}</button><button onClick={()=>submit('draft')}>Save draft</button><button className="ms-accent" onClick={()=>submit('publish')}>Publish</button>{row?.live&&<button onClick={()=>submit('hide')}>Unpublish</button>}</div>
 {error&&<p role="alert">{error}</p>}
 {preview?<><h2>{v.title}</h2><p>{v.hook}</p>{v.cover&&<img src={v.cover} alt={v.caption||''}/>}<Copy text={v.text}/>{fields[kind].filter(k=>v[k]&&k!=='hook').map(k=><p key={k}><b>{labels[k]||k}</b> · {v[k]}</p>)}</>:<>
 {field('title')}{!row&&field('slug')}
 {kind==='roots'&&<div className="hub-tools">{[['Heading','\n## '],['Bold','**','**'],['Italic','*','*'],['Quote','\n> '],['List','\n- '],['Link','[','](https://)']].map(([label,a,b])=><button key={label} onClick={()=>format(a,b)}>{label}</button>)}</div>}
 <textarea ref={ref} className="lp-manuscript" aria-label="Body" placeholder={kind==='roots'?'Tell the story…':'Describe this work…'} value={v.text||''} onChange={e=>patch({text:e.target.value})}/>
 <div className="lp-meta"><div><label>Upload cover<input type="file" accept="image/jpeg,image/webp,image/png" onChange={e=>image(e.target.files[0])}/></label>
 {v.cover?.startsWith('data:')?<button onClick={()=>patch({cover:''})}>Remove image</button>:field('cover')}{v.cover&&<img alt="" src={v.cover}/>}</div>{field('caption')}{fields[kind].map(field)}</div>
 </>}
 </fieldset></div>
}
export default function Manage({kind,dirty,refresh,create=false}){
 const [rows,set]=useState(null),[people,members]=useState([]),[stories,archive]=useState([]),[edit,open]=useState(null),[error,fail]=useState(''),[msg,say]=useState(''),[q,search]=useState(''),[status,filter]=useState('All')
 async function load(first=false){
  fail('')
  try{
   const [data,users,base]=await Promise.all([result(db.from('lp_content').select().eq('kind',kind).order('updated',{ascending:false})),result(db.rpc('lp_members')),kind==='roots'?import('../roots/originals.js'):null])
   members(users);archive(base?.stories||[]);set(data);if(first&&create===true)begin(null);if(first&&typeof create==="string"){const row=data.find(r=>r.slug===create);if(row){const initial={...defaults(kind,row,base?.stories||[]),...(row.draft||row.live)};for(const k of ['start','end'])if(initial[k])initial[k]=localDate(initial[k]);open({row,initial})}}
  }catch(e){fail(e.message)}
 }
 useEffect(()=>{load(true)},[kind])
 const title=r=>r.draft?.title||r.live?.title||stories.find(s=>s.id===r.slug)?.title||r.slug
 function begin(row){
  const initial={...(row?defaults(kind,row,stories):kind==='auctions'?{stage:'Preview'}:kind==='shop'?{stock:0,price:0}:{}),...(row?.draft||row?.live)}
  for(const k of ['start','end'])if(initial[k])initial[k]=localDate(initial[k])
  open({row,initial});say('');window.scrollTo(0,0)
 }
 function close(){if(!dirty.current||confirm('Discard unsaved changes?')){dirty.current=false;open(null)}}
 const visible=rows?.filter(r=>(status==='All'||(status==='Drafts'?r.draft:r.live))&&(title(r)+' '+r.slug).toLowerCase().includes(q.toLowerCase()))
 if(edit)return <Editor stories={stories} {...edit} kind={kind} dirty={dirty} close={close} finish={m=>{open(null);say(m);load();refresh()}}/>
 return <section className="hub-panel"><div className="hub-actions"><h2>{kind==='roots'?'ROOTS':kind==='shop'?'Inventory':kind==='exhibitions'?'Curated exhibitions':'Auction lots'}</h2><button disabled={!rows} onClick={()=>begin(null)}>+ New {names[kind]}</button></div>
 {kind==='auctions'&&<p>Publish sale previews and schedules. Online bidding is closed.</p>}
 {kind==='shop'&&<p>Set price to zero for a preview. Signed-in customers can send unpaid order requests. Stock is not reserved.</p>}
 {msg&&<p role="status">{msg}</p>}{error&&<p role="alert">{error} <button onClick={()=>load()}>Retry</button></p>}
 <div className="hub-tools"><input aria-label="Search" placeholder="Search by title or slug" value={q} onChange={e=>search(e.target.value)}/>{['All','Published','Drafts'].map(t=><button key={t} aria-pressed={t===status} onClick={()=>filter(t)}>{t}</button>)}</div>
 {!rows&&!error&&<p>Loading…</p>}{visible?.length===0&&<p>No matching entries.</p>}
 {visible?.map(r=><div className="hub-item" key={r.slug}><div><small>{r.live?'Published':'Private'}{r.draft?' · Draft':''} / {people.find(u=>u.id===r.owner)?.handle||'Admin'}</small><strong>{title(r)}</strong>
 {r.live&&<Link to={kind==='auctions'?'/auctions':paths[kind]+r.slug+(kind==='roots'?'/':'')}>View ↗</Link>}</div>
 <div className="hub-actions"><button onClick={()=>begin(r)}>Edit</button>
 {r.live&&r.draft&&<button onClick={async()=>{if(confirm("Discard the draft and keep the published version?"))try{await result(db.from("lp_content").update({draft:null,updated:new Date().toISOString()}).eq("kind",kind).eq("slug",r.slug).eq("updated",r.updated).select("slug").single());load();refresh()}catch(e){fail(e.message)}}}>Discard draft</button>}{!r.original&&!r.live&&<button onClick={async()=>{if(confirm('Permanently delete this draft?'))try{await result(db.from('lp_content').delete().eq('kind',kind).eq('slug',r.slug).eq('updated',r.updated).select('slug').single());load();refresh()}catch(e){fail(e.message)}}}>Delete</button>}</div></div>)}
 </section>
}

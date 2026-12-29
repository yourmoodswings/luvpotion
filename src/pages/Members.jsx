import {useEffect,useState} from 'react'
import {Link,useNavigate,useParams,useLocation} from 'react-router-dom'
import {sharedRequired} from '../lib/sharedApi'
import './members.css'

async function api(path,method='GET',data){
 if(!sharedRequired)return (await import('../lib/cloud')).cloud(path,method,data)
 const res=await fetch('/api/community/'+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 if(!res.headers.get('Content-Type')?.includes('application/json'))throw Error('Member service unavailable. Try again shortly.')
 const result=await res.json()
 if(!res.ok)throw Error(result.error)
 return result
}
function useData(path){
 const [state,update]=useState(null);const value=state?.path===path?state.value:null
 useEffect(()=>{let live=true
 if(path)api(path).then(x=>{if(live)update({path,value:x})}).catch(e=>{if(live)update({path,value:{error:e.message}})})
 return()=>{live=false}
 },[path])
 return value
}
const field=(title,name,value='',max=80,required=true,type='text')=><label>{title}<input name={name} type={type} required={required} maxLength={max} minLength={type==='password'?12:1} defaultValue={value}/></label>
const story=(title,name,value='',max=800,required=true)=><label>{title}<textarea name={name} maxLength={max} required={required} defaultValue={value}/></label>
function Form({children,submit}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false)
 return <form onSubmit={async e=>{
 e.preventDefault();if(busy)return
 setBusy(true);setError('')
 try{await submit(Object.fromEntries(new FormData(e.currentTarget)),e.nativeEvent.submitter?.value)}
 catch(e){setError(e.message)}finally{setBusy(false)}
 }}><fieldset disabled={busy}>{children}</fieldset>{error&&<p role="alert">{error}</p>}</form>
}
function Shows({rows=[],edit=false}){
 return <div className="ms-grid">{rows.map(s=><article key={s.id}>
 <small>{edit?s.status:s.city||'Exhibition'}</small>
 <h2><Link to={'/exhibitions/view/'+s.id}>{s.title}</Link></h2>
 {edit?<Link to={'/studio/show/'+s.id}>Edit exhibition →</Link>:<Link to={'/artists/profile/'+s.owner}>{s.name}</Link>}</article>)}</div>
}
export function CommunityShows(){
 const g=useData('gallery')

 return <section className="members inline"><div className="ms-row"><h2>Artist exhibitions</h2><Link className="ms-btn" to="/studio">Launch an exhibition ↗</Link></div>
 {g?.error?<p role="alert">{g.error}</p>:<Shows rows={g?.shows}/>}</section>
}
import {DeviceBookmark} from './Shelf'
export function SaveStory({id,title}){
 return <MemberBookmark id={id} title={title}/>
}
function MemberBookmark({id,title}){
 const data=useData('me'),lib=useData('library'),[marked,set]=useState(null),[err,fail]=useState('')
 const saved=marked??lib?.saved?.includes(id)

 if(!data?.me)return <><DeviceBookmark id={id} title={title}/><Link to={'/account?story='+encodeURIComponent(id)}>Sign in to sync</Link></>
 return <><button disabled={!lib} onClick={async()=>{try{await api('bookmark',saved?'DELETE':'POST',{id});set(!saved)}catch(e){fail(e.message)}}}>{saved?'Saved ✓':'Save story'}</button>{err&&<span role="alert">{err}</span>}</>
}
function Library(){
 const data=useData('library'),[search,set]=useState(''),[all,toggle]=useState(false)
 if(!data||data.error)return <p>{data?.error||'Opening your shelf…'}</p>
 const list=data.stories.filter(s=>(all||data.saved.includes(s.id))&&[s.title,s.place,s.kind].join(' ').toLowerCase().includes(search.toLowerCase()))
 return <><h1>My shelf</h1><div className="ms-row"><button aria-pressed={!all} onClick={()=>toggle(false)}>Saved ({data.saved.length})</button><button aria-pressed={all} onClick={()=>toggle(true)}>All stories</button></div>
 <label>Search ROOTS<input type="search" value={search} onChange={e=>set(e.target.value)}/></label>
 {!list.length&&<p>{search?'No matching stories.':'Open a story in ROOTS and tap Save story to keep it here.'}</p>}
 <div className="ms-grid">{list.map(s=><article key={s.id}><small>{s.place}</small><h2><Link to={'/roots/'+s.id+'/'}>{s.title}</Link></h2></article>)}</div></>
}
function ExhibitionEditor({id}){
 const record=useData(id?'show/'+id:null),[items,set]=useState(null),[err,fail]=useState(''),[adding,pending]=useState(false),go=useNavigate()
 const works=items??record?.works??[]
 if(id&&(!record||record.error))return <p>{record?.error||'Opening exhibition…'}</p>
 async function image(e){
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 pending(true);fail('')
 try{
 const original=await createImageBitmap(file),canvas=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(original.width,original.height))
 canvas.width=original.width*scale;canvas.height=original.height*scale
 const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(original,0,0,canvas.width,canvas.height);original.close()
 const image=canvas.toDataURL('image/jpeg',.82)
 if(image.length>650000)throw Error('This image is too large. Choose a smaller file.')
 set([...works,{image,title:'',medium:''}])
 }catch(e){fail(e.message)}finally{pending(false)}
 }
 return <><Link to="/studio">← Studio</Link><h1>{id?'Edit exhibition':'New exhibition'}</h1>
 <Form submit={async(d,action)=>{
 if(adding)throw Error('Wait for the artwork to load.')
 const payload={id,title:d.title,story:d.story,works,submit:action==='publish'||action==='submit',launch:action==='publish'}
 if(sharedRequired&&new Blob([JSON.stringify(payload)]).size>2000000)throw Error('This exhibition exceeds 2 MB. Use smaller artwork files.')
 const result=await api('shows','POST',payload)
 go(payload.launch?'/exhibitions/view/'+result.id:'/studio')
 }}>
 {field('Exhibition title','title',record?.title,120)}{story('Artist statement','story',record?.story,2400)}
 <h2>Artwork · {works.length}/10</h2>
 {works.map((work,i)=><article key={i}><img alt={work.title} src={work.image}/>{['title','medium'].map(key=><label key={key}>{key==='title'?'Artwork title':'Medium and year'}<input maxLength={100} required={key==='title'} value={work[key]} onChange={e=>set(works.map((w,j)=>i===j?{...w,[key]:e.target.value}:w))}/></label>)}
 <div className="ms-row">{i>0&&<button type="button" onClick={()=>{const a=works.slice();[a[i],a[i-1]]=[a[i-1],a[i]];set(a)}}>Move up</button>}<button type="button" onClick={()=>set(works.filter((_,j)=>i!==j))}>Remove artwork</button></div></article>)}
 {works.length<10&&<label>Add artwork<input type="file" accept="image/jpeg,image/png,image/webp" disabled={adding} onChange={image}/></label>}
 {err&&<p role="alert">{err}</p>}
 <p>Launch makes your exhibition public immediately. Saving as a draft or requesting review keeps it private.</p>
 <div className="ms-row"><button value="draft">Save draft</button><button value="submit" disabled={!works.length}>Request review</button><button className="ms-accent" disabled={!works.length} value="publish">Launch exhibition</button>
 {id&&<button type="button" onClick={async()=>{if(confirm('Delete this exhibition and its artworks?'))try{await api('shows','DELETE',{id});go('/studio')}catch(e){fail(e.message)}}}>Delete exhibition</button>}</div>
 </Form></>
}
function GoogleButton({artist,story}){
 const [enabled,enable]=useState(false),[error,fail]=useState('')
 useEffect(()=>{
  let active=true
  import('../lib/cloud').then(async({db})=>{
   const r=await fetch(db.supabaseUrl+'/auth/v1/settings',{headers:{apikey:db.supabaseKey}})
   if(r.ok&&active)enable((await r.json()).external?.google===true)
  }).catch(()=>{})
  return ()=>{active=false}
 },[])
 if(!enabled)return null
 return <><button className="ms-google" type="button" onClick={async()=>{
  try{await (await import('../lib/cloud')).googleLogin(artist,story)}catch{fail('Could not open Google sign-in. Try again.')}
 }}>Continue with Google</button>{error&&<p role="alert">{error}</p>}<p>or use your username</p></>
}
function Screen({page}){
 const {id}=useParams(),location=useLocation(),params=new URLSearchParams(location.search)
 const user=useData('me'),gallery=useData(['artists','artist'].includes(page)?'gallery':null),show=useData(page==='show'?'show/'+id:null)
 const me=user?.me
 if(page==='artists'||page==='artist'){
 if(gallery?.error)return <p role="alert">{gallery.error}</p>
 if(page==='artist'){
 const a=gallery?.artists.find(a=>a.id===id)
 if(!a)return <p>{gallery?'Artist unavailable.':'Loading profile…'}</p>
 return <><Link to="/artists">← Artists</Link><h1>{a.name}</h1><small>{a.city}</small><p>{a.bio}</p><Shows rows={gallery.shows.filter(s=>s.owner===id)}/></>
 }
 return <><div className="ms-row"><h1>Artists</h1><Link className="ms-btn" to={me?'/studio':'/join?artist=1'}>{me?.artist?'My studio':'Create artist profile'} ↗</Link></div>
 <div className="ms-feature"><img src="/assets/ika/aje.webp" alt="Anietie James Ekiko"/><div><small>Featured artist</small><h2>Anietie James Ekiko</h2><p>How does a towel become a sculpture? Step inside the making of IKA.</p><Link to="/artists/the-maker">Visit portfolio →</Link></div></div>
 <div className="ms-grid">{gallery?.artists.map(a=><article key={a.id}><small>{a.city}</small><h2><Link to={'/artists/profile/'+a.id}>{a.name}</Link></h2><p>{a.bio}</p></article>)}</div></>
 }
 if(page==='show'){
 if(!show||show.error)return <p>{show?.error||'Opening exhibition…'}</p>
 return <><small>{show.status==='published'?'On view':show.status+' · private preview'}</small><h1>{show.title}</h1><Link to={'/artists/profile/'+show.owner}>{show.name}</Link><p>{show.story}</p>{show.works.map((w,i)=><figure key={i}><img alt={w.title} src={w.image}/><figcaption>{w.title} · {w.medium}</figcaption></figure>)}{me?.id===show.owner&&<Link to={'/studio/show/'+id}>Edit exhibition →</Link>}</>
 }
 if(!user||user.error)return <p role="status">{user?.error||'Opening account…'}</p>
 const artist=params.has('artist')||page==='studio'||page==='edit',join=page==='join',suffix=artist?'?artist=1':location.search
 if(!me)return <div className="ms-auth"><div><small>{artist?'Artist studio':'LUVPOTION / Membership'}</small><h1>{join?artist?'Join as an artist':'Create account':'Sign in'}</h1>
 {!sharedRequired&&<GoogleButton artist={artist} story={params.get('story')}/>}<Form submit={async d=>{await api(join?'register':'login','POST',d)
 const target=params.get('story')
 if(target&&/^[a-z0-9-]+$/.test(target)){await api('bookmark','POST',{id:target});window.location.replace('/roots/'+target+'/');return}
 window.location.replace(params.get('next')==='admin'?'/admin':artist?'/studio':page==='shelf'?'/account/shelf':'/account')
 }}>
 {join&&field('Display name','name')}{sharedRequired?field('Email','email','',254,true,'email'):<label>Username<input name="username" required minLength={3} maxLength={30} pattern="[A-Za-z0-9][A-Za-z0-9_]{2,29}" title="3–30 letters, numbers and underscores. Begin with a letter or number." autoCapitalize="none" autoComplete="username" spellCheck={false}/></label>}
 <label>Password · at least 12 characters<input type="password" name="password" required minLength={12} maxLength={sharedRequired?256:72} autoComplete={join?'new-password':'current-password'}/></label>
 {join&&!sharedRequired&&<p>Keep your username and password safe. Username accounts have no email recovery. Google sign-in creates a separate account.</p>}
 <div className="ms-row"><button>{join?'Create account':'Sign in'}</button><Link to={(join?'/account':'/join')+suffix}>{join?'Already a member? Sign in':'Create account'}</Link></div>
 </Form>{!artist&&<Link to="/join?artist=1">Join as an artist →</Link>}</div><img alt="Detail of IKA" src="/assets/ika/paint-detail.webp"/></div>
 if(page==='shelf')return <Library/>
 if(page==='edit'&&me.artist)return <ExhibitionEditor id={id}/>
 if(page==='studio'&&me.artist)return <><small>Artist studio</small><h1>{me.name}</h1><div className="ms-row"><Link className="ms-btn" to="/studio/show">New exhibition +</Link><Link to={'/artists/profile/'+me.id}>View portfolio</Link><Link to="/account/profile">Edit profile</Link></div>
 <Shows rows={user.shows} edit/>{!user.shows.length&&<p>Start with a title, an artist statement and the first piece you want visitors to see.</p>}</>
 if(page==='profile'||artist||join)return <><small>Profile settings</small><h1>{artist?'Set up your artist profile':'Edit profile'}</h1><Form submit={async d=>{
 await api('profile','PUT',{...d,artist:!!d.artist});window.location.assign(d.artist?'/studio':'/account')
 }}>{field('Display name','name',me.name)}{field('City or region','city',me.city,90,false)}{story('Biography · required for artists','bio',me.bio,800,artist)}
 <label><input type="checkbox" name="artist" defaultChecked={artist||!!me.artist}/> List my name, city and biography in Artists</label>
 <p>Removing your public profile returns your exhibitions to drafts.</p><button>{artist?'Save and open studio':'Save profile'}</button></Form></>
 return <><small>My account</small><h1>{me.name}</h1><div className="ms-row">{me.admin&&<Link to="/admin">Admin dashboard ↗</Link>}<Link to="/account/profile">Edit profile</Link><button onClick={async()=>{await api('logout','POST',{});window.location.assign('/account')}}>Sign out</button></div>
 <div className="ms-grid">{[['/account/shelf','My shelf','Saved ROOTS stories'],['/studio',me.artist?'My studio':'Become an artist','Manage your portfolio and exhibitions'],['/account/orders','Orders','Order links on this device']].map(([to,title,note])=><article key={to}><h2><Link to={to}>{title} ↗</Link></h2><p>{note}</p></article>)}</div></>
}
export default function Members({page}){return <section className="members"><Screen page={page}/></section>}

import {sharedRequired} from '../lib/sharedApi'
import {useState} from 'react'
import {Link} from 'react-router-dom'
import './dashboard.css'

export function Banner({label,title,children,admin}){
 return <header className="hub-banner">
  <div><small>LUVPOTION / {label}</small><h1>{title}</h1><div className="hub-actions">{children}</div></div>
  <img alt="" src={admin?'/roots/ankara-horse.webp':'/assets/ika/paint-detail.webp'}/>
 </header>
}

export function Stats({items}){
 return <div className="hub-stats">{items.map(([label,value,to])=>{
  const content=<><small>{label}</small><b>{value??'…'}</b><span>↗</span></>
  return typeof to==='string'?<Link key={label} to={to}>{content}</Link>:<button key={label} onClick={to}>{content}</button>
 })}</div>
}
export function Reading({stories,saved=[],toggle,action}){
 const [query,search]=useState(''),[limit,more]=useState(6),[only,filter]=useState(false)
 const list=stories.filter(s=>(!only||saved.includes(s.id))&&[s.title,s.id,s.place,s.kind].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 return <>
 <div className="hub-tools"><input type="search" aria-label="Search stories" placeholder="Search stories…" value={query} onChange={e=>{search(e.target.value);more(6)}}/>
 {toggle&&<button aria-pressed={only} onClick={()=>filter(!only)}>{only?'Show all':'Saved only'}</button>}</div>
 {list.slice(0,limit).map(s=><div className="hub-item" key={s.id}>
 <Link to={'/roots/'+s.id+'/'}><small>ROOTS / {s.id.replaceAll('-',' ')}</small><strong>{s.title}</strong></Link>
 {action?action(s):<button aria-pressed={saved.includes(s.id)} onClick={()=>toggle(s.id)}>{saved.includes(s.id)?'Saved ✓':'+ Save'}</button>}
 </div>)}
 {!list.length&&<p>{only&&!saved.length?'Choose a story and tap Save to start your shelf.':'No matching stories.'}</p>}
 {list.length>limit&&<button onClick={()=>more(limit+10)}>More stories · {list.length-limit}</button>}
 </>
}

export default function Dashboard({user,library,api,studio=false}){
 const {me,shows=[]}=user
 const [stage,filter]=useState('all')
 const visible=shows.filter(s=>stage==='all'||s.status===stage)
 const [marks,mark]=useState(null),[error,fail]=useState(''),[busy,lock]=useState(false)
 const saved=marks??library?.saved
 async function toggle(id){
  if(busy)return
  lock(true);fail('')
  try{
   const remove=saved.includes(id)
   await api('bookmark',remove?'DELETE':'POST',{id})
   mark(remove?saved.filter(x=>x!==id):[...saved,id])
  }catch(e){fail(e.message)}finally{lock(false)}
 }
 return <div className="hub">
 <Banner label={studio?'Artist studio':me.artist?'Artist account':'Member account'} title={me.name}>
 <Link to="/account/profile">Edit profile</Link>
 {me.orderStaff&&<Link to="/account/order-desk">Order desk ↗</Link>}
 {me.admin&&<Link to="/admin">Publishing desk ↗</Link>}
 {studio?<Link to="/account">My account</Link>:<button onClick={async()=>{try{await api('logout','POST',{});window.location.assign('/account')}catch(e){fail(e.message)}}}>Sign out</button>}
 </Banner>
 <Stats items={[[ 'Saved stories',saved?.length,'/account/shelf'],['Exhibitions',shows.length,'/studio'],['On view',shows.filter(s=>s.status==='published').length,me.artist?'/artists/profile/'+me.id:'/exhibitions']]}/>
 {me.paused&&<p role="status">Profile changes, publishing and new requests are paused.</p>}
 {error&&<p role="alert">{error}</p>}
 <div className="hub-cols"><div>
 <section className="hub-panel"><small>{me.artist?'My exhibitions':'Artist studio'}</small>
 <h2>{me.artist?'Your exhibitions':'Exhibit with us'}</h2>
 {!me.artist?<p>Add your name, location and a short biography, then build a show with up to ten works.</p>:!shows.length&&<p>Start with a title and one artwork. Save a private draft, arrange the pieces, then preview the exhibition before publishing.</p>}
 <div className="hub-actions"><Link className="ms-btn" to={me.artist?'/studio/show':'/studio'}>{me.artist?'+ New exhibition':'Create artist profile'}</Link>
 {me.artist&&<Link to={'/artists/profile/'+me.id}>Public portfolio ↗</Link>}</div>
 {shows.length>0&&<div className="hub-tools">{Object.entries({all:'All',draft:'Drafts',submitted:'In review',published:'On view'}).map(([s,label])=><button key={s} aria-pressed={stage===s} onClick={()=>filter(s)}>{label} · {s==='all'?shows.length:shows.filter(x=>x.status===s).length}</button>)}</div>}
 {shows.length>0&&!visible.length&&<p>No exhibitions in this section.</p>}
 {visible.map(s=><div className="hub-item" key={s.id}><Link to={'/exhibitions/view/'+s.id}><small>{s.status} {s.updated&&' · '+new Date(s.updated).toLocaleDateString()}</small><strong>{s.title}</strong></Link><Link to={'/studio/show/'+s.id}>Edit →</Link></div>)}
 </section>
 <section className="hub-panel"><small>ROOTS</small><h2>Reading room</h2>
 {library?.error?<p role="alert">{library.error}</p>:!library?<p>Opening library…</p>:<Reading stories={library.stories} saved={saved} toggle={toggle}/>}</section>
 </div><aside>
 <section className="hub-panel"><small>Profile · {me.artist?'Public':'Member'}</small><h2>{me.city||me.name}</h2><p>{me.bio||'Add a biography and your city in profile settings.'}</p><Link to="/account/profile">Profile settings →</Link></section>
 <nav className="hub-panel"><small>Explore</small>{[sharedRequired?['/account/orders','Orders']:['/account/requests','My order requests'],['/drops','Shop'],['/auctions','Auctions'],['/exhibitions','Exhibitions'],['/artists','Artists'],['/roots','ROOTS library']].map(([url,t])=><Link className="hub-item" to={url} key={url}>{t} ↗</Link>)}</nav>
 </aside></div></div>
}

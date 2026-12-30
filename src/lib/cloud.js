import {published,mergeStories} from './publishing'
import {createClient} from '@supabase/supabase-js'
import entries from 'virtual:pocket-index'

// The browser receives only the publishable key. All permissions are enforced by Postgres.
export const db=createClient('https://pbpmaairxptihmvmolld.supabase.co','sb_publishable_VvMWvPoNRs-3aHeQ9SE61g_SAG5AmBg',{auth:{storageKey:'lp-auth-v1',flowType:'pkce'}})
export async function result(request){
 const {data,error}=await request
 if(error)throw new Error(error.message)
 return data
}
const bucket=db.storage.from('artwork')
const shows=()=>db.from('shows')
const summary='id,owner,title,story,status,updated,profiles(name,city,bio)'
const flat=({profiles,...s})=>({...s,...profiles})
const stories=Object.values(entries).filter(x=>x[3]).map(x=>({id:x[3],title:x[4]}))
async function images(works){
 if(!works.length)return []
 return Promise.all(works.map(async w=>{
  const {signedUrl}=await result(bucket.createSignedUrl(w.path,1800))
  return {...w,image:signedUrl}
 }))
}
async function save(user,d){
 const old=d.id?(await result(shows().select('works').eq('id',d.id).eq('owner',user.id).single())).works:[]
 let committed=false
 const uploaded=[],works=[]
 try{
  for(const {image,title,medium,path} of d.works){
   const item={title,medium,path}
   if(!path){
    if(!image.startsWith('data:image/jpeg;base64,'))throw Error('Choose a JPEG image.')
    item.path=user.id+'/'+crypto.randomUUID()+'.jpg'
    const blob=await (await fetch(image)).blob()
    await result(bucket.upload(item.path,blob,{contentType:'image/jpeg'}))
    uploaded.push(item.path)
   }
   works.push(item)
  }
  const row={title:d.title,story:d.story,works,status:d.launch?'published':d.submit?'submitted':'draft'}
  const saved=await result((d.id?shows().update(row).eq('id',d.id).eq('owner',user.id).eq('updated',d.updated):shows().insert(row)).select('id').maybeSingle())
  if(!saved)throw Error('This exhibition changed. Open the latest version before saving.')
  committed=true
  const unused=old.filter(x=>!works.some(y=>y.path===x.path)).map(x=>x.path)
  if(unused.length)await bucket.remove(unused).catch(()=>{})
  return saved
 }catch(e){if(!committed&&uploaded.length)await bucket.remove(uploaded);throw e}
}
export async function googleLogin(artist,story,reaction){
 sessionStorage.setItem('lp-return',JSON.stringify({artist,story,reaction,time:Date.now()}))
 await result(db.auth.signInWithOAuth({provider:'google',options:{redirectTo:'https://luvpotion.art/account',queryParams:{prompt:'select_account'}}}))
}
export async function cloud(path,method='GET',d={}){
 if(path==='logout')return result(db.auth.signOut({scope:'local'}))
 if(path==='login'||path==='register'){
  const username=d.username.trim().toLowerCase()
  if(!/^[a-z0-9][a-z0-9_]{2,29}$/.test(username))throw Error('Use 3–30 letters, numbers or underscores. Start with a letter or number.')
  if(path==='register'){
   const {data,error}=await db.functions.invoke('register-member',{body:{username,password:d.password,name:d.name.trim()}})
   if(error){
    const detail=await error.context?.json?.().catch(()=>null)
    throw Error(detail?.error||'Registration is unavailable. Please try again shortly.')
   }
   if(!data?.created)throw Error('Your account could not be created.')
  }
  const {error}=await db.auth.signInWithPassword({email:username+'@members.luvpotion.invalid',password:d.password})
  if(error)throw Error(path==='register'?'Account created. Sign in with your username.':'Check your username and password.')
  return {ok:true}
 }
 const {session}=await result(db.auth.getSession())
 const user=session?.user
 if(path==='gallery'){
  const [artists,rows]=await Promise.all([result(db.from('profiles').select().eq('artist',true)),result(shows().select(summary+',cover:works->0->>path').eq('status','published').order('updated',{ascending:false}))])
  const paths=rows.map(r=>r.cover).filter(Boolean)
  const covers=new Map()
  if(paths.length){
   const {data}=await bucket.createSignedUrls(paths,1800).catch(()=>({}))
   for(const img of data||[])if(img.signedUrl)covers.set(img.path,img.signedUrl)
  }
  return {artists,shows:rows.map(r=>({...flat(r),cover:covers.get(r.cover)}))}
 }
 if(path.startsWith('show/')){
  const row=await result(shows().select(summary+',works').eq('id',path.slice(5)).maybeSingle())
  if(!row)throw Error('This exhibition is private or no longer available.')
  const s=flat(row)
  return {...s,works:await images(s.works)}
 }
 if(path==='library'){
  const marks=user?await result(db.from('bookmarks').select('story').eq('owner',user.id)):[]
  const list=mergeStories(stories,await published('roots').catch(()=>[]));return {stories:list,saved:marks.map(x=>x.story).filter(id=>list.some(s=>s.id===id))}
 }
 if(path==='me'){
  if(!user)return {me:null}
  const next=sessionStorage.getItem('lp-return')
  if(next&&location.pathname==='/account'){
   sessionStorage.removeItem('lp-return')
   const dest=JSON.parse(next)
   if(user.app_metadata?.provider==='google'&&Date.now()-dest.time<600000){
    if(dest.reaction&&/^[a-z0-9-]+$/.test(dest.reaction))location.replace('/roots/'+dest.reaction+'/#discussion')
    else if(dest.story&&/^[a-z0-9-]+$/.test(dest.story)){
     await cloud('bookmark','POST',{id:dest.story})
     location.replace('/roots/'+dest.story+'/')
    }else if(dest.artist)location.replace('/studio')
   }
  }
  const profile=await result(db.from('profiles').select().eq('id',user.id).maybeSingle())
  const me=profile||{id:user.id,name:String(user.user_metadata?.name||'Member').slice(0,80),artist:false,city:'',bio:''}
  const access=await result(db.from('lp_access').select('orders,paused').eq('member',user.id).maybeSingle())
  return {me:{...me,paused:!!access?.paused,orderStaff:!!access?.orders,admin:user.app_metadata?.lp_role==='admin'},shows:profile?await result(shows().select('id,title,status,updated').eq('owner',user.id).order('updated',{ascending:false})):[]}
 }
 if(!user)throw Error('Please sign in again.')
 if(path==='profile')return result(db.from('profiles').upsert({id:user.id,name:d.name,bio:d.bio,city:d.city,artist:d.artist}))
 if(path==='bookmark'){
  const b=db.from('bookmarks')
  return result(method==='DELETE'?b.delete().eq('owner',user.id).eq('story',d.id):b.upsert({owner:user.id,story:d.id}))
 }
 if(path==='shows'){
  if(method==='DELETE'){
   const {works}=await result(shows().delete().eq('owner',user.id).eq('id',d.id).eq('updated',d.updated).select('works').single())
   if(works.length)await bucket.remove(works.map(w=>w.path))
   return {ok:true}
  }
  return save(user,d)
 }
 throw Error('Unsupported action')
}
export async function review(path,method='GET',data){
 if(path.startsWith('shows/'))return cloud('show/'+path.slice(6))
 if(method==='GET')return (await result(shows().select(summary).in('status',['submitted','published']).order('updated',{ascending:false}))).map(flat)
 if(method==='PATCH'&&data.status==='draft'){
  return result(db.rpc('lp_return_show_to_draft',{target:data.id,revision:data.updated}))
 }
 const action=method==='DELETE'?shows().delete({count:'exact'}):shows().update({status:data.status},{count:'exact'})
 const {error,count}=await action.eq('id',data.id).eq('updated',data.updated)
 if(error||count!==1)throw Error(error?.message||'Refresh before reviewing this revision.')
}

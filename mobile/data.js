import {exhibition,vases} from './series'
import 'react-native-url-polyfill/auto'
import * as Secure from 'expo-secure-store'
import {createClient} from '@supabase/supabase-js'
import {AppState} from 'react-native'
import library from './library.json'

export const site='https://luvpotion.art'
export const url=path=>path?.startsWith('https://')?path:site+path
export const db=createClient('https://pbpmaairxptihmvmolld.supabase.co','sb_publishable_VvMWvPoNRs-3aHeQ9SE61g_SAG5AmBg',{auth:{
 storageKey:'lp-native-v1',detectSessionInUrl:false,persistSession:true,autoRefreshToken:true,
 storage:{getItem:Secure.getItemAsync,setItem:Secure.setItemAsync,removeItem:Secure.deleteItemAsync}
}})
AppState.addEventListener('change',s=>s==='active'?db.auth.startAutoRefresh():db.auth.stopAutoRefresh())
export async function get(query){
 const {data,error}=await query
 if(error)throw error
 return data
}
export const published=category=>get(db.rpc('lp_public',{category}))
export function offlineStories(){
 return library.filter(s=>s.title&&s.body?.length).map(s=>({...s,image:null}))
}
export function stories(rows){
 const originals=new Map(library.map(s=>[s.id,s]))
 const result=rows.filter(r=>r.content).map(({slug,content})=>{
  const base=originals.get(slug)
  return {...base,...content,id:slug,body:content.text?.split(/\n\n+/)||base?.body||[],image:content.cover|| (base?'/roots/share/'+slug+'-link.jpg':null)}
 })
 return result.filter(s=>s.title).sort((a,b)=>Number(b.id==='ankara')-Number(a.id==='ankara'))
}
export async function catalogue(){
 const [shows,custom,shop,auctions]=await Promise.all([
 get(db.from('shows').select('id,owner,title,story,works,profiles(id,name,city,bio)').eq('status','published').order('updated',{ascending:false})),
 published('exhibitions'),published('shop'),published('auctions')])
 const list=await Promise.all(shows.map(async s=>{
 const photos=await Promise.all(s.works.map(async w=>({...w,src:(await db.storage.from('artwork').createSignedUrl(w.path,1800)).data?.signedUrl})))
 return {owner:s.owner,profile:s.profiles,title:s.title,text:s.story,artist:s.profiles?.name,path:'/exhibitions/view/'+s.id,photos,cover:photos[0]?.src}
 }))
 function merge(rows,section,base){
 const map=new Map(base.map(s=>[s.slug,s]))
 for(const r of rows)if(r.content)map.set(r.slug,{...map.get(r.slug),...r.content,slug:r.slug});else map.delete(r.slug)
 return [...map.values()].map(s=>({...s,path:'/'+section+'/'+s.slug}))
 }
 return {shows:[...list,...merge(custom,'exhibitions',[exhibition,{slug:'metavase',owner:'the-maker',title:'IKA · METAVASE',artist:'Anietie James Ekiko',text:'A towel, cement and a painted schoolyard. Follow the folds from fabric to finished form.',cover:'/pocket-ika.webp'}])],
 shop:merge(shop,'drops',[vases,{slug:'metavase-flower-vase',category:'Sculpture',collection:'metavase',title:'IKA — Vase 1',artist:'Anietie James Ekiko',cover:'/pocket-ika.webp',text:'A painted schoolyard wraps around the folds of reclaimed cloth set in cement.'}]),
 auctions:auctions.filter(r=>r.content).map(r=>({...r.content,slug:r.slug,path:'/auctions'}))}
}

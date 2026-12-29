import {sharedRequired} from './sharedApi.js'
const pending=new Map()
export async function published(kind){
 if(sharedRequired)return []
 if(!pending.has(kind)){
  const req=fetch('https://pbpmaairxptihmvmolld.supabase.co/rest/v1/rpc/lp_public',{method:'POST',headers:{apikey:'sb_publishable_VvMWvPoNRs-3aHeQ9SE61g_SAG5AmBg','Content-Type':'application/json'},body:JSON.stringify({category:kind}),signal:AbortSignal.timeout(7500)})
  .then(r=>{if(!r.ok)throw Error('Publication feed unavailable');return r.json()})
  .finally(()=>pending.delete(kind))
  pending.set(kind,req)
 }
 return pending.get(kind)
}
export function mergeStories(base,rows){
 const index=new Map(rows.map(r=>[r.slug,r]))
 const existing=base.flatMap(s=>{
  const r=index.get(s.id)
  if(!r)return [s]
  if(!r.content)return []
  const {text,...rest}=r.content
  return [{...s,...rest,...(text?{text,body:text.split(/\n\n+/)}:{})}]
 })
 return [...rows.filter(r=>!r.original&&r.content).map(({slug,content:c})=>({...c,id:slug,custom:true,body:(c.text||'').split(/\n\n+/)})),...existing]
}
export function mergeProducts(base,rows){
 const out=new Map(base.map(p=>[p.slug,p]))
 for(const {slug,content:c} of rows){
  if(!c){out.delete(slug);continue}
  if(!c.title)continue
  const old=out.get(slug)
  out.set(slug,{...old,id:old?.id||'shop-'+slug,slug,name:c.title,artistName:c.artist||'',type:'simple',sizes:[],sample:false,
   collection:c.collection||old?.collection||'',categories:[{name:c.category||'Objects'}],pending:!Number(c.price),stock:Number(c.stock)||0,
   prices:{price:Number(c.price)?String(Math.round(Number(c.price)*100)):null,currency_code:'NGN',currency_minor_unit:2},
   images:c.cover?[{src:c.cover,alt:c.caption||c.title},...(old?.images||[]).filter(x=>x.src!==c.cover)]:old?.images||[],
   short_description:c.text,description:c.text,material:c.material,dimensions:c.dimensions})
 }
 return [...out.values()]
}

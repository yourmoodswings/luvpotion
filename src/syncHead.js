import {metadata} from './seo.mjs'
import entries from 'virtual:pocket-index'
export function syncHead(pathname){
 const path=pathname.replace(/\/?$/,'/')
 const add=(tag,attrs,text)=>{
  const el=document.createElement(tag)
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v)
  el.dataset.page=''
  if(text)el.textContent=text
  document.head.append(el)
 }
 document.head.querySelectorAll('[data-page],meta[name="description"]').forEach(n=>n.remove())
 if(!entries[path]){
  document.title='LUVPOTION'
  if(!/^\/(artists|exhibitions|drops)\//.test(path))add('meta',{name:'robots',content:'noindex,follow'})
  return
 }
 const {title,url,og,tags,schema}=metadata(new URL(import.meta.env.VITE_SITE_URL||'https://luvpotion.art').origin,path,entries[path])
 document.title=title
 add('link',{rel:'canonical',href:url})
 Object.entries(og).forEach(([property,content])=>add('meta',{property,content}))
 Object.entries(tags).forEach(([name,content])=>add('meta',{name,content}))
 add('script',{type:'application/ld+json'},schema)
}

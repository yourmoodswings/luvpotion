import {createContext} from 'react'
export const SiteSettings=createContext({})
import {useState,useEffect} from 'react'
import {published} from '../lib/publishing'
import {Link} from 'react-router-dom'
export function usePublished(kind){
 const [rows,set]=useState(null)
 useEffect(()=>{let active=true;published(kind).then(d=>{if(active)set(d)}).catch(()=>{if(active)set([])});return()=>{active=false}},[kind])
 return rows
}
export function Copy({text=''}) {
 return text.split(/\n+/).filter(Boolean).map((line,i)=>{
  const Tag=line.startsWith('## ')?'h2':line.startsWith('> ')?'blockquote':line.startsWith('- ')?'li':'p'
  const parts=line.replace(/^(## |> |- )/,'').split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g)
  const el=<Tag key={i}>{parts.map((str,j)=>{
   const link=str.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/)
   return link?<a key={j} href={link[2]} rel="noopener noreferrer" target="_blank">{link[1]}</a>:str.startsWith('**')&&str.endsWith('**')&&str.length>4?<strong key={j}>{str.slice(2,-2)}</strong>:str.startsWith('*')&&str.endsWith('*')&&str.length>2?<em key={j}>{str.slice(1,-1)}</em>:str
  })}</Tag>
  return Tag==='li'?<ul key={i}>{el}</ul>:el
 })
}
export function Lots(){
 const rows=usePublished('auctions')
 return rows?.map(({slug,content:c})=>c&&<article key={slug} className="lp-lot">
 {c.cover&&<img style={{width:'100%',maxHeight:440,objectFit:'contain'}} src={c.cover} alt={c.caption||c.title}/>}
 <small>{c.stage||'Preview'} · {c.artist}</small><h2>{c.title}</h2><p>{c.text}</p><strong>Opening price · ₦{Number(c.price).toLocaleString()}</strong>
 <p>{c.start&&new Date(c.start).toLocaleString()} — {c.end&&new Date(c.end).toLocaleString()}</p>
 {c.url&&<a href={c.url} rel="noopener noreferrer">Sale details ↗</a>}</article>)
}
export function ShowPage({slug}){
 const rows=usePublished('exhibitions'),c=rows?.find(x=>x.slug===slug)?.content
 return <section className="members">{!rows?'Opening exhibition…':!c?<Link to="/exhibitions">Back to exhibitions</Link>:<><small>{c.artist} / {c.medium}</small><h1>{c.title}</h1>
 {c.cover&&<img src={c.cover} alt={c.caption||c.title}/>}<Copy text={c.text}/><Link to={'/drops?exhibition='+slug}>Explore the collection →</Link></>}</section>
}

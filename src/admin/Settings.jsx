import {useState,useEffect} from 'react'
import {db,result} from '../lib/cloud'
const fields={announcement:'Site announcement',homepageTitle:'Home · first headline',homepageText:'Home · introduction',shopIntro:'Shop introduction',footerLine:'Footer · first line',footerEmphasis:'Footer · second line',contactEmail:'Public contact email'}
export default function Settings({dirty}){
 const [record,set]=useState(),[values,change]=useState({}),[error,fail]=useState(''),[message,say]=useState(''),[busy,lock]=useState(false)
 useEffect(()=>{result(db.from('lp_content').select().eq('kind','settings').eq('slug','site').maybeSingle()).then(r=>{set(r);change(r?.live||{})}).catch(e=>fail(e.message))},[])
 async function save(e){
  e.preventDefault()
  if(!confirm('Apply these settings to the live website?'))return
  lock(true);fail('')
  try{
   const row={live:values,updated:new Date().toISOString()},table=db.from('lp_content')
   set(await result((record?table.update(row).eq('kind','settings').eq('slug','site').eq('updated',record.updated):table.insert({...row,kind:'settings',slug:'site'})).select().single()))
   dirty.current=false;say('Settings published.')
  }catch(e){fail(e.message)}finally{lock(false)}
 }
 return <section className="hub-panel"><h2>Website settings</h2><p>Leave a field empty to use its original wording.</p>
 {error&&<p role="alert">{error}</p>}
 <form onSubmit={save}><fieldset disabled={busy||record===undefined}>
 {Object.entries(fields).map(([key,title])=><label key={key}>{title}<input type={key==='contactEmail'?'email':'text'} maxLength={key==='shopIntro'?400:160} value={values[key]||''} onChange={e=>{dirty.current=true;say('');change({...values,[key]:e.target.value})}}/></label>)}
 <button>Publish settings</button>{message&&<p role="status">{message}</p>}</fieldset></form></section>
}

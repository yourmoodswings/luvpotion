import {useEffect,useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {useCart} from '../contexts/CartContext'
import {db,result} from '../lib/cloud'
import {money,clearRequestedItems} from '../lib/storeApi'
import {basketFor} from '../lib/requests.mjs'
import {PageIntro,StatePanel} from '../components/PageParts'
export default function RequestCheckout(){
 const {cart,error,loading,refresh}=useCart(),navigate=useNavigate()
 const [account,set]=useState(),[busy,lock]=useState(false),[notice,fail]=useState('')
 useEffect(()=>{refresh();result(db.auth.getUser()).then(({user})=>set(user)).catch(()=>set(null))},[refresh])
 async function submit(e){
  e.preventDefault()
  if(busy)return
  lock(true);fail('')
  try{
   const fields=new FormData(e.currentTarget),basket=basketFor(cart.items)
   const {user}=await result(db.auth.getUser())
   if(!user||user.id!==account.id)throw Error('Your sign-in changed. Reload checkout.')
   const key='lp-bag-request-'+user.id,signature=JSON.stringify(basket)
   const last=JSON.parse(sessionStorage.getItem(key)||'null')
   const request_id=last?.signature===signature?last.id:crypto.randomUUID()
   sessionStorage.setItem(key,JSON.stringify({id:request_id,signature}))
   const id=await result(db.rpc('lp_request',{request_id,basket,customer_name:fields.get('name'),customer_email:fields.get('email')}))
   try{clearRequestedItems(cart.items);sessionStorage.removeItem(key)}catch{ /* The studio already has the request. */ }
   refresh();navigate('/account/requests?request='+id,{replace:true})
  }catch(err){fail(err.message);lock(false)}
 }
 return <><PageIntro eyebrow="SHOP / ORDER REQUEST" title={<>Check availability.</>}>The studio will review your selection. No payment or stock reservation takes place.</PageIntro>
 <section className="lp-bag">
 {loading||account===undefined?<StatePanel title="Opening checkout…"/>:error?<StatePanel title="Check your bag" retry={refresh}>{error}</StatePanel>:!cart?.items.length?<StatePanel title="Your bag is empty."><Link to="/drops">Explore the shop →</Link></StatePanel>:!account?<StatePanel title="Sign in to send your request"><Link to="/account?next=checkout">Sign in or join →</Link></StatePanel>:
 <form onSubmit={submit} className="lp-bag-grid"><div className="lp-checkout-form"><h2>Your details</h2>
 <label>Name<input name="name" autoComplete="name" required maxLength={100} defaultValue={account.user_metadata?.name||''}/></label>
 <label>Contact email<input type="email" name="email" autoComplete="email" required maxLength={254} defaultValue={account.email?.endsWith('.invalid')?'':account.email}/></label>
 <p>Your name, email and selection will be shared with the LUVPOTION order team so they can respond to your request.</p>
 {notice&&<p role="alert">{notice}</p>}</div>
 <aside className="lp-order-summary"><h2>Your selection</h2>{cart.items.map(i=><div key={i.key}><span>{i.name} × {i.quantity}</span><span>{money(i.totals.line_total)}</span></div>)}
 <div><b>Item total</b><b>{money(cart.totals.total_items)}</b></div>
 <p>Delivery costs are excluded. Track the response under My requests.</p>
 <button className="lp-button" disabled={busy}>{busy?'Sending…':'Send request'}</button><Link className="lp-link" to="/cart">Edit bag</Link></aside></form>}</section></>
}

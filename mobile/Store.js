import React,{useState,useEffect,useRef} from 'react'
import {View,Text,Pressable,TextInput,ScrollView,Alert,useWindowDimensions} from 'react-native'
import {randomUUID} from 'expo-crypto'
import * as Secure from 'expo-secure-store'
import {s,Button,Label,ink,pink} from './ui'
import {ObjectPhoto} from './ObjectPhoto'
import {studies} from './editions'
import {Field,useTask} from './Studio'
import {db,get} from './data'

const money=n=>'₦'+n.toLocaleString('en-NG')
const showName=(catalog,id)=>catalog?.shows.find(x=>x.slug===id||x.path==='/exhibitions/view/'+id)?.title||({'heads-of-state':'Heads of State',metavase:'IKA'}[id]||id||'Studio')
const status=x=>Number(x.price)>0?Number(x.stock)>0?'Available':'Sold out':'Preview'
export const inventory=catalog=>{
 const products=new Map(studies.map(a=>[a.slug,a]))
 for(const x of catalog?.shop||[]){
  const original=products.get(x.slug)
  if(!original&&!x.cover&&x.slug==='heads-of-state-painted-vases')continue
  products.set(x.slug,{...original,...x,study:x.cover?undefined:original?.study,category:x.category||original?.category||'Objects'})
 }
 return [...products.values()].sort((a,b)=>Number(status(b)==='Available')-Number(status(a)==='Available'))
}
export function useBasket(scope){
 const [data,set]=useState(null),queue=useRef(Promise.resolve())
 const key='lp-basket-'+scope
 useEffect(()=>{let active=true
 queue.current=queue.current.then(async()=>{
 const value=await Secure.getItemAsync(key)
 let items=value?JSON.parse(value):[]
 if(scope!=='guest'&&active){
 const guest=await Secure.getItemAsync('lp-basket-guest')
 if(guest&&active){
 const extra=JSON.parse(guest).filter(a=>!items.some(x=>x.slug===a.slug))
 if(items.length+extra.length<=35){
 items=items.concat(extra)
 await Secure.setItemAsync(key,JSON.stringify(items))
 await Secure.deleteItemAsync('lp-basket-guest')
 }
 }
 }
 if(active)set({key,items})
 }).catch(()=>{if(active)set({key,items:[]})})
 return()=>{active=false}},[key])
 const items=data?.key===key?data.items:[]
 function save(next){
 set({key,items:next})
 queue.current=queue.current.then(()=>Secure.setItemAsync(key,JSON.stringify(next))).catch(()=>Alert.alert('Bag saved for this session only.'))
 }
 function add(x){
 if(items.length>=35)return Alert.alert('Your bag holds up to 35 items.')
 if(!items.some(a=>a.slug===x.slug))save([...items,{slug:x.slug,qty:1}])
 }
 return {ready:data?.key===key,items,add,save}
}
function Filters({options,value,change,label}){
 return <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7,alignItems:'center'}}>{options.map(x=><Button key={x} active={value===x} onPress={()=>change(x)}>{label(x)}</Button>)}</ScrollView>
}
export function Shop({catalog,push,bag,item}){
 const [q,search]=useState(''),[category,choose]=useState('All'),[show,select]=useState(item||'All'),[sort,order]=useState('Featured')
 const items=inventory(catalog),width=useWindowDimensions().width
 const list=items.filter(a=>(show==='All'||a.collection===show)&&(category==='All'||a.category===category)&&[a.title,a.artist,a.category,showName(catalog,a.collection)].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 if(sort==='Price ↑')list.sort((a,b)=>(+a.price||Infinity)-(+b.price||Infinity))
 if(sort==='Available')list.splice(0,list.length,...list.filter(a=>status(a)==='Available'))
 return <><View style={[s.row,{justifyContent:'space-between'}]}><Button onPress={()=>push('requests')}>My requests</Button><Button active onPress={()=>push('bag')}>Bag · {bag.items.length}</Button></View>
 <TextInput style={s.input} value={q} onChangeText={search} placeholder="Search pieces, artists or exhibitions" placeholderTextColor="#73685f" clearButtonMode="while-editing"/>
 <Filters options={['All',...new Set(items.map(x=>x.collection).filter(Boolean))]} value={show} change={x=>{select(x);choose('All')}} label={x=>x==='All'?'All exhibitions':showName(catalog,x)}/>
 <Filters options={['All',...new Set(items.filter(a=>show==='All'||a.collection===show).map(x=>x.category))]} value={category} change={choose} label={x=>x==='All'?'All categories':x}/>
 <View style={[s.row,{justifyContent:'space-between'}]}><Label>{list.length} {list.length===1?'piece':'pieces'}</Label>
 <Button onPress={()=>Alert.alert('Show pieces','Choose an order or see pieces open for requests.',['Featured','Price ↑','Available'].map(x=>({text:x,onPress:()=>order(x)})),{cancelable:true})}>{sort} ▾</Button></View>
 {!list.length&&<><Text style={s.body}>{sort==='Available'?'No pieces here are open for requests yet.':'No matching pieces.'}</Text><Button onPress={()=>{search('');choose('All');select('All');order('Featured')}}>Show all pieces</Button></>}
 <View style={[s.row,{alignItems:'flex-start',justifyContent:'space-between',rowGap:24}]}>
 {list.map(a=><Pressable key={a.slug} accessibilityRole="button" style={{width:width<350?'100%':'47.5%',gap:5}} onPress={()=>push('piece',a)}>
 <ObjectPhoto item={a} height={Math.min(218,width*.40)}/>
 <Text style={[s.tag,{color:'#725446'}]} numberOfLines={1}>{a.category}</Text>
 <Text numberOfLines={2} style={{fontWeight:'700',fontSize:16,lineHeight:21,minHeight:42,color:ink}}>{a.title}</Text>
 <Text style={{fontSize:14,color:ink}}>{status(a)==='Available'?money(+a.price):'Preorder →'}</Text>
 </Pressable>)}</View></>
}
export function Bag({Login,bag,push,catalog,user,replace,back}){
 const [name,set]=useState(''),[email,write]=useState(user?.email?.endsWith('.invalid')?'':user?.email||''),{busy,run}=useTask()
 const [id,newId]=useState(()=>randomUUID())
 useEffect(()=>{newId(randomUUID())},[user?.id])
 const products=inventory(catalog),lines=bag.items.map(line=>({...line,x:products.find(x=>x.slug===line.slug)}))
 const buy=lines.filter(a=>a.x&&status(a.x)==='Available')
 const basket=buy.map(a=>({slug:a.slug,quantity:a.qty,unit:Math.round(a.x.price*100)}))
 function update(slug,qty){newId(randomUUID());bag.save(lines.map(a=>({slug:a.slug,qty:a.slug===slug?qty:a.qty})).filter(a=>a.qty))}
 async function send(){
 await get(db.rpc('lp_request',{request_id:id,customer_name:name.trim(),customer_email:email.trim(),basket}))
 bag.save(bag.items.filter(a=>!buy.some(b=>b.slug===a.slug)));replace('requests')
 }
 if(!bag.ready)return <Text style={s.copy}>Opening bag…</Text>
 return <><Text style={s.h}>Your bag</Text>
 {!lines.length&&<><Text style={s.body}>Add pieces here to preorder them together.</Text><Button onPress={back}>Keep browsing</Button></>}
 {lines.map(({x,slug,qty})=><View style={[s.line,{gap:8}]} key={slug}>
 <View style={[s.row,{flexWrap:'nowrap'}]}>{x&&<View style={{width:88}}><ObjectPhoto item={x} height={95}/></View>}<View style={{flex:1,gap:6}}><Text style={s.sub}>{x?.title||slug}</Text><Text>{x?status(x)==='Available'?money(qty*x.price):status(x):catalog?'Unavailable':'Loading…'}</Text></View></View>
 <View style={s.row}>{x&&<><Button disabled={busy||qty<=1} onPress={()=>update(slug,qty-1)}>−</Button><Text>{qty}</Text><Button disabled={busy||qty>=9999} onPress={()=>update(slug,qty+1)}>＋</Button></>}
 <Button disabled={busy} onPress={()=>update(slug,0)}>Remove</Button></View></View>)}
 {!!lines.length&&<><Text style={s.copy}>Preorder all pieces together, including previews. You can choose sizes and finishes on the next screen.</Text>
 <Button active disabled={busy||lines.some(l=>!l.x)} onPress={()=>push('preorder',lines.map(({slug,qty})=>({slug,qty})))}>Preorder all · {lines.reduce((n,l)=>n+l.qty,0)}</Button></>}
 {!!buy.length&&<><Label>Availability request · in-stock only</Label><Text style={s.h}>{money(basket.reduce((sum,x)=>sum+x.quantity*x.unit,0)/100)}</Text>
 {!user?<Login/>:<>
 <Field label="Name" value={name} onChangeText={set} maxLength={100}/><Field label="Contact email" value={email} onChangeText={write} autoCapitalize="none" keyboardType="email-address" maxLength={254}/>
 <Text style={s.copy}>The studio will confirm availability. No payment or reservation is made.</Text>
 <Button active disabled={busy||!name.trim()||!/^\S+@\S+\.\S+$/.test(email.trim())||buy.some(a=>a.qty>a.x.stock)} onPress={()=>run(send)}>{busy?'Sending…':'Send availability request'}</Button></>}</>}</>
}
export function Classification({item,user,catalog,back,refresh}){
 const [category,set]=useState(item.category||'Objects'),[show,select]=useState(item.collection||''),{busy,run}=useTask()
 const [row,load]=useState(undefined)
 useEffect(()=>{let live=true
 if(user?.app_metadata?.lp_role==='admin')run(async()=>{
 const data=await get(db.from('lp_content').select('updated,live,draft').eq('kind','shop').eq('slug',item.slug).maybeSingle())
 if(live)load(data)
 })
 return()=>{live=false}},[user?.id])
 if(user?.app_metadata?.lp_role!=='admin')return <Label>Administrator access required</Label>
 async function save(){
 const table=db.from('lp_content')
 const changes={category:category.trim(),collection:show}
 if(row){
 if(!row.live)throw Error('This piece has been unpublished. Review it in Inventory first.')
 await get(table.update({updated:new Date().toISOString(),live:{...row.live,...changes}}).eq('slug',item.slug).eq('kind','shop').eq('updated',row.updated).select('slug').single())
 }else{
 if(!item.study)throw Error('This item is no longer in inventory.')
 const {title,text,artist}=item
 await get(table.insert({slug:item.slug,kind:'shop',live:{title,text,artist,price:0,stock:0,...changes}}).select('slug').single())
 }
 refresh();back()
 }
 return <><Label>Inventory · {item.title}</Label><Field label="Product category" maxLength={50} value={category} onChangeText={set}/>
 <View style={s.row}>{['Apparel','Jewellery','Home','Sculpture','Prints'].map(x=><Button key={x} active={category===x} onPress={()=>set(x)}>{x}</Button>)}</View>
 <Label>Exhibition</Label><Button active={!show} onPress={()=>select('')}>Independent piece</Button>
 {catalog?.shows.map(a=>{const key=a.slug||a.path.split('/').pop();return <Button key={key} active={show===key} onPress={()=>select(key)}>{a.title}</Button>})}
 {row?.draft&&<Text style={s.copy}>This product has a separate draft. Publishing that draft later can replace these settings.</Text>}
 <Button active disabled={busy||!category.trim()||row===undefined} onPress={()=>Alert.alert('Update the live shop?',item.title,[{text:'Cancel'},{text:'Apply',onPress:()=>run(save)}])}>Apply to live shop</Button></>
}

export function Highlights({show,catalog,push}){
 const key=show.slug||show.path?.split('/').pop()
 if(!key)return null
 const items=inventory(catalog).filter(p=>p.collection===key&&(p.cover||p.study))
 if(!items.length)return null
 const featured=[...new Set(items.map(p=>p.category))].map(c=>items.find(p=>p.category===c))
 const picks=[...new Set([...featured,...items])].slice(0,3)
 return <View style={[s.line,{gap:14}]}>
 <Text style={s.sub}>Shop the exhibition</Text>
 <View style={{flexDirection:'row',gap:10}}>
 {picks.map(p=><Pressable accessibilityRole="button" key={p.slug} onPress={()=>push('piece',p)} style={{flex:1,gap:6}}>
 <ObjectPhoto item={p} height={picks.length===1?184:108}/>
 <Text style={{fontWeight:'600',fontSize:14,lineHeight:19,color:ink,flexGrow:1}}>{p.title}</Text>
 <Text style={{fontSize:13,color:'#72414f'}}>Preorder →</Text></Pressable>)}
 </View>
 {items.length>picks.length&&<Button onPress={()=>push('collection',key)}>Shop all {items.length} pieces →</Button>}
 </View>
}

export function Preorder({item,bag,user,catalog,back,replace}){
 const [id]=useState(()=>randomUUID())
 const [name,setName]=useState(user.user_metadata?.full_name||'')
 const [email,setEmail]=useState(user.email?.endsWith('.invalid')?'':user.email||'')
 const [lines,setLines]=useState(()=>item.map(x=>({...x,preference:''})))
 const {busy,run}=useTask()
 const products=inventory(catalog)
 function change(slug,patch){setLines(old=>old.map(l=>l.slug===slug?{...l,...patch}:l))}
 const valid=name.trim()&&/^\S+@\S+\.\S+$/.test(email.trim())&&lines.length&&lines.every(l=>products.some(a=>a.slug===l.slug))
 async function send(){
 const basket=lines.map(l=>({slug:l.slug,quantity:l.qty,preference:l.preference.trim()}))
 await get(db.rpc('lp_preorder',{request_id:id,customer_name:name.trim(),customer_email:email.trim(),basket}))
 bag.save(bag.items.filter(a=>!lines.some(l=>l.slug===a.slug)))
 replace('requests')
 Alert.alert('Preorder received','Track the studio’s response in My requests. No payment was taken.')
 }
 return <><Text style={s.h}>Preorder</Text>
 <Text style={s.copy}>The studio will confirm the price, options and delivery date by email. No payment is due and stock isn’t reserved.</Text>
 {lines.map(l=>{
 const a=products.find(p=>p.slug===l.slug)
 if(!a)return <Text key={l.slug}>{catalog?'A piece is no longer listed. Go back and update your bag.':'Loading piece…'}</Text>
 return <View key={l.slug} style={[s.line,{gap:12}]}>
 <View style={[s.row,{flexWrap:'nowrap'}]}><View style={{width:88}}><ObjectPhoto item={a} height={94}/></View><View style={{flex:1,gap:6}}><Text style={s.sub}>{a.title}</Text><Text>{Number(a.price)>0?money(+a.price)+' each · subject to confirmation':'Price on request'}</Text></View></View>
 <View style={s.row}><Text style={[s.copy,{flex:1}]}>Quantity</Text><Button disabled={busy||l.qty<=1} onPress={()=>change(l.slug,{qty:l.qty-1})}>−</Button><Text style={s.body}>{l.qty}</Text><Button disabled={busy||l.qty>=9999} onPress={()=>change(l.slug,{qty:l.qty+1})}>＋</Button></View>
 <Field label={/apparel|clothing/i.test(a.category)?'Sizes and colours (optional)':'Finish, colour or other preferences (optional)'} placeholder={/apparel|clothing/i.test(a.category)?'e.g. 1 medium, 1 large':'Your preference'} value={l.preference} onChangeText={preference=>change(l.slug,{preference})} editable={!busy} maxLength={120}/>
 </View>})}
 <Field label="Full name" value={name} onChangeText={setName} editable={!busy} maxLength={100}/>
 <Field label="Contact email" value={email} onChangeText={setEmail} editable={!busy} autoCapitalize="none" keyboardType="email-address" maxLength={254}/>
 <Button active disabled={!valid||busy||!bag.ready} onPress={()=>run(send)}>{busy?'Submitting…':'Submit preorder'}</Button><Button disabled={busy} onPress={back}>Back</Button></>
}

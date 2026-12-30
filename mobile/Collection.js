import {ObjectPhoto} from './ObjectPhoto'
import {inventory,Highlights} from './Store'
import {Cover} from './Power'
export {Auctions} from './AuctionRoom'
import React,{useEffect,useState} from 'react'
import {View,Text,Image,ScrollView,Pressable} from 'react-native'
import Svg,{Defs,ClipPath,Path,Image as Illustration} from 'react-native-svg'
import {randomUUID} from 'expo-crypto'
import masks from './masks.json'
import {Button,Label,Photo,s} from './ui'
import {db,get,url} from './data'
import {confirm,Field,useTask} from './Studio'

const money=k=>'₦'+(k/100).toLocaleString('en-NG')
export const maker={id:'the-maker',name:'Anietie James Ekiko',city:'',bio:'Filmmaker and visual artist working across film, painting and sculpture. In HEADS OF STATE, he uses portraiture and satire to explore political power. In IKA, a classroom wraps around a vase made from reclaimed fabric and cement.'}
export function Artists({catalog,push,version}){
 const [list,set]=useState([]),[q,search]=useState('')
 const {run,busy,error}=useTask()
 function load(){run(async()=>set(await get(db.from('profiles').select('id,name,city,bio').eq('artist',true).order('name'))))}
 useEffect(load,[version])
 const visible=[maker,...list].filter(a=>[a.name,a.city,a.bio].join(' ').toLowerCase().includes(q.toLowerCase().trim()))
 return <><View style={[s.row,{justifyContent:"space-between"}]}><Label>Artist directory</Label><Button onPress={()=>push("studio")}>Artist studio</Button></View><Field label="Search by name, place or practice" value={q} onChangeText={search}/>
 {error&&<Button onPress={load}>Retry</Button>}
 {!busy&&!visible.length&&<Text>No matching artists.</Text>}
 {visible.map(a=><Pressable key={a.id} style={[s.line,{gap:10}]} onPress={()=>push('artist',a)}>
 <Photo src={a.id===maker.id?'/assets/ika/aje.webp':catalog?.shows.find(x=>x.owner===a.id)?.cover}/>
 <Text style={s.sub}>{a.name} →</Text>{!!a.city&&<Label>{a.city}</Label>}<Text numberOfLines={3} style={s.copy}>{a.bio}</Text></Pressable>)}</>
}
export function Artist({item:a,catalog,push}){
 return <><Label>Artist · {a.city||'LUVPOTION'}</Label><Text style={s.h}>{a.name}</Text>
 {a.id===maker.id&&<Photo src="/assets/ika/aje.webp" object/>}
 <Text style={s.body}>{a.bio}</Text>
 {catalog?.shows.filter(x=>x.owner===a.id).map(x=><Button active key={x.path} onPress={()=>push('show',x)}>Visit {x.title}</Button>)}
 {a.id===maker.id&&catalog?.shop.filter(x=>x.slug==='metavase-flower-vase').map(x=><Button key={x.slug} onPress={()=>push('piece',x)}>View {x.title}</Button>)}</>
}
function Ika(){
 const [i,set]=useState(0)
 return <View style={{gap:10}}>
 {i===0?<Image style={{height:340,width:'100%'}} resizeMode="contain" source={{uri:url('/assets/ika/front-cutout-v1.png')}}/>:
 <Svg key={i} width="100%" height={340} viewBox="0 0 450 600">
 <Defs><ClipPath id="shape"><Path d={masks[i-1]} clipRule="evenodd" fillRule="evenodd"/></ClipPath></Defs>
 <Illustration href={{uri:url('/assets/ika/'+['','side','rear','paint-detail'][i]+'.webp')}} width={450} height={600} clipPath="url(#shape)"/>
 </Svg>}
 <View style={[s.row,{justifyContent:"center"}]}>{['Front','Side','Back','Detail'].map((v,j)=><Button key={v} active={i===j} onPress={()=>set(j)}>{v}</Button>)}</View>
 <Text style={s.copy}>{['A towel holds the folds. Cement fixes them in place.','Follow the school buildings around the edge.','The procession continues across the back.','Look for Ali and Simbi in the painted scene.'][i]}</Text></View>
}
export function Show({item:a,catalog,push}){
 const [index,choose]=useState(0),work=a.photos?.[index]
 const artist=a.owner===maker.id?maker:a.profile
 return <><Label>Exhibition</Label><Text style={s.h}>{a.title}</Text>
 {artist&&<Button onPress={()=>push('artist',artist)}>{artist.name} →</Button>}
 <Text style={s.body}>{a.text}</Text>
 {a.slug==='metavase'?<Ika/>:work?<><Label>{index+1} of {a.photos.length}</Label>
 <Photo src={work.src} object/><Text style={s.sub}>{work.title}</Text><Text>{work.medium}</Text>
 <View style={s.row}><Button disabled={!index} onPress={()=>choose(index-1)}>← Previous</Button><Button disabled={index===a.photos.length-1} onPress={()=>choose(index+1)}>Next →</Button></View>
 </>:<Photo src={a.cover} object/>}
 <Highlights show={a} {...{catalog,push}}/></>
}
export function Piece({item,push,user,catalog,openArtwork,bag}){
 const a=inventory(catalog).find(x=>x.slug===item.slug)||item
 const ika=a.slug==='metavase-flower-vase',saved=bag.items.some(x=>x.slug===a.slug)
 const show=catalog?.shows.find(x=>x.slug===a.collection||x.path==='/exhibitions/view/'+a.collection)
 const available=Number(a.price)>0&&Number(a.stock)>0
 return <><View style={[s.row,{justifyContent:'space-between'}]}><Label>{a.category||'Objects'}</Label><Button onPress={()=>push('bag')}>Bag · {bag.items.length}</Button></View>
 {ika?<Ika/>:<ObjectPhoto item={a} height={310}/>}
 <Text style={s.h}>{a.title}</Text><Label>{a.artist||'LUVPOTION'}</Label>
 <Text style={s.sub}>{available?money(Math.round(a.price*100)):Number(a.price)>0?'Next production run':'Price on request'}</Text>
 <Button active onPress={()=>push('preorder',[{slug:a.slug,qty:bag.items.find(x=>x.slug===a.slug)?.qty||1}])}>Preorder now</Button>
 <Button disabled={!bag.ready} onPress={()=>saved?push('bag'):bag.add(a)}>{saved?'View in bag →':'Add to bag'}</Button>
 <Text style={s.body}>{a.text}</Text>
 {!!a.material&&<Text style={s.copy}>{a.material}</Text>}{!!a.dimensions&&<Text style={s.copy}>{a.dimensions}</Text>}
 {show&&<Button onPress={()=>push('show',show)}>Visit {show.title} →</Button>}
 {a.study&&a.collection==='heads-of-state'&&show&&<Button onPress={()=>openArtwork(a)}>See the artwork</Button>}
 {ika&&<Button onPress={()=>push('artist',maker)}>Meet the artist →</Button>}
 {user?.app_metadata?.lp_role==='admin'&&<Button onPress={()=>push('classify',a)}>Edit category and exhibition</Button>}
 </>
}
export function Request({item:a,push,user,replace}){
 const [name,set]=useState(''),[email,write]=useState(user.email?.endsWith('.invalid')?'':user.email||''),[qty,count]=useState(1)
 const [id]=useState(()=>randomUUID()),{run,busy}=useTask()
 function submit(){run(async()=>{
  await get(db.rpc('lp_request',{request_id:id,customer_name:name.trim(),customer_email:email.trim(),basket:[{slug:a.slug,quantity:qty,unit:Math.round(a.price*100)}]}))
  replace('requests')
 })}
 return <><Label>Availability request</Label><Text style={s.h}>{a.title}</Text><Text style={s.sub}>{money(Math.round(a.price*100)*qty)}</Text>
 <View style={s.row}><Button disabled={qty<=1} onPress={()=>count(qty-1)}>−</Button><Text>{qty}</Text><Button disabled={qty>=Math.min(a.stock,9999)} onPress={()=>count(qty+1)}>＋</Button></View>
 <Field label="Name" value={name} onChangeText={set} maxLength={100}/>
 <Field label="Contact email" value={email} keyboardType="email-address" autoCapitalize="none" onChangeText={write} maxLength={254}/>
 <Text style={s.copy}>The studio will check availability. This won’t reserve the piece or take payment.</Text>
 <Button active disabled={busy||!name.trim()||!/^\S+@\S+\.\S+$/.test(email.trim())} onPress={submit}>Send request</Button></>
}
export function Requests({user}){
 const [rows,set]=useState([]),{run,busy,error}=useTask()
 async function load(){set(await get(db.from('lp_requests').select().eq('buyer',user.id).order('placed',{ascending:false})))}
 useEffect(()=>{run(load)},[])
 return <><Text style={s.h}>Requests</Text><Button disabled={busy} onPress={()=>run(load)}>Refresh</Button>
 {!busy&&!error&&!rows.length&&<Text style={s.copy}>Your preorders and availability requests will appear here.</Text>}
 {rows.map(r=><View key={r.id} style={[s.line,{gap:10}]}><Label>{r.status} · {new Date(r.placed).toLocaleDateString()}</Label>
 {r.lines.map(l=><Text key={l.slug} style={s.sub}>{l.quantity} × {l.name}</Text>)}<Text>{r.preorder?'Preorder · No payment taken':money(r.total)}</Text>
 {['Requested','Reviewing','Available'].includes(r.status)&&<Button disabled={busy} onPress={()=>confirm('Cancel request?','The studio will see this cancellation.','Cancel request',()=>run(async()=>{await get(db.rpc('lp_status',{request_id:r.id,expected:r.status,next_status:'Cancelled'}));await load()}))}>Cancel request</Button>}</View>)}</>
}

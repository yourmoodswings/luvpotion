import {exhibition} from './series'
import {works} from './works'
import React,{useEffect,useState} from 'react'
import {View,Text,Pressable,Image,Platform} from 'react-native'
import {Button,Label,s,cream,ink,pink,lime} from './ui'
import {Cover} from './Power'
import {url,get,db} from './data'
import TabIcon from './TabIcon'

export const tabs=['ROOTS','Gallery','Artists','Shop','Auctions']
export function NavItem({name,tab,go,unread=0,compact}){
 const active=tab===name,title=name==='You'?'Profile':name
 return <Pressable accessibilityRole={compact?'button':'tab'} accessibilityLabel={name==='Alerts'&&unread?title+', '+unread+' unread':title} accessibilityState={{selected:active}} onPress={()=>go(name)}
 style={({pressed})=>[s.tab,compact&&{flex:undefined,width:52,minHeight:52},active&&{backgroundColor:lime},pressed&&{opacity:.65}]}>
 <TabIcon name={name} selected={active} dot={name==='Alerts'&&unread>0}/>
 <Text numberOfLines={1} adjustsFontSizeToFit style={{fontSize:12,lineHeight:16,textAlign:'center',fontWeight:'600',color:ink}}>{title}</Text></Pressable>
}
function Row({title,detail,onPress}){
 return <Pressable accessibilityRole="button" onPress={onPress} style={[s.line,s.row,{flexWrap:'nowrap'}]}>
 <Text style={[s.body,{flex:1,fontWeight:'600'}]}>{title}</Text><Text style={[s.copy,{maxWidth:"45%",textAlign:"right"}]}>{detail}  →</Text></Pressable>
}
export function Gallery({catalog,push,trail,go}){
 const shows=catalog?.shows||[exhibition]
 const hero=shows.find(x=>x.slug===exhibition.slug)
 return <>
 {hero&&<Pressable accessibilityRole="button" onPress={()=>push('show',hero)} style={{gap:12}}>
 <View style={[s.row,{justifyContent:'space-between'}]}><Label>Featured exhibition</Label><Label>Nigeria</Label></View>
 <View style={{width:"100%",aspectRatio:2.5376}}><Image source={works[23]} accessibilityLabel="Nigeria’s leaders around one table" resizeMode="contain" style={{position:"absolute",width:"100%",height:"100%"}}/></View>
 <View style={{gap:5}}><Text style={[s.h,{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontWeight:'400',fontSize:36,lineHeight:42}]}>Heads of State</Text>
 <Text style={s.copy}>Anietie James Ekiko</Text></View>
 <Text style={s.body}>Who gets a seat at this table? Step inside the paintings and follow the people who held power in Nigeria.</Text>
 <View style={[s.pill,{backgroundColor:ink,borderColor:ink,minHeight:50}]}><Text style={{fontWeight:'700',color:cream,textAlign:'center'}}>Enter exhibition →</Text></View>
 <Text style={{textAlign:'center',fontSize:13,color:'#63574d'}}>Museum　·　Investigation　·　Cinema</Text>
 </Pressable>}
 {shows.filter(x=>x.slug!==exhibition.slug).map(a=><Pressable key={a.path} accessibilityRole="button" onPress={()=>push('show',a)} style={[s.line,{gap:10}]}>
 <Label>{a.artist||'LUVPOTION'}</Label>
 {a.slug==='metavase'?<Image source={{uri:url('/assets/ika/front-cutout-v1.png')}} resizeMode="contain" style={{width:'100%',height:260}}/>:<Cover item={a}/>}
 <Text style={s.sub}>{a.title} →</Text><Text style={s.copy} numberOfLines={3}>{a.text}</Text></Pressable>)}
 <Button active onPress={()=>push('studio')}>Exhibit your work</Button><Button onPress={()=>go('Artists')}>Browse artists</Button></>
}
export function Guest({catalog,trail,push,children}){
 const show=catalog?.shows.find(a=>a.slug==='heads-of-state')
 return <><View style={{backgroundColor:pink,borderRadius:16,padding:16,gap:7}}>
 <Label>Guest · On this device</Label>
 {show&&<Row title="HEADS OF STATE" detail={trail.seen.length+'/17'} onPress={()=>push('show',show)}/>}
 <Row title="Auction watchlist" onPress={()=>push('auctions',{filter:'Watching'})}/>
 </View>{children}</>
}
export function Profile({user,push,cards,saved,feed,watch,catalog,signOut,go}){
 const [person,set]=useState(null)
 useEffect(()=>{let active=true
 get(db.from('profiles').select('name,city,bio,artist').eq('id',user.id).maybeSingle()).then(p=>{if(active)set(p)}).catch(()=>{})
 return()=>{active=false}},[user.id])
 const name=person?.name||user.user_metadata?.full_name||user.email?.split('@')[0]||'Member'
 const books=feed.filter(a=>saved.includes(a.id))
 return <><View style={{backgroundColor:pink,padding:18,gap:9,borderRadius:18}}>
 <View style={[s.row,{flexWrap:'nowrap'}]}><View style={{backgroundColor:cream,borderRadius:32,width:60,height:60,alignItems:'center',justifyContent:'center'}}><Text style={s.sub}>{name.slice(0,1).toUpperCase()}</Text></View>
 <View style={{flex:1,gap:4}}><Text style={s.sub}>{name}</Text><Label>{person?.artist?'Artist':'Member'} {person?.city?'· '+person.city:''}</Label></View></View>
 {!!person?.bio&&<Text numberOfLines={3} style={s.copy}>{person.bio}</Text>}
 <Button active onPress={()=>push('studio',{edit:true})}>Edit profile</Button></View>
 <View><Row title="Artist studio" detail={person?.artist?'Exhibitions':'Get started'} onPress={()=>push('studio')}/>
 <Row title="Auction watchlist" detail={catalog?.auctions.filter(a=>a.stage!=='Withdrawn'&&watch.includes(a.slug)).length??''} onPress={()=>push('auctions',{filter:'Watching'})}/>
 <Row title="My requests" onPress={()=>push('requests')}/></View>
 <Text style={s.sub}>Saved stories · {books.length}</Text>
 {books.length?cards(books):<Button onPress={()=>go('ROOTS')}>Find a story to save →</Button>}
 <Button onPress={signOut}>Sign out</Button></>
}
export function Activity({news,feed,fresh,open,markAll,login,uid,go,settings,busy}){
 const [filter,set]=useState('All')
 const items=news.filter(n=>filter==='All'||(filter==='Unread'?fresh(n):filter==='Stories'?n.event==='post':n.event!=='post'))
 const count=news.filter(fresh).length
 return <><View style={[s.row,{justifyContent:'space-between'}]}><Text style={s.sub}>{count?count+' unread':'All caught up'}</Text>{count>0&&<Button onPress={markAll}>Mark all read</Button>}</View>
 <View style={s.row}>{['All','Unread','Stories','Community'].map(t=><Button key={t} active={filter===t} onPress={()=>set(t)}>{t}</Button>)}</View>
 {!uid&&<Button onPress={login}>Sign in for personal activity</Button>}
 {!busy&&!items.length&&<View style={s.quote}><Text style={s.body}>{filter==='Community'?'Comments on your stories and replies to you will appear here.':'Nothing new here yet.'}</Text><Button onPress={()=>go('ROOTS')}>Explore ROOTS</Button></View>}
 {items.map(n=>{
 const a=feed.find(x=>x.id===n.piece)
 const label=n.event==='post'?'New story':n.total+' '+({comment:'comment',reply:n.total===1?'reply':'replies',engagement:'reaction'}[n.event]||'update')+(n.event!=='reply'&&n.total!==1?'s':'')
 return <Pressable key={n.event+n.piece+n.stamp} accessibilityRole="button" style={[s.row,s.line,{flexWrap:'nowrap',paddingTop:0}]} onPress={()=>open(n)}>
 {!!a?.image&&<Image source={{uri:url(a.image)}} style={{width:78,height:78,borderRadius:10}}/>}
 <View style={{flex:1,gap:5}}><Label>{fresh(n)?'●  ':''}{label}</Label><Text style={[s.copy,{fontWeight:fresh(n)?'800':'500'}]}>{a?.title||n.piece}</Text><Text>{new Date(n.stamp).toLocaleDateString()}</Text></View></Pressable>})}
 {uid&&settings}</>
}

import {registerRootComponent} from 'expo'
import React,{useState,useEffect,useRef} from 'react'
import {View,Text,TextInput,ScrollView,Pressable,Image,StatusBar,RefreshControl,Alert,BackHandler,AppState} from 'react-native'
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context'
import * as Secure from 'expo-secure-store'
import {get,db,stories,published,catalogue} from './data'
import {Button,Card,Label,Photo,s,open,lime,pink,ink} from './ui'
import Reader from './Reader'
import {enable,disable,onNotice,canPush} from './notifications'
const tabs=[['ROOTS','✳'],['Gallery','◩'],['Shop','◒'],['Alerts','◎'],['You','♡']]
function Login(){
 const [name,set]=useState(''),[password,type]=useState(''),[busy,lock]=useState(false)
 async function submit(){
  lock(true)
  try{await get(db.auth.signInWithPassword({email:name.trim().toLowerCase()+'@members.luvpotion.invalid',password}))}
  catch{Alert.alert('Sign-in failed','Check your username, password and connection.')}finally{lock(false)}
 }
 return <><Text style={s.h}>Your shelf</Text><Text style={s.copy}>Use your LUVPOTION username to sync saved stories and reactions across your devices.</Text>
 <TextInput style={s.input} value={name} onChangeText={set} placeholder="Username" placeholderTextColor="#726c61" autoCapitalize="none" autoCorrect={false}/>
 <TextInput style={s.input} value={password} onChangeText={type} placeholder="Password" placeholderTextColor="#726c61" secureTextEntry/>
 <Button active onPress={submit} disabled={busy||!name.trim()||!password}>{busy?'Signing in…':'Sign in'}</Button><Button onPress={()=>open('/join')}>Create your account ↗</Button></>
}
function Main(){
 const [tab,select]=useState('ROOTS'),[story,read]=useState(null),[query,search]=useState(''),[topic,filter]=useState('All')
 const [user,who]=useState(null),[saved,mark]=useState([]),[feed,fill]=useState([]),[catalog,display]=useState(null)
 const [news,notify]=useState([]),[seen,seenAt]=useState(''),[busy,lock]=useState(false),[error,fail]=useState(''),[version,bump]=useState(0)
 const [pending,resume]=useState(null),[push,setPush]=useState(false)
 const latest=useRef(null),generation=useRef(0),list=useRef(null)
 const uid=user?.id,scope=uid||'guest'
 function go(t,id=null){select(t);read(id);list.current?.scrollTo({y:0,animated:false})}
 function login(){resume(story);go('You')}
 function openStory(id){go(tab,id)}
 function refresh(){bump(x=>x+1)}
 useEffect(()=>{
  const {data}=db.auth.onAuthStateChange((event,session)=>{who(session?.user||null)})
  const sub=AppState.addEventListener('change',state=>{if(state==='active')refresh()})
  const off=onNotice(id=>{refresh();go('Alerts',id)})
  return()=>{data.subscription.unsubscribe();sub.remove();off()}
 },[])
 useEffect(()=>{
  latest.current=null;mark([]);notify([]);seenAt('');setPush(false)
  if(uid&&pending){go('ROOTS',pending);resume(null)}
  let active=true
  Secure.getItemAsync('read-'+scope).then(v=>{if(active)seenAt(v||'')})
  Secure.getItemAsync('push-'+scope).then(v=>{if(active)setPush(!!v)})
  return()=>{active=false}
 },[uid])
 useEffect(()=>{
  let active=true
  const id=++generation.current
  lock(true);fail('')
  const tasks=[
   published('roots').then(r=>{if(active)fill(stories(r))}),
   catalogue().then(c=>{if(active)display(c)}),
   uid&&get(db.from('bookmarks').select('story').eq('owner',uid)).then(r=>{if(active)mark(r.map(a=>a.story))})
  ]
  async function alerts(){
   try{
    const items=await get(db.rpc('lp_news'))
    if(!active)return
    if(latest.current!==null&&items[0]?.stamp>latest.current){
 const first=items[0]
 Alert.alert('LUVPOTION',first.event==='post'?'A new ROOTS story is ready.':first.event==='reply'?'Someone replied to your comment.':first.event==='comment'?'A reader commented on your story.':'Someone reacted to your ROOTS story.',[{text:'Later'},{text:'Open',onPress:()=>go('Alerts',first.piece)}])
 }
 latest.current=items[0]?.stamp||''
 notify(items)
    if(items.some(i=>i.event==='post')){const rows=await published('roots');if(active)fill(stories(rows))}
   }catch{if(active)fail('Activity unavailable. Pull down to retry.')}
  }
  const interval=setInterval(()=>{if(AppState.currentState==='active')alerts()},60000)
  Promise.allSettled([...tasks,alerts()]).then(r=>{if(generation.current===id&&active){lock(false);if(r.some(x=>x.status==='rejected'))fail('Some items couldn’t load. Pull down to retry.')}})
  return()=>{active=false;clearInterval(interval)}
 },[uid,version])
 useEffect(()=>{const back=BackHandler.addEventListener('hardwareBackPress',()=>{if(story||tab!=='ROOTS'){go(story?tab:'ROOTS');return true}return false});return()=>back.remove()},[story,tab])
 const current=feed.find(a=>a.id===story),unread=news.filter(n=>n.stamp>seen).length
 const visible=feed.filter(a=>(topic==='All'||a.kind===topic)&&[a.title,a.place,a.community,a.description,a.kind].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
 async function save(){
  if(!uid)return login()
  const table=db.from('bookmarks')
  try{
   const remove=saved.includes(story)
   await get(remove?table.delete().eq('owner',uid).eq('story',story):table.upsert({owner:uid,story}))
   mark(remove?saved.filter(id=>id!==story):[story,...saved])
  }catch{Alert.alert('Could not update your shelf.')}
 }
 async function pushToggle(){
  try{if(push)await disable(uid);else await enable(uid);setPush(!push)}
  catch(e){Alert.alert('Notifications',e.message)}
 }
 const cards=items=>items.map((a,i)=><Card key={a.id} item={a} lead={i===0&&tab==='ROOTS'&&!query} onPress={()=>openStory(a.id)}/>)
 return <SafeAreaView style={s.screen}>
 <StatusBar barStyle="dark-content"/>
 <View style={[s.row,{paddingHorizontal:19,justifyContent:'space-between',minHeight:59}]}>
 <Pressable style={s.row} onPress={()=>go('ROOTS')}><Image source={require('./icon.png')} style={{width:34,height:34,borderRadius:17}}/><Text style={s.brand}>LUVPOTION</Text></Pressable>
 <Button onPress={()=>go(story?tab:'You')}>{story?'← Back':'My shelf'}</Button></View>
 <ScrollView ref={list} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={s.pad} refreshControl={<RefreshControl refreshing={busy} onRefresh={refresh}/>}>
 {!!error&&<Text style={s.copy}>{error}</Text>}
 {story?current?<Reader key={story} story={current} user={user} login={login} saved={saved.includes(story)} toggle={save}/>:<Text>{busy?'Opening story…':'This story is unavailable.'}</Text>:
 tab==='ROOTS'?<>
 <Text style={s.h}>ROOTS</Text><TextInput value={query} onChangeText={search} style={s.input} placeholderTextColor="#726c61" clearButtonMode="while-editing" placeholder="Search people, places and stories"/>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7}}>{['All',...new Set(feed.map(x=>x.kind).filter(Boolean))].map(t=><Button active={topic===t} key={t} onPress={()=>filter(t)}>{t}</Button>)}</ScrollView>
 {cards(visible)}{!busy&&!visible.length&&<Button onPress={()=>{search('');filter('All');refresh()}}>Reset search</Button>}
 </>:tab==='Alerts'?<>
 <Text style={s.h}>Activity</Text><Text style={s.copy}>New ROOTS stories appear here. Authors also see reactions on their posts.</Text>
 {uid?canPush?<Button onPress={pushToggle}>{push?'Turn off push alerts':'Enable push alerts'}</Button>:<Text style={s.copy}>In-app alerts are on. Leave LUVPOTION open to see updates.</Text>:<Button onPress={login}>Sign in for personal alerts</Button>}
 {unread>0&&<Button onPress={async()=>{await Secure.setItemAsync('read-'+scope,news[0].stamp);seenAt(news[0].stamp)}}>Mark all as read</Button>}
 {!busy&&!news.length&&<Text style={s.copy}>You’re caught up. Browse ROOTS while you wait for the next story.</Text>}
 {news.map(n=><Pressable key={n.event+n.piece} style={s.line} onPress={()=>openStory(n.piece)}><Label>{n.stamp>seen?'● ':''}{n.event==='post'?'New story':n.event==='reply'&&n.total!==1?n.total+' replies':n.total+({reply:' reply',comment:' comment',engagement:' reader reaction'}[n.event]||' update')+(n.total===1?'':'s')}</Label><Text style={s.sub}>{feed.find(a=>a.id===n.piece)?.title||n.piece}</Text><Text>{new Date(n.stamp).toLocaleString()}</Text></Pressable>)}
 </>:tab==='You'?uid?<>
 <Label>My account</Label><Text style={s.h}>Your shelf</Text>
 <View style={s.row}><Button onPress={()=>open('/studio')}>Artist studio ↗</Button><Button onPress={()=>open('/account/requests')}>Requests ↗</Button></View>
 {!saved.length&&<Text style={s.copy}>Tap Save in any story to keep it here.</Text>}{cards(feed.filter(a=>saved.includes(a.id)))}
 <Button onPress={async()=>{try{if(push)await disable(uid);await get(db.auth.signOut({scope:'local'}))}catch{Alert.alert('Unable to sign out. Check your connection.')}}}>Sign out</Button>
 </>:<Login/>:<>
 <Text style={s.h}>{tab==='Shop'?'Shop':'On view'}</Text>
 {(tab==='Shop'?catalog?.shop:catalog?.shows)?.map(a=><View key={a.path} style={{gap:12,...s.line}}>
 <Photo src={a.cover} object/><Label>{a.artist||'LUVPOTION'}</Label><Text style={s.sub}>{a.title}</Text><Text style={s.copy}>{a.text}</Text>
 {a.photos?.map((w,i)=><View key={i}>{i>0&&<Photo src={w.src} object/>}<Text style={s.copy}>{w.title}</Text></View>)}
 {tab==='Shop'&&<Text>{a.price?'₦'+Number(a.price).toLocaleString():'Preview · Price to be confirmed'}</Text>}
 <Button active onPress={()=>open(a.path)}>{tab==='Shop'?'View piece & availability ↗':'Visit exhibition ↗'}</Button></View>)}
 {tab==='Gallery'?<Button onPress={()=>open('/artists')}>Meet the artists ↗</Button>:<><Text style={s.sub}>Auctions</Text>{catalog?.auctions.map(a=><Text key={a.title}>{a.title}</Text>)}<Button onPress={()=>open('/auctions')}>View auction previews ↗</Button></>}
 </>}
 </ScrollView>
 <View style={[s.row,{paddingHorizontal:7,gap:2,paddingVertical:5}]}>{tabs.map(([t,icon])=><Pressable key={t} accessibilityRole="tab" accessibilityState={{selected:tab===t}} onPress={()=>{resume(null);go(t)}} style={[s.tab,tab===t&&{backgroundColor:lime}]}><Text style={{fontSize:21,color:ink}}>{icon}{t==='Alerts'&&unread?' •':''}</Text><Text style={{fontSize:12,fontWeight:'600'}}>{t}</Text></Pressable>)}</View>
 </SafeAreaView>
}
function App(){return <SafeAreaProvider><Main/></SafeAreaProvider>}
registerRootComponent(App)

import {Shop,Bag,Preorder,Classification,useBasket} from './Store'
import {Special} from './Encounter'
import {Archive,Chapter} from './Power'
import {Lot} from './AuctionRoom'
import {useCabinet} from './cabinet'
import {registerRootComponent} from 'expo'
import React,{useState,useEffect,useRef} from 'react'
import {View,Text,TextInput,ScrollView,Pressable,Image,StatusBar,RefreshControl,Alert,BackHandler,AppState} from 'react-native'
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context'
import * as Secure from 'expo-secure-store'
import {get,db,stories,published,catalogue,offlineStories} from './data'
import {Button,Card,Label,Photo,s,lime,pink,ink} from './ui'
import {Studio,Editor} from './Studio'
import {maker,Artists,Artist,Show,Piece,Request,Requests,Auctions} from './Collection'
import {Gallery,Guest,Profile,Activity,NavItem,tabs} from './Destinations'
import Reader from './Reader'
import {enable,disable,onNotice,canPush} from './notifications'

function Exhibition(props){return props.item.slug==='heads-of-state'?<Archive {...props} maker={maker}/>:<Show {...props}/>}
const screens={collection:Shop,preorder:Preorder,bag:Bag,classify:Classification,lot:Lot,chapter:Chapter,special:Special,studio:Studio,editor:Editor,artists:Artists,artist:Artist,show:Exhibition,piece:Piece,request:Request,requests:Requests,auctions:Auctions}
function Login(){
 const [join,signup]=useState(false),[displayName,rename]=useState('')
 const [name,set]=useState(''),[password,type]=useState(''),[busy,lock]=useState(false)
 async function submit(){
  lock(true)
  let created=false
  try{
   if(join){
    if(!/^[a-z0-9][a-z0-9_]{2,29}$/i.test(name.trim())||password.length<12||!displayName.trim())return Alert.alert('Account details','Enter a display name, a username of 3–30 letters, numbers or underscores starting with a letter or number, and a password of at least 12 characters.')
    const {data,error}=await db.functions.invoke('register-member',{body:{username:name.trim().toLowerCase(),password,name:displayName.trim()}})
    if(error||!data?.created){
     const detail=await error?.context?.json?.().catch(()=>null)
     return Alert.alert('Could not register',detail?.error||'Try again or choose another username.')
    }
    created=true;signup(false)
   }
   await get(db.auth.signInWithPassword({email:name.trim().toLowerCase()+'@members.luvpotion.invalid',password}))}
  catch{Alert.alert(created?'Account created. Please sign in.':'Sign-in failed','Check your username, password and connection.')}finally{lock(false)}
 }
 return <><Text style={s.sub}>{join?'Create your account':'Sign in to LUVPOTION'}</Text><Text style={s.copy}>{join?'Your display name appears with your comments. Keep your password safe. Username accounts have no email recovery.':'Sync your reading shelf, join conversations and manage exhibitions.'}</Text>
 {join&&<TextInput style={s.input} value={displayName} onChangeText={rename} placeholder="Display name" placeholderTextColor="#726c61" maxLength={80}/>}
 <TextInput style={s.input} value={name} onChangeText={set} placeholder="Username" placeholderTextColor="#726c61" autoCapitalize="none" autoCorrect={false}/>
 <TextInput style={s.input} value={password} onChangeText={type} placeholder={join?"Password · 12+ characters":"Password"} placeholderTextColor="#726c61" secureTextEntry/>
 <Button active onPress={submit} disabled={busy||!name.trim()||!password}>{busy?'Please wait…':join?'Register':'Sign in'}</Button><Button disabled={busy} onPress={()=>signup(!join)}>{join?'Already registered? Sign in':'Create your account'}</Button></>
}
function Main(){
 const [stack,route]=useState([])
 const top=stack.at(-1),Screen=screens[top?.name]
 function push(name,item){route(prev=>[...prev,{name,item}])}
 function back(){route(prev=>prev.slice(0,-1))}
 function replace(name,item){route(prev=>[...prev.slice(0,-1),{name,item}])}
 useEffect(()=>{list.current?.scrollTo({y:0,animated:false})},[top])
 const [tab,select]=useState(()=>typeof location!=='undefined'&&tabs.includes(location.hash?.slice(1))?location.hash.slice(1):'ROOTS'),[story,read]=useState(null),[query,search]=useState(''),[topic,filter]=useState('All')
 const [user,who]=useState(null),[saved,mark]=useState([]),[feed,fill]=useState(()=>typeof navigator!=='undefined'&&navigator.onLine===false?offlineStories():[]),[catalog,display]=useState(null)
 const [news,notify]=useState([]),[seen,seenAt]=useState(''),[busy,lock]=useState(false),[error,fail]=useState(''),[version,bump]=useState(0)
 const [pending,resume]=useState(null),[pushOn,setPush]=useState(false)
 const latest=useRef(null),generation=useRef(0),list=useRef(null)
 const uid=user?.id,scope=uid||'guest'
 const cabinet=useCabinet(scope)
 const bag=useBasket(scope)
 const [opened,setOpened]=useState([])
 const visited=useRef([])
 function fresh(n){return n.stamp>seen&&!opened.includes(n.event+'-'+n.piece+'-'+n.stamp)}
 async function openAlert(n){
  const ids=[...new Set([n.event+'-'+n.piece+'-'+n.stamp,...visited.current])].slice(0,20)
  visited.current=ids;setOpened(ids);go('Alerts',n.piece)
  try{await Secure.setItemAsync('opened-'+scope,JSON.stringify(ids))}catch{Alert.alert('Read status could not be saved.')}
 }
 async function markAll(){
  try{await Secure.setItemAsync('read-'+scope,news[0].stamp);seenAt(news[0].stamp)}catch{Alert.alert('Read status could not be saved.')}
 }
 function navigate(name){resume(null);go(name)}
 function go(t,id=null){route([]);select(t);read(id);list.current?.scrollTo({y:0,animated:false})}
 function openProduct(item){go('Shop');push('piece',item)}
 function openArtwork(item){
  const show=catalog?.shows.find(a=>a.slug==='heads-of-state')
  if(!show)return
  go('Gallery');push('show',show)
  if(item.chapter===null)push('special',23)
  else {cabinet.visit(item.chapter);push('chapter',item.chapter)}
 }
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
  latest.current=null;visited.current=[];setOpened([]);mark([]);notify([]);seenAt('');setPush(false)
  if(uid&&pending){go('ROOTS',pending);resume(null)}
  let active=true
  Secure.getItemAsync('opened-'+scope).then(v=>{if(active&&v){visited.current=JSON.parse(v);setOpened(visited.current)}}).catch(()=>{})
  Secure.getItemAsync('read-'+scope).then(v=>{if(active)seenAt(v||'')})
  Secure.getItemAsync('push-'+scope).then(v=>{if(active)setPush(!!v)})
  return()=>{active=false}
 },[uid])
 useEffect(()=>{
  let active=true
  const id=++generation.current
  lock(true);fail('')
  const tasks=[
   published('roots').then(r=>{if(active)fill(stories(r))}).catch(e=>{if(active)fill(old=>old.length?old:offlineStories());throw e}),
   catalogue().then(c=>{if(active)display(c)}),
   uid&&get(db.from('bookmarks').select('story').eq('owner',uid)).then(r=>{if(active)mark(r.map(a=>a.story))})
  ]
  async function alerts(){
   try{
    const items=await get(db.rpc('lp_news'))
    if(!active)return
    if(latest.current!==null&&items[0]?.stamp>latest.current){
 const first=items[0]
 Alert.alert('LUVPOTION',first.event==='post'?'A new ROOTS story is ready.':first.event==='reply'?'Someone replied to your comment.':first.event==='comment'?'A reader commented on your story.':'Someone reacted to your ROOTS story.',[{text:'Later'},{text:'Open',onPress:()=>openAlert(first)}])
 }
 latest.current=items[0]?.stamp||''
 notify(items)
    if(items.some(i=>i.event==='post')){const rows=await published('roots');if(active)fill(stories(rows))}
   }catch{if(active)fail('Activity unavailable. Try again.')}
  }
  const interval=setInterval(()=>{if(AppState.currentState==='active')alerts()},60000)
  Promise.allSettled([...tasks,alerts()]).then(r=>{if(generation.current===id&&active){lock(false);if(r.some(x=>x.status==='rejected'))fail('Some items couldn’t load. Try again.')}})
  return()=>{active=false;clearInterval(interval)}
 },[uid,version])
 useEffect(()=>{const listener=BackHandler.addEventListener('hardwareBackPress',()=>{if(top){back();return true}if(story||tab!=='ROOTS'){go(story?tab:'ROOTS');return true}return false});return()=>listener.remove()},[story,tab,top])
 const current=feed.find(a=>a.id===story),unread=news.filter(fresh).length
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
  try{if(pushOn)await disable(uid);else await enable(uid);setPush(!pushOn)}
  catch(e){Alert.alert('Notifications',e.message)}
 }
 const cards=items=>items.map((a,i)=><Card key={a.id} item={a} lead={i===0&&tab==='ROOTS'&&!query} onPress={()=>openStory(a.id)}/>)
 return <SafeAreaView style={s.screen}>
 <StatusBar barStyle="dark-content"/>
 <View style={[s.row,{paddingHorizontal:18,justifyContent:'space-between',minHeight:62,flexWrap:'nowrap'}]}>
 {top||story?<Button onPress={()=>top?back():go(tab)}>← Back</Button>:<Pressable style={[s.row,{flexWrap:'nowrap',flex:1}]} onPress={()=>navigate('ROOTS')}><Image source={require('./icon.png')} style={{width:30,height:30,borderRadius:15}}/><Text numberOfLines={1} adjustsFontSizeToFit style={[s.brand,{flex:1}]}>LUVPOTION</Text></Pressable>}
 <View style={s.row}>{['Alerts','You'].map(name=><NavItem key={name} compact {...{name,tab,unread}} go={navigate}/>)}</View></View>
 <ScrollView ref={list} automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" contentContainerStyle={s.pad} refreshControl={<RefreshControl refreshing={busy} onRefresh={refresh}/>}>
 {!!error&&<View style={s.row}><Text style={[s.copy,{flex:1}]}>{error}</Text><Button onPress={refresh}>Retry</Button></View>}
 {Screen?(!uid&&['studio','editor','requests','request','preorder'].includes(top.name)?<Login/>:<Screen key={stack.length+top.name+String(top.item?.slug??top.item)} {...cabinet} {...{bag,Login,user,catalog,push,replace,back,refresh,openProduct,openArtwork,item:top.item}}/>):story?current?<Reader jump={y=>list.current?.scrollTo({y:y||0,animated:true})} key={story} story={current} user={user} login={login} saved={saved.includes(story)} toggle={save}/>:<Text>{busy?'Opening story…':'This story is unavailable.'}</Text>:
 tab==='ROOTS'?<>
 <TextInput value={query} onChangeText={search} style={s.input} placeholderTextColor="#726c61" clearButtonMode="while-editing" placeholder="Search people, places and stories"/>
 <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:7}}>{['All',...new Set(feed.map(x=>x.kind).filter(Boolean))].map(t=><Button active={topic===t} key={t} onPress={()=>filter(t)}>{t}</Button>)}</ScrollView>
 {cards(visible)}{!busy&&!visible.length&&<Button onPress={()=>{search('');filter('All');refresh()}}>Reset search</Button>}
 </>:tab==='Alerts'?<Activity {...{news,feed,fresh,markAll,login,uid,busy}} open={openAlert} go={navigate} settings={canPush?<Button onPress={pushToggle}>{pushOn?'Turn off push alerts':'Enable push alerts'}</Button>:<Text style={s.copy}>Updates appear here while the app is open.</Text>}/>:
 tab==='You'?uid?<Profile key={uid} {...{user,push,cards,saved,feed,catalog}} watch={cabinet.watch} go={navigate} signOut={async()=>{try{if(pushOn)await disable(uid);await get(db.auth.signOut({scope:'local'}))}catch{Alert.alert('Unable to sign out. Check your connection.')}}}/>:<Guest {...{catalog,push}} trail={cabinet.trail}><Login/></Guest>:
 tab==='Gallery'?<Gallery {...{catalog,push}} trail={cabinet.trail} go={navigate}/>:
 tab==='Artists'?<Artists {...{catalog,push,version}}/>:
 tab==='Auctions'?<Auctions {...{catalog,push}} watch={cabinet.watch}/>:
 <Shop {...{bag,catalog,push}}/>}
 </ScrollView>
 <View style={[s.row,{paddingHorizontal:7,gap:2,paddingVertical:5,flexWrap:'nowrap',borderTopWidth:0.5,borderColor:'#ddd5ca'}]}>{tabs.map(name=><NavItem key={name} {...{name,tab}} go={navigate}/>)}</View>
 </SafeAreaView>
}
function App(){return <SafeAreaProvider><Main/></SafeAreaProvider>}
registerRootComponent(App)

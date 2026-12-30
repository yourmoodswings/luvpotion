import React,{useState,useEffect} from 'react'
import {View,Text,Alert} from 'react-native'
import {get,db,site} from './data'
import {Button,Label,Photo,s} from './ui'
import ShareStory from './ShareStory'
import {Media,Sources} from './Media'
import Discussion from './Discussion'
import feelings from './feelings.json'
export default function Reader({story:a,user,saved,toggle,login,jump}){
 const [short,set]=useState(false),[state,update]=useState(null),[busy,lock]=useState(false)
 const [sharing,share]=useState(false),[position,locate]=useState(null)
 useEffect(()=>{let active=true;get(db.rpc('lp_feel',{piece:a.id})).then(d=>{if(active)update(d)}).catch(()=>{if(active)update({error:true})});return()=>{active=false}},[a.id,user?.id])
 async function react(key){
  if(!user)return login()
  lock(true)
  try{update(await get(db.rpc('lp_feel',{piece:a.id,choice:state?.mine===key?'clear':key})))}
  catch{Alert.alert('Reaction not saved','Check your connection and account status.')}finally{lock(false)}
 }
 return <>
 <Label>{[a.kind,a.place].filter(Boolean).join('  /  ')||'ROOTS'}</Label>
 <Text style={s.h}>{a.title}</Text>
 <View style={s.row}><Button grow active={saved} onPress={toggle}>{saved?'Saved ✓':'＋ Save'}</Button>
 <Button grow onPress={()=>share(true)}>Share</Button>
 <Button grow onPress={()=>jump(position)}>Discuss ↓</Button></View>
 {sharing&&<ShareStory story={a} close={()=>share(false)}/>}
 <Photo src={a.image}/>
 <Media story={a}/>
 {a.young&&<View style={s.row}><Button grow active={!short} onPress={()=>set(false)}>Full story</Button><Button grow active={short} onPress={()=>set(true)}>Short read</Button></View>}
 {!!a.warning&&<Text style={s.copy}>{a.warning}</Text>}
 {a.why&&<View style={s.quote}><Label>Why it matters</Label><Text style={s.copy}>{a.why}</Text></View>}
 {(short?[a.young]:a.body).map((p,i)=><View key={i} style={{gap:10}}>{!short&&a.heads?.[i]&&<Text style={s.sub}>{a.heads[i]}</Text>}<Text selectable style={s.body}>{p.replace(/^## /gm,'')}</Text></View>)}
 <View onLayout={e=>locate(e.nativeEvent.layout.y)}><Text style={s.sub}>What stayed with you?</Text></View>
 <View style={s.row}>{feelings.map(([key,emoji,label])=><Button key={key} active={state?.mine===key} disabled={busy||!state} onPress={()=>react(key)}>{emoji} {label} {state?.counts?.[key]||''}</Button>)}</View>
 {state?.error&&<Text>Counts unavailable. Pull down to reconnect.</Text>}
 {!!a.ask&&<View style={[s.quote,{backgroundColor:'#f6d1df'}]}><Label>Join the conversation</Label><Text style={s.copy}>{a.ask}</Text></View>}
 <Discussion key={a.id+(user?.id||"guest")} id={a.id} login={login}/>
 <Sources story={a}/>
 </>
}

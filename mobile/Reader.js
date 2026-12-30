import React,{useState,useEffect} from 'react'
import {View,Text,Share,Alert} from 'react-native'
import {get,db,site} from './data'
import {Button,Label,Photo,s,open} from './ui'
import Discussion from './Discussion'
import feelings from './feelings.json'
export default function Reader({story:a,user,saved,toggle,login}){
 const [short,set]=useState(false),[state,update]=useState(null),[busy,lock]=useState(false)
 const path='/roots/'+a.id+'/'
 useEffect(()=>{let active=true;get(db.rpc('lp_feel',{piece:a.id})).then(d=>{if(active)update(d)}).catch(()=>{if(active)update({error:true})});return()=>{active=false}},[a.id,user?.id])
 async function react(key){
  if(!user)return login()
  lock(true)
  try{update(await get(db.rpc('lp_feel',{piece:a.id,choice:state?.mine===key?'clear':key})))}
  catch{Alert.alert('Reaction not saved','Check your connection and account status.')}finally{lock(false)}
 }
 return <>
 <Label>{[a.kind,a.place].filter(Boolean).join('  /  ')||'ROOTS'}</Label>
 <Text style={[s.h,{fontSize:34,lineHeight:38}]}>{a.title}</Text>
 <View style={s.row}><Button active={saved} onPress={toggle}>{saved?'Saved ✓':'＋ Save'}</Button>
 <Button onPress={()=>Share.share({message:a.title+'\n'+site+path})}>Share ↗</Button>
 {a.young&&<Button onPress={()=>set(!short)}>{short?'Full story':'Short read'}</Button>}</View>
 <Photo src={a.image}/>
 {!!a.warning&&<Text style={s.copy}>{a.warning}</Text>}
 {a.why&&<View style={s.quote}><Label>Why it matters</Label><Text style={s.copy}>{a.why}</Text></View>}
 {(short?[a.young]:a.body).map((p,i)=><View key={i} style={{gap:10}}>{!short&&a.heads?.[i]&&<Text style={s.sub}>{a.heads[i]}</Text>}<Text selectable style={s.body}>{p.replace(/^## /gm,'')}</Text></View>)}
 <Text style={s.sub}>What stayed with you?</Text>
 <View style={s.row}>{feelings.map(([key,emoji,label])=><Button key={key} active={state?.mine===key} disabled={busy||!state} onPress={()=>react(key)}>{emoji} {label} {state?.counts?.[key]||''}</Button>)}</View>
 {state?.error&&<Text>Counts unavailable. Pull down to reconnect.</Text>}
 <Discussion key={a.id+(user?.id||"guest")} id={a.id} login={login}/>
 {a.context&&<Text style={s.copy}>{a.context}</Text>}
 {a.evidence&&<Text style={s.copy}>{a.evidence}</Text>}
 {a.source&&<Text style={s.copy}>{a.source}</Text>}
 <Button onPress={()=>open(path)}>Sources and media on ROOTS ↗</Button>
 </>
}

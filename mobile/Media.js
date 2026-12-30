import React,{useState} from 'react'
import {View,Text,Linking,Alert} from 'react-native'
import {useAudioPlayer,useAudioPlayerStatus,setAudioModeAsync} from 'expo-audio'
import * as Clipboard from 'expo-clipboard'
import {Button,s,Label} from './ui'
import {site} from './data'
const audio=new Set('abebe-bikila ankara arthur benin daura ghana-must-go ife ijele jazz kano kwali linkup madam-tinubu mbube oloko royal-niger school tiv'.split(' '))
const films={kwali:'Lr6_6UQpTBQ',benin:'a0Yzr7qteHs',linkup:'JE5QSJ44HYg',mbube:'m8l4md0vy_w','royal-niger':'32tewhyik7s'}
const documentaries={mbube:'j2u9Su2XwBI','royal-niger':'JAH2IcXbL3s'}
function Player({id}){
 const player=useAudioPlayer(null)
 const state=useAudioPlayerStatus(player)
 async function toggle(){
  try{
   if(state.playing){player.pause();return}
   await setAudioModeAsync({playsInSilentMode:true})
   if(!state.isLoaded)player.replace({uri:site+'/roots/'+id+'.mp3'})
   else if(state.didJustFinish||state.currentTime>=state.duration)await player.seekTo(0)
   await player.play()
  }catch{Alert.alert('Audio unavailable','Check your connection and try again.')}
 }
 return <Button onPress={toggle}>{state.playing?'Ⅱ Pause':'▶ Listen'}{state.isLoaded?' · '+Math.floor(state.currentTime||0)+'s':''}</Button>
}
export function Media({story:a}){
 const clip=films[a.id]||a.video,doc=documentaries[a.id]
 const watch=id=>Linking.openURL('https://youtu.be/'+id).catch(()=>Alert.alert('Could not open YouTube.'))
 return <View style={s.row}>
 {audio.has(a.id)&&<Player id={a.id}/>}
 {typeof clip==='string'&&/^[\w-]{11}$/.test(clip)&&<Button active onPress={()=>watch(clip)}>▶ YouTube Short ↗</Button>}
 {doc&&<Button onPress={()=>watch(doc)}>YouTube documentary ↗</Button>}
 </View>
}
export function Sources({story:a}){
 const [shown,set]=useState(false),[copied,copy]=useState(null)
 const refs=[[a.source,a.url],...(a.extra||[])].filter(r=>r[0]||r[1])
 return <View style={{gap:12}}>
 <Button onPress={()=>set(!shown)}>{shown?'Hide sources −':'Sources & evidence ＋'}</Button>
 {shown&&<>
 {!!a.context&&<Text style={s.copy}>{a.context}</Text>}
 {!!a.evidence&&<Text style={s.copy}>{a.evidence}</Text>}
 {refs.map(([name,href],i)=><View style={{gap:7}} key={i}><Text selectable style={s.copy}>{name||href}</Text>
 {!!href&&<Button onPress={async()=>{await Clipboard.setStringAsync(href);copy(i)}}>{copied===i?'Copied ✓':'Copy source link'}</Button>}</View>)}
 {!refs.length&&!a.evidence&&!a.context&&<Text>No separate references supplied for this story.</Text>}
 </>}
 </View>
}

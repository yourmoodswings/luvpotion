import React,{useState,useRef} from 'react'
import {Share,View,Text,Modal,Image,ScrollView,Alert,Platform,useWindowDimensions} from 'react-native'
import {SafeAreaView} from 'react-native-safe-area-context'
import * as Clipboard from 'expo-clipboard'
import {shareCard} from './shareCard'
import {site,url} from './data'
import {Button,Label,s,pink,ink} from './ui'
import library from './library.json'
export default function ShareStory({story:a,close}){
 const [format,set]=useState('story'),[busy,lock]=useState(false),[loaded,ready]=useState(false),[copied,copy]=useState(false)
 const ref=useRef(null),{width,height}=useWindowDimensions()
 const path=site+'/roots/'+a.id+'/',ratio=format==='story'?9/16:4/5
 const w=Math.min(width-46,height*.54*ratio,390)
 const original=library.find(b=>b.id===a.id)
 const card=original?.title===a.title&&!a.cover?site+'/roots/share/'+a.id+'-'+format+'.png':null
 async function send(){
  lock(true)
  try{
   await shareCard({card,id:a.id,format,ratio,ref})
  }catch{Alert.alert('Couldn’t share the image','Check your connection or share the story link instead.')}finally{lock(false)}
 }
 async function link(){
  try{await Share.share(Platform.OS==='ios'?{url:path}:{message:path})}catch{Alert.alert('Couldn’t share this link.')}
 }
 return <Modal animationType="slide" presentationStyle="pageSheet" onRequestClose={close}><SafeAreaView style={s.screen}>
 <ScrollView contentContainerStyle={[s.pad,{alignItems:'center',paddingTop:10}]}>
 <View style={[s.row,{width:'100%',justifyContent:'space-between'}]}><Text style={s.sub}>Share story</Text><Button onPress={close}>Done</Button></View>
 <View style={s.row}>{['story','post'].map(f=><Button disabled={busy} key={f} active={f===format} onPress={()=>{if(f!==format){ready(false);set(f)}}}>{f==='story'?'Story · 9:16':'Feed · 4:5'}</Button>)}</View>
 {card?<Image key={card} source={{uri:card}} style={{width:w,height:w/ratio}} resizeMode="contain" onLoad={()=>ready(true)}/>:
 <View collapsable={false} ref={ref} style={{width:w,height:w/ratio,backgroundColor:pink,padding:w*.055,gap:10,justifyContent:'space-between'}}>
 <Label>LUVPOTION   /   ROOTS</Label>
 {!!a.image&&<Image source={{uri:url(a.image)}} style={{flex:1,width:'100%'}} onLoad={()=>ready(true)}/>}
 <Text adjustsFontSizeToFit numberOfLines={5} style={{fontWeight:'800',fontSize:w*.08,letterSpacing:-.6,color:ink}}>{a.title}</Text>
 <Text style={{fontSize:11}}>luvpotion.art/roots/{a.id}</Text></View>}
 <Button active disabled={busy||(!loaded&&!!(card||a.image))} onPress={send}>{busy?'Preparing…':'Share image'}</Button>
 <View style={s.row}><Button onPress={link}>Share link</Button><Button onPress={async()=>{await Clipboard.setStringAsync(path);copy(true)}}>{copied?'Copied ✓':'Copy link'}</Button></View>
 <Text style={{textAlign:'center'}}>For Instagram Stories, share the image and paste the copied URL into a Link sticker.</Text>
 </ScrollView></SafeAreaView></Modal>
}

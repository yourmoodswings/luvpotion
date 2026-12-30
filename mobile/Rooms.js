import {Painting,Viewer} from './Painting'
import React,{useState} from 'react'
import {Alert,Linking,View,Text,Image,Pressable,ScrollView,Modal,Platform,StyleSheet as S,useWindowDimensions} from 'react-native'
import {SafeAreaView,useSafeAreaInsets} from 'react-native-safe-area-context'

import {VideoView,useVideoPlayer} from 'expo-video'
import {useEvent} from 'expo'
import {s,ink,pink,cream,Button,Label} from './ui'
import {Board} from './Encounter'
import {works} from './works'
import guide from './power/guide.json'
import files from './power/archive.json'

const order=[9,10,13,11,14,21,12,15,22,17]
const subjects=['Tafawa Balewa','Aguiyi-Ironsi','Yakubu Gowon','Murtala Muhammed','Olusegun Obasanjo','Muhammadu Buhari','Sani Abacha','Goodluck Jonathan','Muhammadu Buhari','Bola Ahmed Tinubu']
const periods=['1960 – 1966','1966','1966 – 1975','1975 – 1976','1976 – 1979','1983 – 1985','1993 – 1998','2010 – 2015','2015 – 2023','2023 –']
const chapter=[0,2,3,4,5,7,10,14,15,16]
const serif=Platform.OS==='ios'?'Georgia':'serif'
const number=i=>String(i+1).padStart(2,'0')
const tile={padding:8,backgroundColor:cream,shadowColor:'black',shadowOpacity:.55,shadowRadius:9,shadowOffset:{width:0,height:7},elevation:7}

const makingOfIndigo='https://www.youtube.com/shorts/vncDqyQA73o'
const films=[
 {page:9,source:require('./power/storm-vertical.mp4'),length:'1:49'},

]
function Film({film}){
 const {height,width}=useWindowDimensions()
 const player=useVideoPlayer(film.source,p=>p.play())
 const {status}=useEvent(player,'statusChange',{status:player.status})
 return <View style={{alignItems:'center'}}>
 <VideoView player={player} style={{width:Math.min(width-38,(height-220)*9/16),aspectRatio:9/16}} contentFit="contain" nativeControls/>
 {status==='error'&&<Text style={s.copy}>The film couldn’t load. Close the player and try again.</Text>}
 </View>
}
export default function Rooms({visit,enter}){
 const [mode,setMode]=useState('Museum'),[i,set]=useState(0),[panel,open]=useState('')
 const {width,height}=useWindowDimensions()
 const safe=useSafeAreaInsets()
 const [filmIndex,selectFilm]=useState(0)
 const cinema=mode==='Cinema',invest=mode==='Investigation',film=films[filmIndex]
 const current=cinema?order.indexOf(film.page):i
 const n=order[current],g=guide[n]
 const portraitHeight=Math.min((width-38)/g[5],Math.max(175,Math.min(height*.52,height-safe.top-safe.bottom-380)))
 function play(){open(cinema?'film':'art')}
 function switchRoom(m){
  if(m==='Cinema')selectFilm(Math.max(0,films.findIndex(f=>f.page===order[i])))
  open('');setMode(m)
 }
 function go(k){const j=(k+order.length)%order.length;open('');set(j);if(chapter[j]!=null)visit(chapter[j])}
 const art=(j,style)=><Painting page={order[j]} style={style}/>
 return <View style={{gap:10}}>
 <View style={{flexDirection:'row',backgroundColor:'#ece6d9',borderRadius:26,padding:3}}>{['Investigation','Museum','Cinema'].map(m=><Pressable key={m} accessibilityRole="tab" accessibilityState={{selected:m===mode}} onPress={()=>switchRoom(m)} style={{flex:m==='Investigation'?1.25:1,backgroundColor:m===mode?ink:'transparent',borderRadius:24,minHeight:44,justifyContent:'center'}}><Text adjustsFontSizeToFit numberOfLines={1} style={{textAlign:'center',fontWeight:'600',color:m===mode?cream:ink}}>{m}</Text></Pressable>)}</View>

 {invest?<View style={{height:330,justifyContent:'center',overflow:'hidden'}}>
 <Image source={require('./power/board.webp')} style={[S.absoluteFill,{width:'100%',height:'100%',opacity:.7}]}/>
 <Pressable accessibilityLabel="Investigation board" onPress={()=>open('board')} style={{...tile,position:'absolute',left:'6%',top:47,width:'44%',transform:[{rotate:'-9deg'}]}}><Image source={require('./power/board.webp')} style={{width:'100%',height:140}}/><Label>Board ↗</Label></Pressable>
 <Pressable onPress={()=>open('art')} style={{...tile,width:'52%',alignSelf:'flex-end',marginRight:'8%',transform:[{rotate:'6deg'}]}}>{art(i,{width:'100%',height:222})}<Label>Exhibit {number(i)}</Label></Pressable>

 </View>:<Pressable accessibilityRole="button" accessibilityLabel={(cinema?'Play ':'Enlarge ')+g[0]}
 onPress={play} style={{alignSelf:'center',width:portraitHeight*g[5],height:portraitHeight,alignItems:'center',justifyContent:'center'}}>
 {art(current,{width:'100%',height:'100%'})}
 {cinema&&<View pointerEvents="none" style={{position:'absolute',top:portraitHeight/2-34,left:portraitHeight*g[5]/2-34,width:68,height:68,borderRadius:34,backgroundColor:'#17130fc9',borderWidth:2,borderColor:'white',alignItems:'center',justifyContent:'center'}}>
 <View style={{marginLeft:5,borderLeftWidth:21,borderLeftColor:'white',borderTopWidth:14,borderBottomWidth:14,borderTopColor:'transparent',borderBottomColor:'transparent'}}/>
 </View>}
 </Pressable>}
 <View style={{paddingVertical:6,gap:4}}>
 <Text style={[s.tag,{color:'#77324d'}]}>{cinema?'Cinema':'Heads of State'}　/　{periods[current]}</Text>
 <Text style={{fontFamily:serif,fontSize:28,color:ink}}>{g[0]}</Text>
 <Text style={s.copy}>{subjects[current]}</Text>
 {cinema&&<Text style={{color:'#675c52'}}>{film.length} · Play in app</Text>}
 </View>
 {cinema?films.length>1&&<View style={s.row}>{films.map((f,k)=><Button grow active={k===filmIndex} key={f.page} onPress={()=>selectFilm(k)}>{guide[f.page][0]}</Button>)}</View>:<View style={{flexDirection:'row',gap:8,alignItems:'stretch'}}>
 {['← Prev',number(i)+' / '+order.length,'Next →'].map((title,j)=><Pressable accessibilityRole="button" accessibilityLabel={j===1?'All portraits':title} key={j} onPress={()=>j===1?open('index'):go(i+j-1)} style={[s.pill,{flex:1,minHeight:48,paddingHorizontal:2,backgroundColor:j===2?ink:j===1?'#ece6d9':cream,borderColor:j===2?ink:j===1?'#ece6d9':'#b8aea2'}]}><Text numberOfLines={1} adjustsFontSizeToFit style={{textAlign:'center',fontSize:14,lineHeight:20,fontVariant:['tabular-nums'],fontWeight:'600',color:j===2?cream:ink}}>{title}</Text></Pressable>)}

 </View>}

 {!cinema&&<View key={n} style={{gap:12,paddingTop:16}}>
 {n===11&&<Pressable accessibilityRole="link" accessibilityLabel="Making of Indigo Blue on YouTube" style={[s.line,{gap:4,paddingVertical:14}]} onPress={()=>Linking.openURL(makingOfIndigo).catch(()=>Alert.alert('Could not open YouTube','Check your connection and try again.'))}>
 <Label>Behind the scenes · 1:38</Label>
 <Text style={[s.copy,{fontWeight:'600'}]}>Making of Indigo Blue ↗</Text>
 <Text style={s.copy}>AJEfilmworks on YouTube · The car scene is at 1:21.</Text>
 </Pressable>}
 <Label>Artist’s editorial · Anietie James Ekiko</Label>
 {g[4].split('\n\n').map((p,k)=><Text key={k} style={s.body}>{p.trim()}</Text>)}
 </View>}
 {panel==='art'?<Viewer page={n} close={()=>open('')}/>:!!panel&&<Modal visible animationType="slide" onRequestClose={()=>open('')}><SafeAreaView style={s.screen}>
 <View style={[s.row,{padding:14,justifyContent:'space-between'}]}><Label>Heads of State / AJE</Label><Button onPress={()=>open('')}>Done</Button></View>
 <ScrollView contentContainerStyle={s.pad}>
 {panel==='index'?order.map((x,j)=><Pressable style={[s.row,s.line,{flexWrap:'nowrap'}]} key={x} onPress={()=>go(j)}>{art(j,{width:80,height:95})}<View style={{flex:1}}><Label>{number(j)} · {subjects[j]}</Label><Text style={s.body}>{guide[x][0]}</Text></View></Pressable>):
 panel==='board'?<Board files={files} enter={k=>{open('');enter(k)}}/>:
 <Film film={film}/>}
 </ScrollView></SafeAreaView></Modal>}
 </View>
}

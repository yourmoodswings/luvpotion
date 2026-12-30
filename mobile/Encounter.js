import {Painting,Viewer} from './Painting'
import React,{useState} from 'react'
import {View,Text,Image,Pressable,Modal,ScrollView,Linking,Alert} from 'react-native'
import {s,Button,Label,ink,cream,pink} from './ui'
import {works} from './works'
import guide from './power/guide.json'
export const pages={0:[9],2:[10],3:[13],4:[11],5:[14,20],7:[21],8:[18],10:[12],12:[14],14:[15],15:[22],16:[17]}
const pins=[[0,15,17],[2,33,17],[3,49,17],[4,64,14],[5,89,19],[6,15,49],[7,63,41],[8,78,42],[9,88,44],[10,15,78],[11,31,87],[12,30,65],[13,48,66],[14,64,65],[15,78,68],[16,90,79]]
export function Board({enter,files}){
 return <><Text style={s.copy}>Swipe across the board. Tap a pin to open a story.</Text>
 <ScrollView horizontal><View style={{width:760,height:492}}>
 <Image source={require('./power/board.webp')} style={{width:'100%',height:'100%'}}/>
 {pins.map(([i,x,y])=><Pressable key={i} accessibilityLabel={files[i].name+' '+files[i].term} accessibilityRole="button" onPress={()=>enter(i)} style={{position:'absolute',top:y+'%',left:x+'%',marginLeft:-22,marginTop:-22,width:44,height:44,justifyContent:'flex-end',alignItems:'center'}}><Text style={{backgroundColor:pink,padding:4,borderRadius:5,color:ink,fontWeight:'700'}}>{files[i].number}</Text></Pressable>)}
 </View></ScrollView></>
}
export function Encounter({page,initialDetail=0,enlarge=false}){
 const [full,toggle]=useState(enlarge)
 const [spot,focus]=useState(initialDetail?guide[page][initialDetail]:null),[expanded,read]=useState(false),[width,measure]=useState(0)
 const [title,question,a,b,body,ratio]=guide[page]
 const w=Math.max(width*2,180*ratio),h=w/ratio
 return <View style={{gap:14}} onLayout={e=>measure(e.nativeEvent.layout.width)}>
 <Label>Art & cinema · AJE</Label><Text style={s.h}>{title}</Text>
 <View style={{width:'100%',aspectRatio:ratio}}>
 <Painting page={page} style={{width:"100%",height:"100%"}}/>
 {[a,b].map((d,j)=><Pressable key={j} accessibilityRole="button" accessibilityLabel={d[2]} onPress={()=>focus(d)} style={{position:'absolute',left:d[0]+'%',top:d[1]+'%',marginLeft:-22,marginTop:-22,width:44,height:44,alignItems:'center',justifyContent:'center'}}>
 <Text style={{textAlign:'center',width:29,height:29,lineHeight:27,borderRadius:14,overflow:'hidden',backgroundColor:spot===d?pink:ink,color:spot===d?ink:cream,borderColor:cream,borderWidth:1}}>{j+1}</Text></Pressable>)}</View>
 <Button onPress={()=>toggle(true)}>View full artwork</Button>
 {full&&<Viewer page={page} close={()=>toggle(false)}/>}
 <Text style={s.sub}>{question}</Text><View style={s.row}>{[a,b].map(d=><Button key={d[2]} active={spot===d} onPress={()=>focus(d)}>{d[2]}</Button>)}</View>
 {spot&&<><View style={{width:'100%',height:180,overflow:'hidden'}}><Painting page={page} style={{width:w,height:h,position:'absolute',left:Math.min(0,Math.max(width-w,width/2-w*spot[0]/100)),top:Math.min(0,Math.max(180-h,90-h*spot[1]/100))}}/></View><Text style={s.body}>{spot[3]}</Text></>}
 {page===11&&<Button active onPress={()=>Linking.openURL('https://youtu.be/mRHavoSlIus').catch(()=>Alert.alert('Could not open YouTube.'))}>Watch AJEfilmworks on YouTube ↗</Button>}
 {!!body&&<Button onPress={()=>read(!expanded)}>{expanded?'Close editorial':'Read AJE’s editorial'}</Button>}
 {expanded&&<><Label>Artist’s interpretation</Label><Text style={s.copy}>AJE uses satire, symbolism and imagined dialogue in this work.</Text>{body.split('\n\n').map((p,i)=><Text key={i} style={s.body}>{p.trim()}</Text>)}</>}
 </View>
}
export function Special({item,back}){
 return <><Encounter page={item}/><Button active onPress={back}>Return to the exhibition</Button></>
}

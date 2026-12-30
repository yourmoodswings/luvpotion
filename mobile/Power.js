import {Highlights} from './Store'
import {Painting} from './Painting'
import Rooms from './Rooms'
import {works} from './works'
import guide from './power/guide.json'
import {studies} from './editions'
import {Encounter,Board,pages} from './Encounter'
import React,{useState} from 'react'
import {View,Text,Image,Pressable,TextInput,ScrollView} from 'react-native'

import {s,ink,cream,lime,pink,Label,Button,Photo} from './ui'
import files from './power/archive.json'

import {exhibition,vases} from './series'
const paintings={
 tafawa:require('./power/tafawa.webp'),gowon:require('./power/gowon.webp'),
 murtala:require('./power/murtala.webp'),obansanjo:require('./power/obansanjo.webp'),
 babangida:require('./power/babangida.webp'),buhari:require('./power/buhari.webp'),
 abacha:require('./power/abacha.webp'),goodluck:require('./power/goodluck.webp')
}
const prompts=[
 'Look at the horses before you look at the rider. Which way would this country go if he let go?',
 'Balewa and Azikiwe appear in the same years. Which office would you put at the centre of an independence portrait?',
 'In January 1966, civilian rule gave way to military command. What could a uniform tell you that a face could hide?',
 'Can the same portrait hold the memory of the civil war and the hope of reconciliation?',
 'What does a reformer leave unfinished when his time in office is cut short?',
 'Remember this face. When he returns in file 13, what will have changed about how he got here?',
 'If you painted the return to civilian rule, would you start in the presidential office or at a polling station?',
 'Look for this face again in file 16. How does knowing the ending change the first encounter?',
 'How would you paint the votes that were cast on June 12, 1993, and then annulled?',
 'How much space should a few months of power occupy in a national gallery?',
 'What can an artist say about fear through a still life that a formal portrait cannot?',
 'If the work of a leader is to hand over power, what belongs in the final frame?',
 'Look back at file 06. Should two routes to power give one man two different portraits?',
 'How would you show the difference between the person who holds an office and the office itself?',
 'Where would you place the moment of concession in a portrait of a president?',
 'Compare this with file 08. What changes when a former military ruler returns through the ballot box?',
 'You have reached the open end of the archive. What would you leave unfinished for the next generation to judge?'
]
export function Cover({item,height=310}){
 if(item.study&&!item.cover)return <Image source={item.study} style={{width:"100%",height}} resizeMode="contain"/>
 if(item.slug===exhibition.slug&&item.cover===exhibition.cover)return <Image source={works[23]} resizeMode="contain" accessibilityLabel="Heads of State group portrait" style={{width:'100%',height}}/>
 if(item.slug===vases.slug&&!item.cover)return <View style={{gap:10}}><View style={{flexDirection:'row',gap:5}}>{['gowon','murtala','goodluck'].map(key=><Image key={key} source={paintings[key]} resizeMode="contain" style={{flex:1,height:164}}/>)}</View><Label>Source paintings · Vase photography pending</Label></View>
 return <Photo src={item.cover} object/>
}
export function Archive({item,push,catalog,maker,trail={seen:[]},visit}){
 const [q,find]=useState('')
 const rows=files.map((a,i)=>({...a,i})).filter(a=>[a.name,a.term,a.chapterTitle,a.title,...(pages[a.i]||[]).map(n=>guide[n][0])].join(' ').toLowerCase().includes(q.trim().toLowerCase())||(/^\d{4}$/.test(q.trim())&&Number(q)>=Number(a.term.match(/\d{4}/)?.[0])&&Number(q)<=(a.term.endsWith('present')?new Date().getFullYear():Number(a.term.match(/\d{4}/g)?.at(-1)))))
 function enter(i){visit(i);push('chapter',i)}
 return <><Rooms {...{enter,visit}}/><Label>By {item.artist}</Label><Text style={s.copy}>{item.text}</Text><Label>{trail.seen.length} of 17 files visited</Label>
 <View style={{flexDirection:'row',gap:3}}>{files.map((a,i)=><View key={a.number} style={{flex:1,height:6,backgroundColor:trail.seen.includes(i)?ink:'#dfd7c9'}}/>)}</View>
 <Button active onPress={()=>enter(trail.last??0)}>{trail.last!=null?'Resume · '+files[trail.last].name:'Begin with The Storm Rider →'}</Button>
 <View style={s.row}><Button onPress={()=>push('artist',maker)}>Meet the artist</Button></View>
 <Highlights show={item} {...{catalog,push}}/>
 <Text style={s.sub}>The investigation board</Text>
 <Board {...{enter,files}}/>
 <Button onPress={()=>push('special',16)}>Special editorial · M.K.O. Abiola</Button>
 <Text style={s.sub}>Explore all 17 files</Text>
 <TextInput style={s.input} placeholder="Find a name, title or date" placeholderTextColor="#726c61" value={q} onChangeText={find}/>
 {!rows.length&&<Text>No files match this search.</Text>}
 <View style={[s.row,{justifyContent:'space-between',alignItems:'flex-start'}]}>{rows.map(a=><Pressable key={a.number} accessibilityRole="button" onPress={()=>enter(a.i)} style={{width:'48%',gap:6,paddingBottom:14}}>
 {pages[a.i]?<Painting page={pages[a.i][0]} style={{width:"100%",height:156}}/>:<View style={{backgroundColor:a.i%2?pink:lime,height:156,justifyContent:'space-between',padding:12,borderRadius:8}}><Label>Written file</Label><Text style={[s.h,{fontSize:52,lineHeight:58}]}>{a.number}</Text></View>}
 <Label>{trail.seen.includes(a.i)?'✓ ':''}File {a.number}</Label><Text style={[s.copy,{fontWeight:'700'}]}>{a.name}</Text><Text>{a.term}</Text></Pressable>)}</View>
 <Button active onPress={()=>push('special',23)}>See the group portrait →</Button></>
}
function Related({index,openProduct}){
 const item=studies.find(a=>a.chapter===index)
 return item?<Button onPress={()=>openProduct(item)}>Shop · {item.title} →</Button>:null
}
export function Chapter({item:i,replace,back,visit,openProduct}){
 const a=files[i]
 function go(n){visit(n);replace('chapter',n)}
 return <><View style={[s.row,{justifyContent:'space-between'}]}><Label>File {a.number} / 17</Label><Button onPress={back}>All files</Button></View>
 <Text style={s.h}>{a.name}</Text><Text style={s.copy}>{a.title} · {a.term}</Text>
 {pages[i]?.map(n=><Encounter page={n} key={n}/>)}
 <Label>In context</Label><Text style={s.body}>{a.context}</Text>
 {!pages[i]&&<><Label>Curatorial interpretation</Label><Text style={s.sub}>{a.chapterTitle}</Text>
 <Text style={[s.body,{fontStyle:'italic'}]}>{a.quote}</Text>
 {a.narrative.split(/ (?=In his other|From 1957|This piece)/).map((p,j)=><Text key={j} style={s.body}>{p}</Text>)}
 </>}<View style={s.quote}><Label>Look again</Label><Text style={s.body}>{prompts[i]}</Text></View>
 {i<16?<Button active onPress={()=>go(i+1)}>Next · {files[i+1].name} →</Button>:<Button active onPress={()=>replace('special',23)}>See the group portrait →</Button>}
 <View style={s.row}>{i>0&&<Button onPress={()=>go(i-1)}>← Previous file</Button>}{[5,7,12,15].includes(i)&&<Button onPress={()=>go(({5:12,7:15,12:5,15:7})[i])}>Compare terms</Button>}</View>
 {openProduct&&<Related index={i} openProduct={openProduct}/>}</>
}

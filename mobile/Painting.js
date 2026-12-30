import React,{useState} from 'react'
import {View,Image,Modal,ScrollView,Text} from 'react-native'
import {SafeAreaView} from 'react-native-safe-area-context'
import {works} from './works'
import guide from './power/guide.json'
import {Button,s,ink,cream} from './ui'

// Source installation is 900 × 1125. Only the central painted panel belongs in the portrait viewer.
export function Painting({page,style}){
 const [box,measure]=useState({width:0,height:0})
 const r=guide[page][5],w=Math.min(box.width,box.height*r)
 return <View accessible accessibilityLabel={guide[page][0]} onLayout={e=>measure(e.nativeEvent.layout)} style={[{alignItems:'center',justifyContent:'center',overflow:'hidden'},style]}>
 {page===11?<View style={{width:w,height:w/r,overflow:'hidden'}}><Image source={works[11]} style={{position:'absolute',width:900*w/417,height:1125*w/417,left:-264*w/417,top:-90*w/417}}/></View>:<Image resizeMode="contain" source={works[page]} style={{width:'100%',height:'100%'}}/>}
 </View>
}
export function Viewer({page,close}){
 const [zoom,set]=useState(false),[box,measure]=useState({width:0,height:0})
 const r=guide[page][5],w=Math.min(box.width,box.height*r)*(zoom?2.5:1)
 return <Modal visible animationType="fade" onRequestClose={close}>
 <SafeAreaView style={{flex:1,backgroundColor:ink}}>
 <View style={[s.row,{padding:14,flexWrap:'nowrap'}]}><Text style={{color:cream,flex:1,fontWeight:'600'}}>{guide[page][0]}</Text><Button active onPress={close}>Done</Button></View>
 <View style={{flex:1}} onLayout={e=>measure(e.nativeEvent.layout)}>
 <ScrollView key={String(zoom)} style={{flex:1}} nestedScrollEnabled contentContainerStyle={{flexGrow:1,justifyContent:'center'}}>
 <ScrollView horizontal style={{height:Math.max(box.height,w/r)}} nestedScrollEnabled contentContainerStyle={{flexGrow:1,justifyContent:'center',alignItems:'center'}}><Painting page={page} style={{width:w,height:w/r}}/></ScrollView>
 </ScrollView></View>
 <View style={{alignSelf:'center',backgroundColor:cream,borderRadius:40,margin:12,overflow:"hidden"}}><Button onPress={()=>set(!zoom)}>{zoom?'Fit painting':'Zoom in ＋'}</Button></View>
 </SafeAreaView></Modal>
}

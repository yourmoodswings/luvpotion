import React from 'react'
import {Pressable,Text,View,Image,StyleSheet,Platform,Linking,Alert} from 'react-native'
import {url} from './data'
export const ink='#241c19',cream='#faf6eb',pink='#efaaca',lime='#dbef68'
export const s=StyleSheet.create({
 screen:{flex:1,backgroundColor:cream},pad:{paddingHorizontal:19,paddingBottom:65,gap:16},
 row:{flexDirection:'row',alignItems:'center',gap:8,flexWrap:'wrap'},
 line:{borderBottomWidth:StyleSheet.hairlineWidth,borderColor:'#c8bdac',paddingVertical:14},
 brand:{fontWeight:'900',fontSize:21,letterSpacing:-1,color:ink},
 h:{fontSize:43,lineHeight:45,fontWeight:'900',letterSpacing:-2.1,color:ink},
 sub:{fontSize:25,lineHeight:29,fontWeight:'800',letterSpacing:-.9,color:ink},
 copy:{fontSize:16,color:ink,lineHeight:24},
 body:{fontFamily:Platform.OS==='ios'?'Georgia':'serif',fontSize:20,lineHeight:31,color:ink},
 tag:{fontSize:11,fontWeight:'700',letterSpacing:1.45,textTransform:'uppercase',color:ink},
 input:{borderWidth:1,borderColor:'#b6ac9d',borderRadius:12,padding:14,fontSize:16,color:ink,backgroundColor:'#fffcf6'},
 pill:{minHeight:44,borderColor:'#b8aea2',borderWidth:1,borderRadius:26,paddingHorizontal:15,paddingVertical:10,justifyContent:'center',alignItems:'center'},
 cover:{width:'100%',aspectRatio:1.91,borderRadius:9},
 quote:{backgroundColor:lime,padding:20,gap:9,borderRadius:14},
 tab:{flex:1,minHeight:57,alignItems:'center',justifyContent:'center',gap:3,borderRadius:16}
})
export function Button({children,onPress,active,disabled}){
 return <Pressable accessibilityRole="button" accessibilityState={{disabled:!!disabled,selected:!!active}} disabled={disabled} onPress={onPress} style={({pressed})=>[s.pill,active&&{backgroundColor:ink,borderColor:ink},{opacity:(pressed||disabled) ? 0.6 : 1}]}><Text style={{color:active?cream:ink,fontWeight:'600',fontSize:14}}>{children}</Text></Pressable>
}
export function Photo({src,object=false}){
 if(!src)return null
 return <Image source={{uri:url(src)}} resizeMode={object?'contain':'cover'} style={[s.cover,object&&{aspectRatio:1}]}/>
}
export function open(path){Linking.openURL(url(path)).catch(()=>Alert.alert('Could not open that link.'))}
export function Label({children}){return <Text style={s.tag}>{children}</Text>}
export function Card({item,onPress,lead}){
 return <Pressable accessibilityRole="button" onPress={onPress} style={lead?{backgroundColor:pink,borderRadius:14,overflow:'hidden'}:[s.line,s.row,{flexWrap:'nowrap'}]}>
 {item.image&&<Image source={{uri:url(item.image)}} style={lead?s.cover:{width:94,height:92,borderRadius:9}}/>}
 <View style={{flex:lead?undefined:1,padding:lead?18:0,gap:7}}><Label>{item.place||item.kind||'ROOTS'}</Label><Text style={[s.sub,!lead&&{fontSize:19,lineHeight:23}]}>{item.title}</Text>{lead&&<Text style={s.copy}>Read story ↗</Text>}</View>
 </Pressable>
}

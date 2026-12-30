import React from 'react'
import {Pressable,Text,View,Image,StyleSheet} from 'react-native'
import {url} from './data'
export const ink='#241c19',cream='#faf6eb',pink='#efaaca',lime='#dbef68'
export const s=StyleSheet.create({
 screen:{flex:1,backgroundColor:cream},pad:{paddingHorizontal:19,paddingBottom:40,gap:16},
 row:{flexDirection:'row',alignItems:'center',gap:8,flexWrap:'wrap'},
 line:{borderBottomWidth:StyleSheet.hairlineWidth,borderColor:'#c8bdac',paddingVertical:14},
 brand:{fontWeight:'900',fontSize:21,letterSpacing:-1,color:ink},
 h:{fontSize:32,lineHeight:37,fontWeight:'800',letterSpacing:-1.1,color:ink},
 sub:{fontSize:23,lineHeight:28,fontWeight:'800',letterSpacing:-.9,color:ink},
 copy:{fontSize:16,color:ink,lineHeight:24},
 body:{fontSize:17,lineHeight:27,letterSpacing:.05,color:ink},
 tag:{flexShrink:1,fontSize:11,lineHeight:16,fontWeight:'700',letterSpacing:1.45,textTransform:'uppercase',color:ink},
 input:{borderWidth:1,borderColor:'#b6ac9d',borderRadius:12,padding:14,fontSize:16,color:ink,backgroundColor:'#fffcf6'},
 pill:{maxWidth:"100%",minHeight:44,borderColor:'#b8aea2',borderWidth:1,borderRadius:26,paddingHorizontal:13,paddingVertical:10,justifyContent:'center',alignItems:'center'},
 cover:{width:'100%',aspectRatio:1.91,borderRadius:9},
 quote:{backgroundColor:lime,padding:20,gap:9,borderRadius:14},
 tab:{flex:1,minWidth:0,paddingHorizontal:2,paddingVertical:4,minHeight:57,alignItems:'center',justifyContent:'center',gap:3,borderRadius:16}
})
export function Button({children,onPress,active,disabled,grow}){
 return <Pressable accessibilityRole="button" accessibilityState={{disabled:!!disabled,selected:!!active}} disabled={disabled} onPress={onPress} style={({pressed})=>[s.pill,grow&&{flexGrow:1,flexBasis:110,alignSelf:'stretch'},active&&{backgroundColor:ink,borderColor:ink},{opacity:(pressed||disabled) ? 0.6 : 1}]}><Text style={{textAlign:'center',lineHeight:19,color:active?cream:ink,fontWeight:'600',fontSize:14}}>{children}</Text></Pressable>
}
export function Photo({src,object=false}){
 if(!src)return null
 return <Image source={{uri:url(src)}} resizeMode={object?'contain':'cover'} style={[s.cover,object&&{aspectRatio:1}]}/>
}
export function Label({children}){return <Text style={s.tag}>{children}</Text>}
export function Card({item,onPress,lead}){
 return <Pressable accessibilityRole="button" onPress={onPress} style={lead?{backgroundColor:pink,borderRadius:14,overflow:'hidden'}:[s.line,s.row,{flexWrap:'nowrap'}]}>
 {item.image&&<Image source={{uri:url(item.image)}} style={lead?s.cover:{width:110,height:85,borderRadius:9}}/>}
 <View style={{flex:lead?undefined:1,padding:lead?18:0,gap:7}}><Label>{item.place||item.kind||'ROOTS'}</Label><Text style={[s.sub,!lead&&{fontSize:18,lineHeight:23,letterSpacing:-.45,fontWeight:'700'}]}>{item.title}</Text>{lead&&<Text style={s.copy}>Read story →</Text>}</View>
 </Pressable>
}

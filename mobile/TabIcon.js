import React from 'react'
import Svg,{Path,Circle} from 'react-native-svg'
import marks from './marks.json'

export default function TabIcon({name,selected,dot}){
 const mark=marks[name]
 const accent=selected?'#f381ae':'#f3b6cd'
 return <Svg width={28} height={28} viewBox="0 0 32 32" accessible={false}>
  <Path d={mark.fill} fill={accent}/>
  <Path d={mark.line} fill="none" stroke="#241c19" strokeWidth={2.15} strokeLinecap="round" strokeLinejoin="round"/>
  {!dot&&<Path d={mark.solid} fill="#241c19"/>}
  {dot&&<Circle cx={26} cy={6} r={4.5} stroke={selected?'#dbef68':'#faf6eb'} strokeWidth={1.8} fill="#cf174e"/>}
 </Svg>
}

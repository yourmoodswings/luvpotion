import React from 'react'
import {View,Image} from 'react-native'
import Svg,{Defs,ClipPath,Path,Image as ObjectImage} from 'react-native-svg'
import {url} from './data'

// Paths use normalized coordinates in each original photograph. The product's physical proportions stay intact.
const shapes=[
 [1240,813,'M81 11 Q92 24 103 11 L126 31 155 90 133 110 133 194 52 194 52 110 31 90 60 30Z'],
 [1240,813,'M84 32H116V52Q125 52 127 65L148 165 139 171 131 151 125 173 Q100 167 71 172L65 151 57 171 49 164 74 61Q76 53 84 52Z'],
 [858,1300,'M57 30L80 27 84 38Q135 33 141 45L186 130Q188 149 160 161Q103 181 72 162L25 70Q23 55 58 45Z'],
 [806,1300,'M87 46H110L106 62Q113 63 107 70Q135 72 146 83V159Q101 184 50 159V84Q63 73 90 70L92 62Z'],
 [849,1300,'M100 40L124 42 116 60 116 65C178 71 171 146 96 148C16 145 11 72 95 65Z'],
 [845,1300,'M92 2H111L108 25Q117 30 108 36H149Q171 36 171 52V161Q171 176 152 176H52Q31 176 31 160V52Q31 37 53 37H94Q85 29 94 25Z'],
 [958,1300,'M16 85A75 57 0 1 0 166 85A75 57 0 1 0 16 85Z'],
 [627,1300,'M11 94Q70 85 156 93Q165 183 87 184Q13 186 11 94Z'],
 [858,1300,'M18 98A84 56 0 1 0 186 98A84 56 0 1 0 18 98Z'],
 [859,1300,'M99 33L116 37 125 50Q130 34 150 29L151 23 158 23 160 29Q185 30 182 46L192 70Q181 94 134 80L120 57Z M17 130A78 39 0 1 0 173 130A78 39 0 1 0 17 130Z'],
 [1240,828,'M114 14L123 22 123 38Q159 42 174 80Q193 72 178 93L166 106Q163 184 115 193Q59 192 62 116Q41 103 45 89L56 83Q60 52 107 38Z'],
 [1239,1191,'M95 27Q106 17 115 28L111 38Q161 48 174 86Q198 70 196 92L168 112Q163 182 105 180Q46 180 42 117Q5 111 9 93Q11 78 36 89Q49 52 97 39Z']
]
export function ObjectPhoto({item,height=190}){
 const clip='item'+React.useId().replace(/[^a-zA-Z0-9]/g,'')
 if(!item.study){
 const src=item.slug==='metavase-flower-vase'?'/assets/ika/front-cutout-v1.png':item.cover
 return src?<Image accessibilityLabel={item.title} source={{uri:src.startsWith('data:')?src:url(src)}} resizeMode="contain" style={{width:'100%',height}}/>:null
 }
 const index=Number(item.slug.slice(4)),[w,h,d]=shapes[index]
 const crop=[[30,4,125,196],[44,27,112,153],[22,23,168,153],[44,42,108,134],[24,37,143,117],[26,0,149,180],[12,23,158,124],[5,85,158,104],[12,38,178,122],[14,18,183,159],[40,10,149,187],[4,14,196,173]][index]
 return <View style={{height}} accessible accessibilityLabel={item.title}>
 <Svg width="100%" height="100%" viewBox={crop.map((v,j)=>v*(j%2?h:w)/200).join(' ')}>
 <Defs><ClipPath id={clip}><Path transform={'scale('+w/200+' '+h/200+')'} d={d}/></ClipPath></Defs>
 <ObjectImage href={item.study} width={w} height={h} clipPath={'url(#'+clip+')'}/>
 </Svg></View>
}

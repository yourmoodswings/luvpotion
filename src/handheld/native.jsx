import React from 'react'
import {View} from 'react-native-web'
export * from 'react-native-web'
export const SafeAreaProvider=React.Fragment
export const SafeAreaView=({style,children})=><View style={[style,{paddingTop:'env(safe-area-inset-top)',paddingBottom:'env(safe-area-inset-bottom)',paddingLeft:'env(safe-area-inset-left)',paddingRight:'env(safe-area-inset-right)'}]}>{children}</View>
export function useSafeAreaInsets(){
 const style=getComputedStyle(document.getElementById('root').firstElementChild)
 return {top:parseFloat(style.paddingTop)||0,bottom:parseFloat(style.paddingBottom)||0}
}
export const BackHandler={addEventListener(_,handler){
 const onKey=e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))handler()}
 window.addEventListener('keydown',onKey)
 return {remove(){window.removeEventListener('keydown',onKey)}}
}}
export const Alert={alert(title,detail,actions){
 const message=[title,detail].filter(Boolean).join('\n\n')
 const box=document.createElement('dialog')
 const copy=document.createElement('p')
 copy.textContent=message
 box.append(copy)
 for(const option of actions?.length?actions:[{text:'OK'}]){
  const button=document.createElement('button')
  button.textContent=option.text
  button.onclick=()=>{box.close();option.onPress?.()}
  box.append(button)
 }
 box.onclose=()=>box.remove()
 document.body.append(box)
 box.showModal()
}}
export const Share={async share({url,message}){
 const link=url||message
 if(navigator.share)return navigator.share({url:link}).catch(e=>{if(e.name!=='AbortError')throw e})
 await navigator.clipboard.writeText(link)
 window.alert('Link copied')
}}

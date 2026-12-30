import {useEffect,useRef,useState} from 'react'
import {Alert} from 'react-native'
import * as Secure from 'expo-secure-store'
const empty={watch:[],trail:{seen:[]}}
export function update(state,action){
 if(action.slug){
  const watch=state.watch.includes(action.slug)?state.watch.filter(x=>x!==action.slug):[...state.watch,action.slug]
  return {...state,watch}
 }
 const last=action.index
 return {...state,trail:{last,seen:[...new Set([...state.trail.seen,last])]}}
}
export function useCabinet(scope){
 const key='cabinet-v1-'+scope
 const [session,set]=useState(null),queue=useRef(Promise.resolve())
 useEffect(()=>{
  let current=true
  queue.current=queue.current.then(async()=>{
   const value=await Secure.getItemAsync(key)
   if(current)set({key,data:value?JSON.parse(value):empty})
  }).catch(()=>{if(current)Alert.alert('Unable to open your saved collection.')})
  return()=>{current=false}
 },[key])
 function change(action){
  queue.current=queue.current.then(async()=>{
   const value=await Secure.getItemAsync(key)
   const data=update(value?JSON.parse(value):empty,action)
   await Secure.setItemAsync(key,JSON.stringify(data))
   set(prev=>prev?.key===key?{key,data}:prev)
  }).catch(()=>Alert.alert('Could not save on this device.'))
 }
 return {...(session?.key===key?session.data:empty),visit:index=>change({index}),toggleWatch:slug=>change({slug})}
}

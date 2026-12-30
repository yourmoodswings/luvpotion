import React,{useState,useEffect} from 'react'
export const setAudioModeAsync=async()=>{}
export function useAudioPlayer(){
 const [player]=useState(()=>new Audio())
 useEffect(()=>()=>{player.pause();player.removeAttribute('src');player.load()},[player])
 player.replace=({uri})=>{player.src=uri}
 player.seekTo=t=>{player.currentTime=t}
 return player
}
export function useAudioPlayerStatus(player){
 const [state,set]=useState({})
 useEffect(()=>{
  const events=['timeupdate','playing','pause','ended','loadedmetadata','error']
  const update=()=>set({playing:!player.paused,didJustFinish:player.ended,isLoaded:player.readyState>=1,currentTime:player.currentTime,duration:player.duration})
  events.forEach(e=>player.addEventListener(e,update))
  return ()=>events.forEach(e=>player.removeEventListener(e,update))
 },[player])
 return state
}
export function useVideoPlayer(source){
 const [status,set]=useState('loading')
 return {source,status,set}
}
export function VideoView({player,style}){
 return <video playsInline controls autoPlay style={{width:style.width,aspectRatio:'9 / 16',maxWidth:'100%'}} src={player.source} onError={()=>player.set('error')}/>
}

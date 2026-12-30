import React from 'react'
import {createRoot} from 'react-dom/client'
window.addEventListener('online',()=>document.dispatchEvent(new Event('visibilitychange')))
export const registerRootComponent=App=>createRoot(document.getElementById('root')).render(<App/>)
export const getItemAsync=async key=>localStorage.getItem(key)
export const setItemAsync=async (key,value)=>localStorage.setItem(key,value)
export const deleteItemAsync=async key=>localStorage.removeItem(key)
export const randomUUID=()=>crypto.randomUUID()
export const setStringAsync=text=>navigator.clipboard.writeText(text)
export const canPush=false,onNotice=()=>()=>{}
export async function enable(){throw Error('Use in-app alerts')}
export async function disable(){}
export function useEvent(player){return {status:player.status}}

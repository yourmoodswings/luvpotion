import Constants from 'expo-constants'
import {Platform} from 'react-native'
import * as Secure from 'expo-secure-store'
import {db,get} from './data'

const projectId=Constants.easConfig?.projectId||Constants.expoConfig?.extra?.eas?.projectId
const standalone=Constants.expoConfig?.extra?.pushEnabled===true&&Constants.executionEnvironment!=='storeClient'&&!!projectId
export async function enable(uid){
 if(!standalone)throw Error('The preview has in-app activity. Push alerts need the signed LUVPOTION app.')
 const N=require('expo-notifications')
 if(Platform.OS==='android')await N.setNotificationChannelAsync('roots',{name:'ROOTS',importance:N.AndroidImportance.DEFAULT})
 if(!(await N.requestPermissionsAsync()).granted)throw Error('Allow notifications in your phone settings first.')
 const token=(await N.getExpoPushTokenAsync({projectId})).data
 await get(db.rpc('lp_device',{device:token,enabled:true}))
 await Secure.setItemAsync('push-'+uid,token)
}
export async function disable(uid){
 const token=await Secure.getItemAsync('push-'+uid)
 if(token)await get(db.rpc('lp_device',{device:token,enabled:false}))
 await Secure.deleteItemAsync('push-'+uid)
}
export function onNotice(open){
 if(!standalone)return ()=>{}
 const N=require('expo-notifications')
 N.setNotificationHandler({handleNotification:async()=>({shouldShowBanner:true,shouldShowList:true,shouldPlaySound:false,shouldSetBadge:false})})
 const handle=r=>{const slug=r?.notification?.request.content.data?.piece;if(typeof slug==='string')open(slug)}
 handle(N.getLastNotificationResponse())
 const listener=N.addNotificationResponseReceivedListener(handle)
 return ()=>listener.remove()
}

export const canPush=standalone

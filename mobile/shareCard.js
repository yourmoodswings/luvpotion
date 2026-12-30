import * as Sharing from 'expo-sharing'
import {File,Paths} from 'expo-file-system'
import {captureRef} from 'react-native-view-shot'
export async function shareCard({card,id,format,ratio,ref}){
   if(!await Sharing.isAvailableAsync())throw Error()
   let uri
   if(card){
    const file=new File(Paths.cache,'luvpotion-'+id+'-'+format+'.png')
    if(!file.exists||!file.size)await File.downloadFileAsync(card,file,{idempotent:true})
    uri=file.uri
   }else uri=await captureRef(ref,{format:'png',width:1080,height:Math.round(1080/ratio)})
   await Sharing.shareAsync(uri,{mimeType:'image/png',UTI:'public.png',dialogTitle:'Share ROOTS artwork'})
}

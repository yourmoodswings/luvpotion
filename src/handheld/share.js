import {toBlob} from 'html-to-image'
export async function shareCard({card,id,format,ratio,ref}){
 const node=ref.current
 const blob=card?await (await fetch(card)).blob():await toBlob(node,{pixelRatio:1080/node.offsetWidth})
 if(!blob?.type.startsWith('image/'))throw Error('No image')
 const file=new File([blob],'luvpotion-'+id+'-'+format+'.png',{type:blob.type})
 if(navigator.canShare?.({files:[file]})){
  try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}
 }
 const link=document.createElement('a')
 link.href=URL.createObjectURL(file);link.download=file.name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}

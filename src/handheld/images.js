export const SaveFormat={JPEG:'jpeg'}
export async function launchImageLibraryAsync(){
 const picker=document.createElement('input')
 picker.type='file';picker.accept='image/*'
 const file=await new Promise(resolve=>{
  picker.onchange=()=>resolve(picker.files[0]);picker.oncancel=()=>resolve(null);picker.click()
 })
 if(!file)return {canceled:true}
 const uri=URL.createObjectURL(file)
 const image=new Image();image.src=uri;await image.decode()
 return {assets:[{uri,width:image.naturalWidth,height:image.naturalHeight}]}
}
export const ImageManipulator={manipulate(uri){
 let limit={}
 return {resize(value){limit=value},async renderAsync(){
  const image=new Image();image.src=uri;await image.decode()
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,(limit.width||Infinity)/image.width,(limit.height||Infinity)/image.height)
  canvas.width=image.width*scale;canvas.height=image.height*scale
  const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0,canvas.width,canvas.height)
  URL.revokeObjectURL(uri)
  return {saveAsync:async({compress})=>({uri:canvas.toDataURL('image/jpeg',compress)})}
 }}
}}

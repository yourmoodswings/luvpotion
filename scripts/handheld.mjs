import {build} from 'esbuild'
import {resolve,basename} from 'node:path'
import {readFileSync} from 'node:fs'

// Compile the same entry, screens, content and icons as the installed Expo app.
export async function handheld(ctx){
 const adapters={
  'react-native':'native.jsx','react-native-svg':'svg.jsx','react-native-safe-area-context':'native.jsx',
  'expo':'runtime.jsx','expo-crypto':'runtime.jsx','expo-secure-store':'runtime.jsx',
  'expo-clipboard':'runtime.jsx','expo-audio':'media.jsx','expo-video':'media.jsx',
  'expo-image-picker':'images.js','expo-image-manipulator':'images.js',
  './shareCard':'share.js','./notifications':'runtime.jsx','react-native-url-polyfill/auto':'runtime.jsx'
 }
 const assets=[]
 const out=await build({entryPoints:['mobile/index.js'],bundle:true,write:false,format:'esm',minify:true,
  outdir:'handheld',entryNames:'mobile-[hash]',assetNames:'[name]-[hash]',publicPath:'/handheld/',
  define:{'process.env.NODE_ENV':'"production"',__DEV__:'false'},jsx:'automatic',
  alias:{react:resolve('node_modules/react'),'react-dom':resolve('node_modules/react-dom'),'@supabase/supabase-js':resolve('node_modules/@supabase/supabase-js')},
  loader:{'.js':'jsx','.webp':'file','.png':'file'},plugins:[{name:'browser-bindings',setup(b){
   b.onResolve({filter:/.*/},({path,importer})=>{
    if(!importer.includes('mobile'))return
    if(Object.hasOwn(adapters,path))return {path:resolve('src/handheld',adapters[path])}
    if(path==='./library.json')return {path:resolve('src/handheld/library.js')}
    if(path.endsWith('storm-vertical.mp4'))return {path:'film',namespace:'static-film'}
   })
   b.onLoad({filter:/.*/,namespace:'static-film'},()=>({contents:"module.exports='/power-room/storm-vertical.mp4'"}))
  }}]})
 let entry
 for(const file of out.outputFiles){
  const key='handheld/'+basename(file.path)
  ctx.emitFile({type:'asset',fileName:key,source:file.contents})
  if(key.endsWith('.js'))entry='/'+key
  if(key.endsWith('.js')||key.includes('/icon-')||key.includes('/art-23-'))assets.push('/'+key)
 }
 if(!entry)throw Error('Mobile entry missing')
 const html=readFileSync('src/handheld/shell.html','utf8').replace('MOBILE_ENTRY',entry)
 ctx.emitFile({type:'asset',fileName:'app/mobile/index.html',source:html})
 return ['/app/mobile/',...assets]
}

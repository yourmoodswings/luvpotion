import {handheld} from './handheld.mjs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
export function pocketWorker(){
 return {...compactIndex,name:'pocket-worker',generateBundle:{order:'post',async handler(_,bundle){
  const appFiles=await handheld(this)
  const files=new Set(['/index.html'])
  function include(name){
   if(files.has('/'+name))return
   files.add('/'+name)
   const chunk=bundle[name]
   for(const dep of chunk?.imports||[])include(dep)
   for(const css of chunk?.viteMetadata?.importedCss||[])files.add('/'+css)
  }
  for(const [name,item] of Object.entries(bundle))if(item.isEntry||item.name==='Pocket')include(name)
  files.delete('/index.html')
  const list=JSON.stringify([...files,...appFiles])
  const source=readFileSync('scripts/pocket-worker.js','utf8').replace('__FILES__',list)
  this.emitFile({type:'asset',fileName:'sw.js',source:source.replace('__VERSION__',createHash('sha256').update(source).digest('hex').slice(0,16))})
 }}}
}
import {catalogue} from '../src/seo.mjs'
const compactIndex={
 resolveId(id){if(id==='virtual:pocket-index')return '\0'+id},
 load(id){
  if(id!=='\0virtual:pocket-index')return
  const read=(name)=>{
   const path='src/roots/'+name+'.json'
   this.addWatchFile(resolve(path))
   return JSON.parse(readFileSync(path,'utf8').replace(/^\uFEFF/,''))
  }
  const editorial=read('editorial')
  const stories=['school','first','library','more','power'].flatMap(read)
  return 'export default '+JSON.stringify(catalogue(stories.map(s=>({...s,...editorial[s.id]}))))
 }
}


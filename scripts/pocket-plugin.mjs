import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
export function pocketWorker(){
 return {name:'pocket-worker',generateBundle:{order:'post',handler(_,bundle){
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
  const list=JSON.stringify([...files])
  const source=readFileSync('scripts/pocket-worker.js','utf8').replace('__FILES__',list)
  this.emitFile({type:'asset',fileName:'sw.js',source:source.replace('__VERSION__',createHash('sha256').update(source).digest('hex').slice(0,16))})
 }}}
}

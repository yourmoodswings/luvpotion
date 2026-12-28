import {build} from 'vite'
import {randomBytes} from 'node:crypto'
import {createApp} from '../server/app.mjs'
import {existsSync,mkdirSync,readdirSync,linkSync} from 'node:fs'
import {join} from 'node:path'
process.env.VITE_SHARED_BACKEND='true'
await build({build:{copyPublicDir:false},logLevel:'error'})
function assets(src,out){
 mkdirSync(out,{recursive:true})
 for(const item of readdirSync(src,{withFileTypes:true})){
  const from=join(src,item.name),to=join(out,item.name)
  if(item.isDirectory())assets(from,to)
  else if(item.isFile()&&!existsSync(to))linkSync(from,to)
 }
}
assets('public','dist')
const port=Number(process.env.PORT||3051)
const {server}=createApp({production:false,dataDir:'.data/preview-platform',password:process.env.ADMIN_PASSWORD||randomBytes(32).toString('hex'),origin:'http://127.0.0.1:'+port})
server.listen(port,'127.0.0.1',()=>console.log('Ready on '+port))



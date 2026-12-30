import {build} from 'esbuild'
import {writeFileSync} from 'node:fs'
const out=await build({entryPoints:['../src/roots/originals.js'],bundle:true,format:'esm',write:false})
const {stories}=await import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].contents).toString('base64'))
writeFileSync('library.json',JSON.stringify(stories))
console.log(stories.length,stories.filter(s=>!s.body?.length).map(s=>s.id))

import {buildPages} from './search-pages.mjs'
import {readFileSync,existsSync,statSync} from 'node:fs'
import {loadEnv} from 'vite'

const escapeHtml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export default function rootsPreview(){
 let base
 return {
  name:'luvpotion-roots-preview',
  configResolved(config){
   const env=loadEnv(config.mode,config.root,['VITE_SITE_URL','APP_ORIGIN','RENDER_EXTERNAL_URL'])
   base=new URL(env.VITE_SITE_URL||'https://luvpotion.art').origin
  },
  generateBundle: {order:'post',handler(_,bundle){
   const html=String(bundle['index.html'].source)
   const data=name=>JSON.parse(readFileSync('src/roots/'+name+'.json','utf8').replace(/^\uFEFF/,''))
   const meta=data('editorial')
   const podcast=base+'/roots/podcast/'
   const items=[['linkup','A voice note in 1979',2,169],['school','Who spoke for the child?',1,179]].map(([id,title,num,duration])=>{
    const size=statSync('public/roots/podcast/'+id+'.mp3').size
    return `<item><title>${title}</title><description>${escapeHtml(meta[id].description)} Scripted with three synthetic voices.</description>
    <link>${base}/roots/${id}</link><guid isPermaLink="false">luvpotion-roots-${id}</guid>
    <itunes:episode>${num}</itunes:episode><itunes:duration>${duration}</itunes:duration>
    <itunes:image href="${podcast}${id}-cover.jpg"/><enclosure url="${podcast}${id}.mp3" length="${size}" type="audio/mpeg"/></item>`
   }).join('')
   this.emitFile({type:'asset',fileName:'roots/podcast/feed.xml',source:`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel>
<title>LUVPOTION Roots</title><link>${base}/roots/listen</link><language>en-ng</language>
<description>Nigerian history told through the everyday questions we still ask. Three synthetic voices in scripted conversation.</description>
<itunes:author>LUVPOTION</itunes:author><itunes:category text="History"/><itunes:explicit>false</itunes:explicit>
<itunes:image href="${podcast}roots-cover.jpg"/>${items}</channel></rss>`})
   const stories=['school','first','more','power','library'].flatMap(data).map(s=>({...s,...meta[s.id]}))
   for(const story of stories){
    const {id,title}=story
    const {description,why,caption}=story.reading?story:meta[id]
    if(!why||!description||!caption||!story.hook) this.error('Incomplete Roots story: '+id)
    for(const f of ['-link.jpg','-post.png','-story.png',...(id==='benin'||story.video||story.reading?[]:['-reel.mp4'])]){
     if(!existsSync('public/roots/share/'+id+f)) this.error('Missing Roots share asset: '+id+f)
    }
   }
   buildPages(this,bundle,html,base,stories,escapeHtml)
  }}
 }
}

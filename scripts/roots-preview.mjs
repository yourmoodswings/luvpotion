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
   this.emitFile({type:'asset',fileName:'roots/index.html',source:html.replace(/<title>.*?<\/title>/,'<title>Roots · Nigerian stories · LUVPOTION</title>')})
   for(const story of ['school','first','more','power','library'].flatMap(data)){
    const {id,title}=story
    const {description,why,caption}=story.reading?story:meta[id]
    if(!why||!description||!caption||!story.hook) this.error('Incomplete Roots story: '+id)
    for(const f of ['-link.jpg','-post.png','-story.png',...(id==='benin'||story.video||story.reading?[]:['-reel.mp4'])]){
     if(!existsSync('public/roots/share/'+id+f)) this.error('Missing Roots share asset: '+id+f)
    }
    const url=base+'/roots/'+id+'/'
    const image=base+'/roots/share/'+id+'-link.jpg'
    const og={'og:site_name':'LUVPOTION','og:type':'article','og:url':url,'og:title':title,'og:description':description,'og:image':image,'og:image:width':'1200','og:image:height':'630','og:image:alt':title+' · LUVPOTION Roots'}
    const tags={description,'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':image}
    const markup='<title>'+escapeHtml(title)+' · LUVPOTION Roots</title>\n<link rel="canonical" href="'+escapeHtml(url)+'">\n'+[...Object.entries(og).map(([k,v])=>'<meta property="'+k+'" content="'+escapeHtml(v)+'">'),...Object.entries(tags).map(([k,v])=>'<meta name="'+k+'" content="'+escapeHtml(v)+'">')].join('\n')
    const article='<article><h1>'+escapeHtml(title)+'</h1><p>'+escapeHtml(story.hook)+'</p>'+story.body.map((p,i)=>(story.heads?.[i]?'<h2>'+escapeHtml(story.heads[i])+'</h2>':'')+'<p>'+escapeHtml(p)+'</p>').join('')+'</article>'
    const source=html.replace(/<meta name="description"[^>]*>/,'').replace(/<title>.*?<\/title>/,()=>markup).replace('<div id="root"></div>',()=>'<div id="root">'+article+'</div>')
    for(const suffix of ['.html','/index.html'])this.emitFile({type:'asset',fileName:'roots/'+id+suffix,source})
   }
  }}
 }
}


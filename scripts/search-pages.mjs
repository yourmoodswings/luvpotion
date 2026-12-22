import {catalogue,metadata} from '../src/seo.mjs'
export function buildPages(ctx,bundle,html,base,stories,esc){
 const entries=catalogue(stories)
 const emit=(fileName,source)=>ctx.emitFile({type:'asset',fileName,source})
 const paths=Object.keys(entries)
 const links=list=>list.map(p=>'<li><a href="'+p+'">'+esc(entries[p][4]||entries[p][0].split(' | ')[0])+'</a></li>').join('')
 const nav='<nav><ul>'+links(paths.filter(p=>!entries[p][3]))+'</ul></nav>'
 emit('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
 emit('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'\n<url><loc>'+esc(base+p)+'</loc></url>').join('')+'\n</urlset>')
 for(const path of paths){
  const {title,url,og,tags,schema}=metadata(base,path,entries[path])
  const meta=(attr,obj)=>Object.entries(obj).map(([k,v])=>'<meta data-page '+attr+'="'+k+'" content="'+esc(v)+'">').join('\n')
  const head=['<title>'+esc(title)+'</title>','<link data-page rel="canonical" href="'+esc(url)+'">',meta('name',tags),meta('property',og),'<script data-page type="application/ld+json">'+schema+'</script>'].join('\n')
  const s=stories.find(s=>s.id===entries[path][3])
  let body='<h1>'+esc(title.split(' | ')[0])+'</h1><p>'+esc(tags.description)+'</p>'
  if(path==='/roots/'||path==='/')body+='<h2>Explore ROOTS</h2><ul>'+links(paths.filter(p=>entries[p][3]))+'</ul>'
  if(s)body='<article><h1>'+esc(s.title)+'</h1><p>'+esc(s.hook)+'</p>'+s.body.map((p,i)=>(s.heads?.[i]?'<h2>'+esc(s.heads[i])+'</h2>':'')+'<p>'+esc(p)+'</p>').join('')+'</article>'
  const source=html.replace(/<meta name="description"[^>]*>/,'').replace(/<title>.*?<\/title>/,()=>head).replace('<div id="root"></div>',()=>'<div id="root"><main>'+body+'</main>'+nav+'</div>')
  if(path==='/')bundle['index.html'].source=source
  else emit(path.slice(1)+'index.html',source)
  if(s)emit('roots/'+s.id+'.html',source)
 }
}

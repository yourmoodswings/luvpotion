const pages = {
 '/app/':['LUVPOTION','Download the Android APK or add LUVPOTION to your iPhone Home Screen. Explore exhibitions, shop art and read ROOTS.','CollectionPage'],
 '/':['LUVPOTION | Nigerian & African History Through Art','Explore African history through art, archival photographs and short films. Read ROOTS, meet Nigerian artists and discover exhibitions and collectible objects.','WebPage'],
 '/roots/':['ROOTS | Nigerian and African history stories | LUVPOTION','Read stories about African people, music, art and everyday life. Explore archival sources, short films and editions for young readers.','CollectionPage'],
 '/roots/listen/':['ROOTS podcast | LUVPOTION','Listen to stories of Nigerian radio, education and everyday life from the ROOTS archive.','CollectionPage'],
 '/about/':['About LUVPOTION','Discover how LUVPOTION brings Nigerian and African history to a new generation through art, storytelling and exhibitions.','AboutPage'],
 '/ika/':['IKA by Anietie James Ekiko | LUVPOTION','See how a towel and cement become a sculptural surface for stories in IKA by Anietie James Ekiko and collaborating artists.'],
 '/artists/':['Artists | LUVPOTION','Meet the artists behind LUVPOTION exhibitions and explore their work and creative practice.','CollectionPage'],
 '/exhibitions/':['Art exhibitions | LUVPOTION','Explore LUVPOTION exhibitions and the stories behind the art on display.','CollectionPage'],
 '/exhibitions/heads-of-state/':['Heads of State | LUVPOTION','Explore ten paintings by Anietie James Ekiko, the investigation board and The Storm Rider.'],
 '/exhibitions/metavase/':['Metavase exhibition | LUVPOTION','Visit the Metavase digital exhibition and explore the collection at LUVPOTION.'],
 '/drops/':['Art shop | LUVPOTION','Discover collectible objects, art and artist merchandise from LUVPOTION.','CollectionPage'],
 '/auctions/':['Art auctions | LUVPOTION','Explore the LUVPOTION auction room for art and collectible objects.']
}
export function catalogue(stories){
 return {...pages,...Object.fromEntries(stories.map(s=>['/roots/'+s.id+'/',[s.title+' | LUVPOTION ROOTS',s.description,'Article',s.id,s.title]]))}
}
export function metadata(base,path,[title,description,type='WebPage',id,headline]){
 const url=base+path, image=base+(id==='ankara'?'/roots/ankara-horse.webp':id?'/roots/share/'+id+'-link.jpg':'/luvpotion-social.png')
 const org={'@type':'Organization','@id':base+'/#brand',name:'LUVPOTION',alternateName:'Luv Potion',url:base+'/',logo:base+'/luvpotion-logo.png',sameAs:['https://www.instagram.com/luvpotion.art/','https://www.tiktok.com/@luvpotion.art','https://www.youtube.com/@LUVPOTIONART','https://x.com/luvpotionart','https://www.facebook.com/61581083372363/']}
 const publisher={'@id':org['@id']}
 const site={'@type':'WebSite','@id':base+'/#website',url:base+'/',name:'LUVPOTION',publisher}
 const page={'@type':type,'@id':url+'#page',url,name:title,description,image,inLanguage:'en',publisher,isPartOf:{'@id':site['@id']}}
 if(id) Object.assign(page,{headline,author:publisher,mainEntityOfPage:url,articleSection:'ROOTS'})
 const graph=[org,site,page]
 if(path!=='/'){
  const trail=[['LUVPOTION','/']]
  if(id||path==='/roots/listen/')trail.push(['ROOTS','/roots/'])
  if(path==='/exhibitions/metavase/')trail.push(['Exhibitions','/exhibitions/'])
  trail.push([headline||title.split(' | ')[0],path])
  graph.push({'@type':'BreadcrumbList',itemListElement:trail.map(([name,p],i)=>({'@type':'ListItem',position:i+1,name,item:base+p}))})
 }
 return {title,url,og:{'og:site_name':'LUVPOTION','og:type':id?'article':'website','og:url':url,'og:title':headline||title,'og:description':description,'og:image':image,'og:image:alt':headline||'LUVPOTION · African history through art',...(id?{'og:image:width':'1200','og:image:height':'630'}:{})},
 tags:{description,'twitter:card':'summary_large_image','twitter:title':headline||title,'twitter:description':description,'twitter:image':image,robots:'index,follow,max-image-preview:large'},
 schema:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}
}


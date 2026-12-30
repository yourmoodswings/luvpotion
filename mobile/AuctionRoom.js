import React,{useState,useEffect} from 'react'
import {Text,View,Pressable,TextInput} from 'react-native'
import {Button,Label,Photo,s,ink,cream,lime} from './ui'

export function phase(lot,now){
 if(lot.stage==='Withdrawn')return null
 const end=Date.parse(lot.end),start=Date.parse(lot.start)
 if(lot.stage==='Closed'||now>=end)return 'Closed'
 if(lot.stage==='Scheduled'&&end>start&&start>now)return 'Upcoming'
 return 'Preview'
}
const money=a=>Number(a.price)>0?'₦'+Number(a.price).toLocaleString('en-NG'):'Pending'
function useClock(){
 const [time,set]=useState(Date.now)
 useEffect(()=>{const timer=setInterval(()=>set(Date.now()),1000);return()=>clearInterval(timer)},[])
 return time
}
function countdown(ms){
 const seconds=Math.max(0,Math.ceil(ms/1000))
 return [Math.floor(seconds/86400)+'d',Math.floor(seconds/3600)%24+'h',Math.floor(seconds/60)%60+'m',seconds%60+'s'].join(' ')
}
export function Auctions({catalog,push,watch=[],item}){
 const now=useClock(),[tab,choose]=useState(item?.filter||'All'),[q,find]=useState('')
 const lots=(catalog?.auctions||[]).filter(a=>phase(a,now))
 const list=lots.filter(a=>(tab==='All'||(tab==='Watching'?watch.includes(a.slug):phase(a,now)===tab))&&[a.title,a.artist,a.slug].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 .sort((a,b)=>Number(phase(a,now)==='Closed')-Number(phase(b,now)==='Closed')||Date.parse(a.start)-Date.parse(b.start))
 return <>
 <View style={{padding:20,borderRadius:18,gap:12,backgroundColor:ink}}>
 <Text style={[s.tag,{color:lime}]}>LUVPOTION</Text>
 <Text style={[s.h,{color:cream}]}>The collector’s room</Text>
 <Text style={[s.copy,{color:cream}]}>{lots.length?'Watch a lot to save its price and dates on this device. Bidding is currently closed.':'The next sale is being prepared. Opening prices and dates will appear here.'}</Text>
 </View>
 {!!lots.length&&<><TextInput style={s.input} value={q} onChangeText={find} placeholder="Search lots or artists" placeholderTextColor="#756759"/>
 <View style={s.row}>{['All','Upcoming','Preview','Closed','Watching'].map(t=><Button key={t} active={tab===t} onPress={()=>choose(t)}>{t}</Button>)}</View></>}
 {!catalog?<Text>Loading lots…</Text>:!lots.length?<View style={{gap:12}}>
 <Label>Between sales</Label><Text style={s.body}>Discover the artists and their work.</Text>
 {catalog.shows.map(a=><Button key={a.path} onPress={()=>push('show',a)}>Visit {a.title} →</Button>)}
 </View>:!list.length?<Text style={s.copy}>{tab==='Watching'&&!q?'Open a lot and tap Watch lot to save it here.':'No lots match this view.'}</Text>:null}
 {list.map(a=><Pressable accessibilityRole="button" key={a.slug} style={[s.line,{gap:10}]} onPress={()=>push('lot',a)}>
 <Photo src={a.cover} object/><Label>{phase(a,now)} {watch.includes(a.slug)?' · Watching':''}</Label>
 <Text style={s.sub}>{a.title} →</Text><Text style={s.copy}>{a.artist}</Text>
 <Text>Opening price · {money(a)}</Text>{phase(a,now)==='Upcoming'&&<Text>Starts in {countdown(Date.parse(a.start)-now)}</Text>}</Pressable>)}
 </>
}
export function Lot({catalog,item,watch=[],toggleWatch}){
 const a=catalog?.auctions.find(x=>x.slug===item.slug),now=useClock()
 if(!a||!phase(a,now))return <Text style={s.body}>This lot is no longer on view.</Text>
 const saved=watch.includes(a.slug),state=phase(a,now)
 return <><Label>Lot   /   {a.slug}   ·   {state}</Label><Text style={s.h}>{a.title}</Text>
 <Text style={s.copy}>{a.artist}</Text><Photo src={a.cover} object/>
 <View style={s.quote}><Label>Opening price</Label><Text style={s.h}>{money(a)}</Text>
 {state==='Upcoming'&&<Text style={s.copy}>Starts in {countdown(Date.parse(a.start)-now)}</Text>}
 {['start','end'].filter(k=>Number.isFinite(Date.parse(a[k]))).map(k=><Text key={k}>{k==='start'?'Start':'End'} · {new Date(a[k]).toLocaleString()}</Text>)}
 <Text>Times shown in your local time zone. Bidding is closed.</Text></View>
 <Button active={!saved} onPress={()=>toggleWatch(a.slug)}>{saved?'Remove from watchlist':'Watch lot'}</Button>
 <Text style={s.body}>{a.text}</Text>
 {[a.material,a.dimensions,a.condition].filter(Boolean).map((v,i)=><Text key={i} style={s.copy}>{v}</Text>)}</>
}

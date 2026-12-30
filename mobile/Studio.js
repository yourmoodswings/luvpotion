import React,{useState,useEffect} from 'react'
import {Text,View,Switch,Alert,TextInput,Image} from 'react-native'
import * as Picker from 'expo-image-picker'
import {ImageManipulator,SaveFormat} from 'expo-image-manipulator'
import {randomUUID} from 'expo-crypto'
import {get,db} from './data'
import {Button,s,Label} from './ui'

const bucket=db.storage.from('artwork')
export function Field({label,multi,...props}){
 return <View style={{gap:6}}><Text style={{fontWeight:'600'}}>{label}</Text>
 <TextInput accessibilityLabel={label} multiline={!!multi} style={[s.input,multi&&{minHeight:105,textAlignVertical:'top'}]} {...props}/></View>
}
export function confirm(title,body,label,run){
 Alert.alert(title,body,[{text:'Cancel',style:'cancel'},{text:label,onPress:run}])
}
export function useTask(){
 const [busy,lock]=useState(false),[error,warn]=useState('')
 const latch=React.useRef(false)
 async function run(fn){
  if(latch.current)return
  latch.current=true;lock(true);warn('')
  try{await fn()}catch(e){const msg=e.message||'Please try again.';warn(msg);Alert.alert('Could not complete this step',msg)}
  finally{lock(false);latch.current=false}
 }
 return {busy,error,run}
}
export function Studio({user,push,refresh,item}){
 const [p,set]=useState(null),[rows,shows]=useState([]),[editing,edit]=useState(false)
 const {busy,error,run}=useTask()
 function load(){run(async()=>{
  const profile=await get(db.from('profiles').select('id,name,city,bio,artist').eq('id',user.id).maybeSingle())
  const list=await get(db.from('shows').select('id,title,status,works,story,updated').eq('owner',user.id).order('updated',{ascending:false}))
  set(profile||{id:user.id,name:'',city:'',bio:'',artist:false});shows(list);edit(!!item?.edit||!profile?.artist)
 })}
 useEffect(load,[user.id])
 if(!p)return <Button onPress={load} disabled={busy}>{error?'Retry':'Opening studio…'}</Button>
 const patch=diff=>set({...p,...diff})
 const save=()=>run(async()=>{
  if(!p.name.trim()||(p.artist&&!p.bio?.trim()))throw Error('Enter your name and a biography for a public artist profile.')
  await get(db.from('profiles').upsert({...p,name:p.name.trim()}).select('id').single())
  edit(false);refresh()
 })
 return <>
 <Label>Artist studio</Label><Text style={s.h}>{p.name||'Your profile'}</Text>
 {editing?<>
 <Field label="Display name" value={p.name} onChangeText={name=>patch({name})} maxLength={80}/>
 <Field label="City or region" value={p.city||''} onChangeText={city=>patch({city})} maxLength={90}/>
 <Field multi label="Biography" value={p.bio||''} onChangeText={bio=>patch({bio})} maxLength={800}/>
 <View style={s.row}><Switch accessibilityLabel="Public artist profile" value={p.artist} onValueChange={artist=>patch({artist})}/><Text style={{flex:1}}>List my name, city and biography in Artists</Text></View>
 <Button disabled={busy} active onPress={save}>Save profile</Button><Button onPress={load} disabled={busy}>Reset</Button>
 </>:<><Text style={s.copy}>{[p.city,p.bio].filter(Boolean).join('\n')}</Text><Button onPress={()=>edit(true)}>Edit profile</Button></>}
 {!editing&&p.artist&&<>
 <Text style={s.sub}>Your exhibitions</Text>
 <Button active onPress={()=>push('editor')}>＋ New exhibition</Button>
 {rows.map(row=><View key={row.id} style={[s.line,{gap:10}]}><Label>{row.status}</Label><Text style={s.sub}>{row.title}</Text>
 <Button onPress={()=>push('editor',row)}>Edit exhibition</Button></View>)}</>}
 </>
}

export function Editor({user,item,back,refresh}){
 const [title,setTitle]=useState(item?.title||''),[story,setStory]=useState(item?.story||'')
 const [works,set]=useState(item?.works||[]),[preview,show]=useState(false)
 const {busy,run}=useTask()
 useEffect(()=>{if(item)run(async()=>{
  const images=await Promise.all(item.works.map(async w=>({...w,uri:(await get(bucket.createSignedUrl(w.path,1800))).signedUrl})))
  set(images)
 })},[])
 function update(i,d){set(works.map((w,j)=>j===i?{...w,...d}:w))}
 function move(i,j){const next=works.slice();next.splice(j,0,...next.splice(i,1));set(next)}
 function add(){run(async()=>{
  const picked=await Picker.launchImageLibraryAsync({mediaTypes:['images'],quality:1})
  if(picked.canceled)return
  const a=picked.assets[0],ctx=ImageManipulator.manipulate(a.uri)
  if(Math.max(a.width,a.height)>1200)ctx.resize(a.width>a.height?{width:1200}:{height:1200})
  const image=await (await ctx.renderAsync()).saveAsync({format:SaveFormat.JPEG,compress:.84})
  set([...works,{uri:image.uri,title:'',medium:''}])
 })}
 function finish(){refresh();back()}
 function save(status){run(async()=>{
  if(!title.trim()||!story.trim()||!works.length||works.some(w=>!w.title.trim()))throw Error('Add a title, a statement and at least one named artwork.')
  const files=[]
  for(const w of works){
   let path=w.path
   if(!path){
    path=user.id+'/'+randomUUID()+'.jpg'
    const bytes=await (await fetch(w.uri)).arrayBuffer()
    if(!bytes.byteLength)throw Error('Choose the artwork again.')
    await get(bucket.upload(path,bytes,{contentType:'image/jpeg'}))
   }
   files.push({path,title:w.title.trim(),medium:w.medium||''})
  }
  const row={title:title.trim(),story:story.trim(),works:files,status}
  const q=db.from('shows')
  const saved=await get((item?q.update(row).eq('owner',user.id).eq('id',item.id).eq('updated',item.updated):q.insert(row)).select('id').maybeSingle())
  if(!saved)throw Error('This show changed elsewhere. Reopen it before saving.')
  const obsolete=(item?.works||[]).filter(w=>!files.some(f=>f.path===w.path)).map(w=>w.path)
  if(obsolete.length)await bucket.remove(obsolete).catch(()=>{})
  finish()
 })}
 function remove(){run(async()=>{
  const old=await get(db.from('shows').delete().eq('owner',user.id).eq('id',item.id).eq('updated',item.updated).select('works').single())
  if(old.works.length)await bucket.remove(old.works.map(w=>w.path)).catch(()=>{})
  finish()
 })}
 return <>
 <Label>{preview?'Private preview':'Artist studio'} · {works.length}/10 works</Label>
 <Button disabled={busy} onPress={()=>show(!preview)}>{preview?'Back to editor':'Preview exhibition'}</Button>
 {preview?<><Text style={s.h}>{title}</Text><Text style={s.body}>{story}</Text></>:<>
 <Field label="Exhibition title" value={title} onChangeText={setTitle} maxLength={120}/>
 <Field label="Artist statement" multi value={story} onChangeText={setStory} maxLength={2400}/></>}
 {works.map((w,i)=><View key={w.path||w.uri} style={{gap:12}}>
 <Label>{i===0?'Cover':i+1}</Label>
 {!!w.uri&&<Image source={{uri:w.uri}} style={{width:'100%',height:300}} resizeMode="contain"/>}
 {preview?<><Text style={s.sub}>{w.title}</Text><Text>{w.medium}</Text></>:<>
 <Field label="Artwork title" value={w.title} maxLength={100} onChangeText={title=>update(i,{title})}/>
 <Field label="Medium and year" value={w.medium||''} maxLength={100} onChangeText={medium=>update(i,{medium})}/>
 <View style={s.row}>{i>0&&<Button disabled={busy} onPress={()=>move(i,i-1)}>Move up</Button>}{i<works.length-1&&<Button disabled={busy} onPress={()=>move(i,i+1)}>Move down</Button>}
 <Button disabled={busy} onPress={()=>set(works.filter((_,j)=>i!==j))}>Remove</Button></View></>}
 </View>)}
 {!preview&&works.length<10&&<Button onPress={add} disabled={busy}>＋ Add artwork</Button>}
 {busy&&<Text>Working…</Text>}
 <Button disabled={busy} onPress={()=>item?.status==='published'?confirm('Take exhibition offline?','This saves a private draft.','Unpublish',()=>save('draft')):save('draft')}>Save private draft</Button>
 <Button disabled={busy} onPress={()=>confirm('Send for review?','The exhibition will be private while the team reviews it.','Submit',()=>save('submitted'))}>Submit for review</Button>
 <Button disabled={busy} active onPress={()=>confirm('Publish exhibition?','This will be visible to everyone on LUVPOTION.','Publish',()=>save('published'))}>Publish exhibition</Button>
 {item&&<Button disabled={busy} onPress={()=>confirm('Delete exhibition?','This permanently removes the show and its artwork files.','Delete',remove)}>Delete exhibition</Button>}
 </>
}

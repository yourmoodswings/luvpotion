import * as React from 'react'
import {Text,View,TextInput,Alert} from 'react-native'
import {Button,s} from './ui'
import {db} from './data'
import {useDiscussion} from './useDiscussion'
export default function Discussion({id,login}){
 const c=useDiscussion(React,db,id)
 const field=React.useRef()
 function start(row,edit=false){c.start(row,edit);requestAnimationFrame(()=>field.current?.focus())}
 return <View style={{gap:12}}>
 <View style={[s.row,{justifyContent:'space-between'}]}><Text style={s.sub}>Comments {c.data?'· '+c.data.count:''}</Text><Button onPress={c.refresh} disabled={c.busy}>Refresh</Button></View>
 {c.data?.signed?<View style={{gap:9}}>
 <Text style={s.copy}>{c.mode?c.mode.edit?'Edit your comment':'Reply to '+c.mode.row.name:'What does this story remind you of?'}</Text>
 <TextInput ref={field} multiline maxLength={1200} style={[s.input,{minHeight:95,maxHeight:220,textAlignVertical:'top'}]} editable={!c.busy} placeholder="Share a memory or ask a question…" placeholderTextColor="#76695d" value={c.draft} onChangeText={c.type}/>
 <Text>Public with your display name · {c.draft.length}/1200</Text>
 <View style={s.row}>{c.mode&&<Button onPress={()=>c.start(null)}>Cancel</Button>}<Button active disabled={!c.draft.trim()||c.busy} onPress={c.submit}>{c.mode?.edit?'Save edit':c.mode?'Post reply':'Post comment'}</Button></View>
 </View>:c.data&&<Button onPress={login}>Sign in to comment or reply</Button>}
 {!!c.error&&<Text>{c.error}</Text>}
 {c.data?.count===0&&<Text>Be the first to share a memory.</Text>}
 {c.rows.map(row=><View key={row.id} style={[s.line,{gap:6,marginLeft:Math.min(row.depth,3)*12}]}>
 <Text style={{fontWeight:'700'}}>{row.name}</Text>
 <Text>{new Date(row.created).toLocaleString()}{row.body&&row.edited?' · edited':''}</Text>
 {!!row.parent&&<Text>↳ Reply to {row.replyTo}</Text>}
 <Text selectable style={s.copy}>{row.body||'This comment was removed.'}</Text>
 {!!row.body&&c.data.signed&&<View style={s.row}>
 <Button disabled={c.busy} onPress={()=>start(row)}>Reply</Button>
 {row.mine&&<Button disabled={c.busy} onPress={()=>start(row,true)}>Edit</Button>}
 {(row.mine||row.moderate)&&<Button disabled={c.busy} onPress={()=>Alert.alert('Remove comment?','Replies will remain.',[{text:'Cancel'},{text:'Remove',style:'destructive',onPress:()=>c.remove(row.id)}])}>Remove</Button>}
 </View>}</View>)}
 {c.data?.more&&<Button disabled={c.busy} onPress={c.more}>Load older comments</Button>}
 </View>
}

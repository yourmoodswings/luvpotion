export function thread(items){
 const nodes=new Map(items.map(x=>[x.id,{...x,children:[]}]))
 const roots=[]
 for(const row of nodes.values()){
  const parent=nodes.get(row.parent)
  if(parent)parent.children.push(row)
  else roots.push(row)
 }
 const out=[],stack=roots.reverse().map(row=>[row,0])
 while(stack.length){
  const [row,depth]=stack.pop()
  if(row.body||row.children.length)out.push({...row,depth})
  for(const child of row.children)stack.push([child,depth+1])
 }
 return out
}
export function useDiscussion({useState,useRef,useEffect},db,piece){
 const [data,set]=useState(null),[busy,lock]=useState(false),[error,warn]=useState('')
 const [mode,change]=useState(null),[draft,type]=useState('')
 const current=useRef(0),saving=useRef(false)
 function start(row,edit=false){
  change(row?{row,edit}:null);type(edit?row.body:'');warn('')
 }
 async function run(action='read',target=null,message=null){
  if(saving.current)return
  const round=++current.current
  saving.current=action!=='read'
  lock(true);warn('')
  try{
   const result=await db.rpc('lp_discuss',{piece,action,target,message,quantity:Math.max(50,Math.min(500,data?.items.length||0))})
   if(round!==current.current)return
   if(result.error)throw result.error
   const next=result.data
   if(action==='read'&&target)next.items=[...data.items,...next.items]
   set(next)
   if(action!=='read')start(null)
  }catch(e){
   if(round===current.current)warn(e.message?.startsWith('Please wait')?e.message:'Couldn’t '+(action==='read'?'load the discussion':'save your change')+'. Please try again.')
  }finally{
   if(round===current.current){saving.current=false;lock(false)}
  }
 }
 useEffect(()=>{run();return()=>{current.current++}},[piece])
 return {data,rows:thread(data?.items||[]),busy,error,mode,draft,type,start,refresh:()=>run(),
 more:()=>run('read',data.items.at(-1).id),remove:id=>run('remove',id),
 submit:()=>draft.trim()&&run(mode?.edit?'edit':'post',mode?.row.id||null,draft.trim())}
}

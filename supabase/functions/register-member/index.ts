import { createClient } from 'npm:@supabase/supabase-js@2'
const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}})
const headers={'Access-Control-Allow-Origin':'https://luvpotion.art','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type, x-supabase-api-version','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
const hits=new Map<string,number>()
setInterval(()=>hits.clear(),60000)
Deno.serve(async req=>{
 const reply=(error:string,status=400)=>Response.json({error},{status,headers})
 if(req.method==='OPTIONS')return new Response('ok',{headers})
 if(req.method!=='POST'||req.headers.get('origin')!=='https://luvpotion.art')return reply('Open registration on luvpotion.art.',403)
 const key=req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()||'shared'
 const count=hits.get(key)||0
 if(count>=5)return reply('Please wait a minute before trying again.',429)
 hits.set(key,count+1)
 if(Number(req.headers.get('content-length')||0)>2048)return reply('Form too large.')
 try{
  const {username,password,name}=await req.json()
  if(typeof username!=='string'||!/^[a-z0-9][a-z0-9_]{2,29}$/.test(username)||typeof name!=='string'||!name.trim()||name.length>80)return reply('Check your name and username.')
  if(typeof password!=='string'||password.length<12||new TextEncoder().encode(password).length>72)return reply('Use at least 12 characters and at most 72 bytes for your password.')
  const {error}=await admin.auth.admin.createUser({email:username+'@members.luvpotion.invalid',email_confirm:true,password,user_metadata:{name:name.trim()}})
  if(error)return error.status===422?reply('Choose a different username or a stronger password.',422):reply('Registration is temporarily unavailable.',503)
  return Response.json({created:true},{headers})
 }catch{return reply('Please check the registration form.')}
})

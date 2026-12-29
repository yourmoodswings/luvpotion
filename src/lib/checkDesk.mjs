export async function checkDesk(auth){
 const {data,error}=await auth.getSession()
 if(error)throw error
 if(!data.session)return {status:'signedOut'}
 // Reissue the JWT so the UI and database policies see the same current role.
 const next=await auth.refreshSession()
 if(next.error){
  if([400,401,403].includes(next.error.status))return {status:'expired'}
  throw next.error
 }
 const user=next.data.session?.user
 if(!user||user.id!==data.session.user.id)return {status:'expired'}
 return {status:user.app_metadata?.lp_role==='admin'?'admin':'member',
  name:user.email?.endsWith('@members.luvpotion.invalid')?user.email.split('@')[0]:user.email||'current account'}
}

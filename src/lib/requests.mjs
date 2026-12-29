export const stages={Requested:['Reviewing','Declined'],Reviewing:['Available','Declined'],Available:['Closed','Declined'],Closed:[],Declined:[],Cancelled:[]}
export function actions(row,viewer,staff){
 if(viewer===row.buyer)return stages[row.status]?.length?['Cancelled']:[]
 return staff?stages[row.status]||[]:[]
}
export function basketFor(items){
 if(!items?.length)throw Error('Your bag is empty.')
 return items.map(item=>{
  if(!item.slug||!Number.isSafeInteger(item.quantity)||item.quantity<1||!(Number(item.prices?.price)>0))throw Error('Refresh your bag and check each item.')
  return {slug:item.slug,quantity:item.quantity,unit:String(item.prices.price)}
 })
}
export function summarize(rows){
 const open=rows.filter(r=>stages[r.status]?.length)
 return {open:open.length,waiting:rows.filter(r=>r.status==='Requested').length,items:open.reduce((n,r)=>n+r.lines.reduce((s,i)=>s+i.quantity,0),0)}
}

export function unpack(row){
 const match=row.section==='roots'&&/^\[roots:([a-z0-9-]+)\]\n/.exec(row.body)
 return match?{...row,target:match[1],body:row.body.slice(match[0].length)}:row
}
export function pack({target,...row}){
 return target?{...row,body:'[roots:'+target+']\n'+row.body}:row
}

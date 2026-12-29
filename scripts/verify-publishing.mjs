import assert from 'node:assert/strict'
import {mergeStories,mergeProducts} from '../src/lib/publishing.js'
const originals=[{id:'ankara',title:'Ankara',video:'clip'},{id:'kwali',title:'Kwali'}]
const list=mergeStories(originals,[
 {slug:'ankara',original:true,content:{title:'Fabric',text:'First\n\nSecond'},draft:{title:'Private'}},
 {slug:'kwali',original:true,content:null},
 {slug:'new',original:false,content:{title:'New story',text:'Text'}},
 {slug:'draft',original:false,content:null}
])
assert.deepEqual(list.map(s=>s.title),['New story','Fabric'])
assert.equal(list[1].video,'clip')
assert.equal(list[1].body.length,2)
assert.equal(originals[0].title,'Ankara')
const products=mergeProducts([{slug:'ika',id:1001}],[
 {slug:'ika',content:{title:'Vase',price:'2500',stock:2}},
 {slug:'print',content:{title:'Print',price:0,stock:0}}
])
assert.equal(products[0].prices.price,'250000')
assert.equal(products[0].id,1001)
assert.equal(products[1].pending,true)
assert.equal(mergeProducts(products,[{slug:'ika',content:null}]).length,1)
console.log('PASS publication revisions, hidden entries, original media, price, stock and preview')

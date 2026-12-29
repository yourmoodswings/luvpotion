import assert from 'node:assert/strict'
import {actions,basketFor,summarize} from '../src/lib/requests.mjs'
const row={status:'Requested',buyer:'one',lines:[{quantity:2}]}
assert.deepEqual(actions(row,'one',true),['Cancelled'])
assert.deepEqual(actions(row,'two',false),[])
assert.deepEqual(actions(row,'two',true),['Reviewing','Declined'])
assert.deepEqual(actions({...row,status:'Closed'},'one',true),[])
assert.deepEqual(summarize([row,{...row,status:'Cancelled'}]),{open:1,waiting:1,items:2})
assert.throws(()=>basketFor([]))
assert.throws(()=>basketFor([{slug:'test',quantity:1,prices:{price:null}}]))
assert.deepEqual(basketFor([{slug:'vase',quantity:1,prices:{price:'50000'}}]),[{slug:'vase',unit:'50000',quantity:1}])
console.log('PASS checkout validation, buyer and staff actions, queue totals')

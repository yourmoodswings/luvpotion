import assert from 'node:assert/strict'
import {checkDesk} from '../src/lib/checkDesk.mjs'
const user=(role,id='test')=>({id,app_metadata:{lp_role:role},user_metadata:{lp_role:'admin'}})
const session=u=>({data:{session:u?{user:u}:null}})
const check=(old,fresh)=>checkDesk({getSession:async()=>session(old),refreshSession:async()=>fresh})
assert.equal((await check(null)).status,'signedOut')
assert.equal((await check(user(),session(user('admin')))).status,'admin')
assert.equal((await check(user('admin'),session(user()))).status,'member')
assert.equal((await check(user(),session(user('admin','other')))).status,'expired')
assert.equal((await check(user(),{error:{status:401}})).status,'expired')
await assert.rejects(check(user('admin'),{error:new Error('Offline')}),/Offline/)
console.log('PASS signed out, promotion, revoked access, switched accounts, expiry, network failure')

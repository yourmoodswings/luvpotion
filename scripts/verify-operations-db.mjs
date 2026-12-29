import {PGlite} from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const pg=new PGlite()
const uid=n=>'00000000-0000-4000-8000-00000000000'+n
const sql=s=>pg.exec(s)
const one=async s=>(await pg.query(s)).rows[0]
await sql(`create role anon; create role authenticated; create schema auth;create schema storage;
create table auth.users(id uuid primary key,raw_app_meta_data jsonb default '{}');
insert into auth.users(id) values('${uid(1)}'),('${uid(2)}'),('${uid(3)}');
create function auth.uid() returns uuid language sql as $$ select current_setting('test.uid')::uuid $$;
create function auth.jwt() returns jsonb language sql as $$ select current_setting('test.jwt')::jsonb $$;
grant usage on schema auth to authenticated;
create table public.lp_content(slug text,kind text,live jsonb);
insert into public.lp_content values ('vase','shop','{"stock":2,"title":"Vase","price":1200}');
create table public.shows(id uuid); create table public.profiles(id uuid);create table storage.objects(bucket_id text);
alter table public.shows enable row level security; create policy owner on public.shows for all to authenticated using(id=auth.uid()) with check(id=auth.uid());
grant insert on public.shows to authenticated;`)
await sql(fs.readFileSync('supabase/operations.sql','utf8'))
const login=n=>sql(`set role authenticated;set test.uid='${uid(n)}';set test.jwt='{"app_metadata":{"lp_role":"${n===3?'admin':'member'}"}}';`)
const request=(id,unit=120000,quantity=2)=>sql(`select lp_request('${uid(id)}','Test','test@example.org','[{"slug":"vase","quantity":${quantity},"unit":"${unit}"}]')`)
const access=(pause,staff)=>sql(`select lp_set_access('${uid(2)}',${pause},${staff})`)
const status=(a,b)=>sql(`select lp_status('${uid(4)}','${a}','${b}')`)
await login(1)
await assert.rejects(request(4,42),/Price or availability/)
await assert.rejects(request(4,120000,3),/Price or availability/)
await request(4);await request(4)
assert.equal((await one('select sum(total)::int as amount from lp_requests')).amount,240000)
await assert.rejects(status('Requested','Reviewing'),/unavailable/)
await login(2)
assert.equal((await one('select count(*)::int as n from lp_requests')).n,0)
await assert.rejects(access(false,true),/Only admins/)
await login(3);await access(false,true)
await login(2);await status('Requested','Reviewing')
await assert.rejects(status('Requested','Declined'),/unavailable/)
await status('Reviewing','Available')
await login(3);await access(true,false)
await login(2)
await assert.rejects(request(5),/active account/)
await assert.rejects(sql("insert into shows values(auth.uid())"),/row-level security/)
assert.equal((await one('select count(*)::int as n from lp_requests')).n,0)
await login(1);await status('Available','Cancelled')
await login(3);await access(false,false)
await login(2);await sql('insert into shows values(auth.uid())')
console.log('PASS server totals, stale price, stock, duplicate protection, buyer isolation, role restrictions, review, cancellation, pause and restore')
await pg.close()

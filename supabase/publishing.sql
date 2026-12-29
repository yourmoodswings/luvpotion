-- Already applied to production. For a fresh project, run after the base schema and admin assignment.
begin;
create table public.lp_content (
 kind text not null check(kind in ('roots','shop','auctions','exhibitions','settings')),
 slug text not null check(slug ~ '^[a-z0-9-]{1,90}$'), primary key(kind,slug),
 owner uuid not null default auth.uid() references auth.users(id),
 live jsonb, draft jsonb, updated timestamptz not null default now(), original boolean not null default false
);
alter table public.lp_content enable row level security;
revoke all on public.lp_content from anon,authenticated;
grant select,insert,update,delete on public.lp_content to authenticated;
create policy lp_editor on public.lp_content for all to authenticated
using ((auth.jwt()->'app_metadata'->>'lp_role')='admin')
with check ((auth.jwt()->'app_metadata'->>'lp_role')='admin');
create function public.lp_public(category text)
returns table(slug text,content jsonb,original boolean) language sql stable security definer set search_path='' as $$
 select slug,live,original from public.lp_content where kind=category and (live is not null or original)
$$;
revoke all on function public.lp_public(text) from public;
grant execute on function public.lp_public(text) to anon,authenticated;
do $$
declare editor uuid;
begin
 select id into strict editor from auth.users where email='esoteric@members.luvpotion.invalid' and raw_app_meta_data->>'lp_role'='admin';
 insert into public.lp_content(kind,slug,owner,live,original)
 select 'roots',s,editor,'{}',true from unnest(string_to_array('school,ife,daura,kwali,tiv,ankara,royal-niger,abebe-bikila,mbube,madam-tinubu,old-abuja,eko,abeokuta,naming-nigeria,port-harcourt,ibadan-camp,bendel,ajayi,yoruba-name,ghana-must-go,ijele,kano,jazz,linkup,arthur,benin,oloko',',')) s;
 if (select count(*) from public.lp_content)<>27 then raise exception 'Owner or count mismatch'; end if;
 insert into public.lp_content(kind,slug,owner,live,original) values ('shop','metavase-flower-vase',editor,'{}',true),('exhibitions','metavase',editor,'{}',true);
end $$;
alter table public.catalog add column owner uuid default auth.uid() references auth.users(id);
create function public.lp_members() returns table(id uuid,handle text,name text,city text,bio text,artist boolean,joined timestamptz,administrator boolean) language sql stable security definer set search_path='' as $$
 select u.id,case when u.email like '%@members.luvpotion.invalid' then split_part(u.email,'@',1) else 'Google / email' end,coalesce(p.name,u.raw_user_meta_data->>'name','Member'),p.city,p.bio,coalesce(p.artist,false),u.created_at,coalesce(u.raw_app_meta_data->>'lp_role'='admin',false)
 from auth.users u left join public.profiles p on u.id=p.id
 where (auth.jwt()->'app_metadata'->>'lp_role')='admin' order by u.created_at desc
$$;
revoke all on function public.lp_members() from public,anon;
grant execute on function public.lp_members() to authenticated;
create policy lp_manage_profiles on public.profiles for select to authenticated using ((auth.jwt()->'app_metadata'->>'lp_role')='admin');
create policy lp_edit_profiles on public.profiles for update to authenticated using ((auth.jwt()->'app_metadata'->>'lp_role')='admin') with check ((auth.jwt()->'app_metadata'->>'lp_role')='admin');
create policy lp_setup_profiles on public.profiles for insert to authenticated with check ((auth.jwt()->'app_metadata'->>'lp_role')='admin');
commit;

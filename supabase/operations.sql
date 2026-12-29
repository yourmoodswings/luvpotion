begin;
create table public.lp_access(
 member uuid primary key references auth.users(id) on delete cascade,
 paused boolean not null default false,
 orders boolean not null default false,
 changed_by uuid not null references auth.users(id),
 updated timestamptz not null default now()
);
alter table public.lp_access enable row level security;
revoke all on public.lp_access from anon,authenticated;
grant select on public.lp_access to authenticated;
create policy access_read on public.lp_access for select to authenticated using (
 member=auth.uid() or auth.jwt()->'app_metadata'->>'lp_role'='admin'
);
create function public.lp_set_access(target uuid, pause boolean, manage_orders boolean) returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->'app_metadata'->>'lp_role') is distinct from 'admin'
 or target=auth.uid() or not exists(select 1 from auth.users where id=target and (raw_app_meta_data->>'lp_role') is distinct from 'admin')
 then raise exception 'Only admins can change access for other non-admin members.'; end if;
 insert into public.lp_access(member,paused,orders,changed_by)
 values(target,pause,manage_orders and not pause,auth.uid())
 on conflict(member) do update set paused=excluded.paused,orders=excluded.orders,changed_by=excluded.changed_by,updated=now();
end $$;
create function public.lp_active() returns boolean language sql stable security definer set search_path='' as $$
 select auth.uid() is not null and not exists(select 1 from public.lp_access where member=auth.uid() and paused)
$$;
create function public.lp_order_staff() returns boolean language sql stable security definer set search_path='' as $$
 select public.lp_active() and (coalesce(auth.jwt()->'app_metadata'->>'lp_role'='admin',false) or exists(select 1 from public.lp_access where member=auth.uid() and orders))
$$;
create policy lp_profile_create on public.profiles as restrictive for insert to authenticated with check(public.lp_active());
create policy lp_profile_edit on public.profiles as restrictive for update to authenticated using(public.lp_active()) with check(public.lp_active());
create policy lp_profile_remove on public.profiles as restrictive for delete to authenticated using(public.lp_active());
create policy lp_show_create on public.shows as restrictive for insert to authenticated with check(public.lp_active());
create policy lp_show_edit on public.shows as restrictive for update to authenticated using(public.lp_active()) with check(public.lp_active());
create policy lp_show_remove on public.shows as restrictive for delete to authenticated using(public.lp_active());
create policy lp_art_upload on storage.objects as restrictive for insert to authenticated with check(bucket_id<>'artwork' or public.lp_active());
create policy lp_art_change on storage.objects as restrictive for update to authenticated using(bucket_id<>'artwork' or public.lp_active()) with check(bucket_id<>'artwork' or public.lp_active());
create policy lp_art_remove on storage.objects as restrictive for delete to authenticated using(bucket_id<>'artwork' or public.lp_active());
create table public.lp_requests(
 id uuid primary key,
 buyer uuid not null references auth.users(id),
 placed timestamptz not null default now(),
 changed timestamptz not null default now(),
 contact_name text not null, contact_email text not null,
 lines jsonb not null, total bigint not null check(total>0),
 status text not null default 'Requested' check(status in ('Requested','Reviewing','Available','Declined','Cancelled','Closed'))
);
alter table public.lp_requests enable row level security;
revoke all on public.lp_requests from anon,authenticated;
grant select on public.lp_requests to authenticated;
create policy requests_read on public.lp_requests for select to authenticated using(buyer=auth.uid() or public.lp_order_staff());
create function public.lp_request(request_id uuid,customer_name text,customer_email text,basket jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare
 item jsonb; product jsonb; amount bigint; qty integer; sum_total bigint:=0;
 details jsonb:='[]'; seen text[]:='{}'; key text;
begin
 if not public.lp_active() then raise exception 'Sign in with an active account to request an order.'; end if;
 if exists(select 1 from public.lp_requests where buyer=auth.uid() and id=request_id) then return request_id; end if;
 if coalesce(length(trim(customer_name)),0) not between 1 and 100 or coalesce(length(trim(customer_email)),0) not between 3 and 254
 or trim(customer_email) !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
 then raise exception 'Enter your name and a valid email address.'; end if;
 if jsonb_typeof(basket) is distinct from 'array' or jsonb_array_length(basket) not between 1 and 35 then raise exception 'Check the items in your bag.'; end if;
 for item in select value from jsonb_array_elements(basket) order by value->>'slug' loop
  key:=item->>'slug';
  if key=any(seen) or coalesce(item->>'quantity','') !~ '^[1-9][0-9]{0,3}$' then raise exception 'Invalid quantity or repeated item.'; end if;
  seen:=array_append(seen,key); qty:=(item->>'quantity')::integer;
  select live into product from public.lp_content where kind='shop' and slug=key for share;
  amount:=round((product->>'price')::numeric*100)::bigint;
  if product is null or coalesce(amount,0)<1 or (item->>'unit') is distinct from amount::text or coalesce((product->>'stock')::integer,0)<qty
  then raise exception 'Price or availability changed. Refresh your bag before continuing.'; end if;
  sum_total:=sum_total+amount*qty;
  details:=details||jsonb_build_array(jsonb_build_object('name',product->>'title','slug',key,'quantity',qty,'unit',amount));
 end loop;
 insert into public.lp_requests(id,buyer,contact_name,contact_email,lines,total)
 values(request_id,auth.uid(),trim(customer_name),trim(customer_email),details,sum_total);
 return request_id;
end $$;
create function public.lp_status(request_id uuid,expected text,next_status text) returns void
language plpgsql security definer set search_path='' as $$
declare rec public.lp_requests;
begin
 select * into rec from public.lp_requests where id=request_id for update;
 if auth.uid() is null or rec.id is null or rec.status is distinct from expected or not (
 (rec.buyer=auth.uid() and next_status='Cancelled' and rec.status in ('Requested','Reviewing','Available')) or
 (public.lp_order_staff() and rec.buyer<>auth.uid() and (
 (rec.status='Requested' and next_status in ('Reviewing','Declined')) or
 (rec.status='Reviewing' and next_status in ('Available','Declined')) or
 (rec.status='Available' and next_status in ('Closed','Declined'))))
 ) then raise exception 'This change is unavailable. Refresh the request.'; end if;
 update public.lp_requests set status=next_status,changed=now() where id=request_id;
end $$;
revoke all on function public.lp_set_access(uuid,boolean,boolean),public.lp_active(),public.lp_order_staff(),public.lp_request(uuid,text,text,jsonb),public.lp_status(uuid,text,text) from public,anon;
grant execute on function public.lp_set_access(uuid,boolean,boolean),public.lp_active(),public.lp_order_staff(),public.lp_request(uuid,text,text,jsonb),public.lp_status(uuid,text,text) to authenticated;
commit;
select count(*) as prior_requests,has_table_privilege('anon','public.lp_requests','SELECT') as anonymous_read,has_table_privilege('authenticated','public.lp_requests','UPDATE') as direct_writes from public.lp_requests;

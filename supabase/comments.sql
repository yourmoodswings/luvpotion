begin;
create table public.lp_comments(
 id uuid primary key default gen_random_uuid(),
 story text not null, author uuid references auth.users on delete set null,
 parent uuid references public.lp_comments(id),
 body text check(body is null or length(body) between 1 and 1200),
 created timestamptz not null default clock_timestamp(), edited timestamptz
);
create index lp_thread on public.lp_comments(story,created,id);
create index lp_user_posts on public.lp_comments(author,created);
create index lp_replies on public.lp_comments(parent);
alter table public.lp_comments enable row level security;
revoke all on public.lp_comments from anon,authenticated,public;

create function public.lp_discuss(piece text, action text default 'read', target uuid default null, message text default null, quantity int default 50)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 me uuid:=auth.uid();
 admin boolean:=coalesce(auth.jwt()->'app_metadata'->>'lp_role'='admin',false);
 clean text:=regexp_replace(message,'^[[:space:]]+|[[:space:]]+$','','g');
 cutoff timestamptz; lastid uuid;
 amount int:=greatest(1,least(quantity,500));
begin
 if not exists(select from public.lp_content where kind='roots' and slug=piece and live is not null) then raise exception 'Story unavailable'; end if;
 if action='read' and target is not null then select created,id into cutoff,lastid from public.lp_comments where id=target and story=piece;end if;
 if action<>'read' then
  if me is null or not public.lp_active() then raise exception 'Sign in with an active account';end if;
  if action in ('post','edit') and (clean is null or length(clean) not between 1 and 1200) then raise exception 'Write 1 to 1200 characters';end if;
  if action='post' then
   perform pg_advisory_xact_lock(hashtext(me::text));
   if target is not null then
    perform from public.lp_comments where id=target and story=piece and body is not null for update;
    if not found then raise exception 'Comment unavailable';end if;
   end if;
   if (select count(*) from public.lp_comments where author=me and created>now()-interval '1 minute')>=10 then raise exception 'Please wait a minute before posting again';end if;
   insert into public.lp_comments(story,author,parent,body) values(piece,me,target,clean);
  elsif action='edit' then
   update public.lp_comments set body=clean,edited=now() where story=piece and id=target and author=me and body is not null;
   if not found then raise exception 'Cannot edit this comment';end if;
  elsif action='remove' then
   update public.lp_comments set body=null,edited=now() where story=piece and id=target and (author=me or admin) and body is not null;
   if not found then raise exception 'Cannot remove this comment';end if;
  else raise exception 'Unknown action';end if;
 end if;
 return jsonb_build_object('signed',me is not null,'count',(select count(*) from public.lp_comments where story=piece and body is not null),
 'more',(select count(*)>amount from public.lp_comments where story=piece and (cutoff is null or (created,id)<(cutoff,lastid))),
 'items',coalesce((select jsonb_agg(jsonb_build_object(
 'id',c.id,'parent',c.parent,'body',c.body,'created',c.created,'edited',c.edited,
 'name',case when c.body is null then 'Removed' else coalesce(nullif(p.name,''),'Reader') end,
 'mine',coalesce(c.author=me,false),'moderate',admin,
 'replyTo',case when parentrow.body is null then 'Removed' else coalesce(nullif(pp.name,''),'Reader') end
 ) order by c.created desc,c.id desc)
 from (select * from public.lp_comments where story=piece and (cutoff is null or (created,id)<(cutoff,lastid)) order by created desc,id desc limit amount)c
 left join public.profiles p on p.id=c.author
 left join public.lp_comments parentrow on parentrow.id=c.parent
 left join public.profiles pp on pp.id=parentrow.author),'[]'::jsonb));
end $$;
revoke all on function public.lp_discuss(text,text,uuid,text,int) from public;
grant execute on function public.lp_discuss(text,text,uuid,text,int) to anon,authenticated;

create or replace function public.lp_news() returns table(piece text,event text,stamp timestamptz,total bigint) language sql stable security definer set search_path='' as $$
select c.slug,'post',r.posted,0::bigint from public.lp_releases r join public.lp_content c using(slug) where c.kind='roots' and c.live is not null
union all select c.slug,'engagement',max(h.changed),count(*) from public.lp_content c join public.lp_hearts h on c.slug=h.story where c.kind='roots' and c.live is not null and c.owner=auth.uid() and h.member<>auth.uid() group by c.slug
union all select c.slug,case when p.author=auth.uid() then 'reply' else 'comment' end,max(m.created),count(*)
from public.lp_content c join public.lp_comments m on c.slug=m.story left join public.lp_comments p on p.id=m.parent
where c.kind='roots' and c.live is not null and m.body is not null and m.author<>auth.uid() and (c.owner=auth.uid() or p.author=auth.uid()) group by 1,2
order by 3 desc limit 60 $$;
commit;

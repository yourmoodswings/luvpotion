-- The review policy cannot see the new private row after a normal UPDATE.
-- Only withdraw a specific reviewable revision. Never return the private row.
begin;
create or replace function public.lp_return_show_to_draft(target uuid, revision timestamptz)
returns void language plpgsql security definer set search_path = '' as $$
begin
 if not public.lp_active() or (auth.jwt()->'app_metadata'->>'lp_role') is distinct from 'admin' then
  raise exception 'Publishing access required' using errcode='42501';
 end if;
 update public.shows set status='draft',updated=clock_timestamp()
 where id=target and updated=revision and status in ('submitted','published');
 if not found then raise exception 'Refresh before reviewing this revision.'; end if;
end;
$$;
revoke all on function public.lp_return_show_to_draft(uuid,timestamptz) from public,anon;
grant execute on function public.lp_return_show_to_draft(uuid,timestamptz) to authenticated;
commit;

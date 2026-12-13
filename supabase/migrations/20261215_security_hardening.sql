-- ============================================================================
-- SECURITY HARDENING MIGRATION
-- Migration: 20261215_security_hardening.sql
-- Run AFTER 20261214_google_oauth_role_claim.sql.
--
-- 1. Least-privilege table grants (defense in depth alongside RLS):
--    - anon gets SELECT (RLS-filtered) + INSERT only on the 4 public forms.
--    - authenticated cannot write directly to user_roles.
-- 2. Time-bounds claim_self_service_role() to initial sign-up (15 minutes)
--    so established accounts cannot morph roles via direct RPC calls.
-- 3. Pins search_path = public on set_updated_at() and bootstrap_admin(text).
-- ============================================================================

-- 1. Least-privilege table grants
revoke insert, update, delete on all tables in schema public from anon;
grant insert on
  public.business_inquiries,
  public.reported_listings,
  public.partnership_inquiries,
  public.contact_messages
to anon;

revoke insert, update, delete on public.user_roles from authenticated;
revoke update, delete on public.payment_records from authenticated;

-- 2. Time-bounded Google OAuth self-service role claim
create or replace function public.claim_self_service_role(requested text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  existing_role text;
  account_created_at timestamptz;
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if requested is null or lower(requested) not in ('student', 'client', 'organizer') then
    raise exception 'invalid role';
  end if;

  select role into existing_role from public.user_roles where user_id = uid;
  select created_at into account_created_at from auth.users where id = uid;

  -- Privileged or established accounts (>15m old with an existing role) are untouched.
  if existing_role is not null and existing_role not in ('student', 'client', 'organizer') then
    return existing_role;
  end if;

  if existing_role is not null and existing_role <> 'student' then
    return existing_role;
  end if;

  if existing_role = 'student' and account_created_at is not null and account_created_at < now() - interval '15 minutes' then
    return existing_role;
  end if;

  insert into public.user_roles (user_id, role, assigned_at)
  values (uid, lower(requested), now())
  on conflict (user_id) do update set role = lower(requested), assigned_at = now();

  if lower(requested) = 'client' then
    insert into public.clients (id) values (uid) on conflict (id) do nothing;
  end if;

  return lower(requested);
end;
$$;

revoke execute on function public.claim_self_service_role(text) from public, anon;
grant execute on function public.claim_self_service_role(text) to authenticated;

-- 3. Pin search_path on functions
alter function public.set_updated_at() set search_path = public;
alter function public.bootstrap_admin(text) set search_path = public;

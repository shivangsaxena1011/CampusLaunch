-- ============================================================================
-- GOOGLE OAUTH ROLE CLAIM
-- Migration: 20261214_google_oauth_role_claim.sql
-- Run AFTER 20261213_youth_forge_ecosystem.sql.
--
-- Why: Google (OAuth) sign-ups arrive with no requested_role in user
-- metadata, so handle_new_user() defaults them to 'student'. If the user
-- picked "Client" or "Organizer" on the Register tab before clicking
-- "Continue with Google", the frontend passes that choice here and this
-- function claims it server-side.
--
-- Safety: only self-service roles (student/client/organizer) — the same
-- roles anyone can freely choose at email sign-up. 'mentor' and 'admin'
-- can never be claimed through this function. Accounts already holding a
-- privileged role are never modified.
-- ============================================================================

create or replace function public.claim_self_service_role(requested text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  existing_role text;
begin
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if requested is null or lower(requested) not in ('student', 'client', 'organizer') then
    raise exception 'invalid role';
  end if;

  select role into existing_role from public.user_roles where user_id = uid;

  -- Privileged (or already-provisioned non-student) accounts are untouched.
  if existing_role is not null and existing_role not in ('student', 'client', 'organizer') then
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

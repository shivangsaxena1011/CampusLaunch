-- ============================================================================
-- YOUTH FORGE × CAMPUSLAUNCH ECOSYSTEM UPGRADE
-- Migration: 20261213_youth_forge_ecosystem.sql
-- Run AFTER 20261024_production_schema.sql. Incremental & non-destructive:
-- no existing tables/columns/data are dropped (only policies are replaced).
--
-- Adds: client/mentor roles, sign-up role provisioning (server-side),
--       business inquiries, client projects + lifecycle, milestones, tasks,
--       project team members, student submissions, deliverables, agreements,
--       invoices, payment records (recorded manually by admins — the app
--       never takes payments or fabricates confirmations), reviews,
--       mentor profiles, student experience records, notifications.
-- Hardens: profiles RLS (was world-readable), application update policies
--       (students could previously set their own status), org-member policy
--       recursion, unbounded anon inserts, callable bootstrap_admin(),
--       and forces organiser-created opportunities through moderation.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ROLES: student | organizer | client | mentor | admin
--    admin/mentor can only be granted by an administrator (SQL / service
--    role). Sign-ups may only *request* student/client/organizer.
-- ----------------------------------------------------------------------------
alter table public.user_roles drop constraint if exists user_roles_role_check;
alter table public.user_roles
  add constraint user_roles_role_check
  check (role in ('student', 'organizer', 'client', 'mentor', 'admin'));

create or replace function public.is_client()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.user_roles
    where user_id = auth.uid() and role in ('client', 'admin'));
$$;

create or replace function public.is_mentor()
returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.user_roles
    where user_id = auth.uid() and role in ('mentor', 'admin'));
$$;

-- bootstrap_admin must only be runnable by the SQL-editor owner, never by
-- arbitrary authenticated users calling it as an RPC.
revoke execute on function public.bootstrap_admin(text) from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- 2. PROFILES: add denormalised email (set by trigger) used for display to
--    organisers reviewing applications. Opportunities: mentorship/outcomes.
--    Audit logs: target_title used by the admin UI.
-- ----------------------------------------------------------------------------
alter table public.profiles add column if not exists email text not null default '';
alter table public.opportunities add column if not exists mentorship_details text;
alter table public.opportunities add column if not exists learning_outcomes text;
alter table public.moderation_audit_logs add column if not exists target_title text;

update public.profiles p set email = u.email
from auth.users u where p.id = u.id and coalesce(p.email, '') = '';

-- ----------------------------------------------------------------------------
-- 3. SIGN-UP PROVISIONING (server-side, the only path that creates roles)
--    requested_role is whitelisted; anything else (incl. 'admin'/'mentor')
--    silently becomes 'student'. User metadata can never grant privilege.
-- ----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  req text := lower(coalesce(new.raw_user_meta_data ->> 'requested_role', 'student'));
  r text := case when req in ('student', 'client', 'organizer') then req else 'student' end;
begin
  insert into public.profiles (id, full_name, email, consent_given_at)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, ''),
    now()
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, r)
  on conflict (user_id) do nothing;

  if r = 'client' then
    insert into public.clients (id) values (new.id) on conflict (id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill role/profile rows for users who signed up before this trigger.
insert into public.profiles (id, full_name, email, consent_given_at)
select u.id, coalesce(u.raw_user_meta_data ->> 'full_name', ''), coalesce(u.email, ''), now()
from auth.users u
on conflict (id) do nothing;

insert into public.user_roles (user_id, role)
select u.id, 'student' from auth.users u
on conflict (user_id) do nothing;

-- ----------------------------------------------------------------------------
-- 4. updated_at maintenance
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 5. NEW TABLES
-- ----------------------------------------------------------------------------
create table if not exists public.clients (
  id uuid primary key references auth.users(id) on delete cascade,
  business_name text not null default '',
  contact_phone text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_inquiries (
  id uuid primary key default gen_random_uuid(),
  client_name text not null check (char_length(client_name) between 2 and 120),
  business_name text not null check (char_length(business_name) between 2 and 160),
  email text not null check (char_length(email) between 5 and 254 and position('@' in email) > 1),
  phone text not null default '' check (char_length(phone) <= 32),
  category text not null,
  description text not null check (char_length(description) between 30 and 8000),
  budget_range text not null default '' check (char_length(budget_range) <= 120),
  timeline text not null default '' check (char_length(timeline) <= 120),
  reference_url text not null default '' check (char_length(reference_url) <= 500),
  technologies text[] not null default '{}',
  status text not null default 'new' check (status in ('new', 'reviewed', 'converted', 'closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.client_projects (
  id uuid primary key default gen_random_uuid(),
  client_user_id uuid references auth.users(id) on delete set null,
  business_name text not null,
  contact_name text not null,
  contact_email text not null,
  contact_phone text not null default '',
  category text not null,
  description text not null,
  budget_range text not null default '',
  timeline text not null default '',
  reference_url text not null default '',
  technologies text[] not null default '{}',
  stage text not null default 'inquiry' check (stage in (
    'inquiry', 'requirement_analysis', 'quotation', 'agreement', 'team_assignment',
    'development', 'review', 'testing', 'deployment', 'handover', 'on_hold', 'cancelled')),
  mentor_id uuid references auth.users(id) on delete set null,
  repository_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.client_projects(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 200),
  description text not null default '',
  due_date date,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'approved')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.client_projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  team_role text not null default 'frontend'
    check (team_role in ('frontend', 'backend', 'fullstack', 'design', 'qa', 'lead', 'project_manager', 'mentor')),
  skills text[] not null default '{}',
  joined_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table if not exists public.project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.client_projects(id) on delete cascade,
  milestone_id uuid references public.project_milestones(id) on delete set null,
  title text not null check (char_length(title) between 2 and 240),
  description text not null default '',
  assignee_id uuid references auth.users(id) on delete set null,
  team_role text not null default '',
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'in_review', 'completed')),
  due_date date,
  github_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_submissions (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.client_projects(id) on delete cascade,
  task_id uuid references public.project_tasks(id) on delete set null,
  student_id uuid not null references auth.users(id) on delete cascade,
  github_url text not null check (char_length(github_url) between 8 and 500),
  demo_url text not null default '',
  notes text not null default '',
  review_status text not null default 'submitted'
    check (review_status in ('submitted', 'changes_requested', 'approved')),
  mentor_feedback text not null default '',
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.deliverables (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.client_projects(id) on delete cascade,
  milestone_id uuid references public.project_milestones(id) on delete set null,
  title text not null,
  url text,
  status text not null default 'pending' check (status in ('pending', 'delivered', 'accepted')),
  uploaded_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.agreements (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.client_projects(id) on delete cascade,
  title text not null,
  document_url text,
  status text not null default 'draft' check (status in ('draft', 'sent', 'signed', 'expired')),
  signed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.client_projects(id) on delete cascade,
  amount_cents integer not null check (amount_cents >= 0),
  currency text not null default 'INR' check (char_length(currency) = 3),
  status text not null default 'draft' check (status in ('draft', 'sent', 'paid', 'overdue', 'void')),
  due_date date,
  reference text,
  created_at timestamptz not null default now()
);

-- Payment records are recorded manually by an administrator after off-platform
-- confirmation. There is deliberately no payment processing in this schema.
create table if not exists public.payment_records (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  amount_cents integer not null check (amount_cents >= 0),
  method text not null default 'bank_transfer',
  reference text,
  recorded_by uuid references auth.users(id) on delete set null,
  recorded_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.client_projects(id) on delete cascade,
  reviewer_id uuid not null references auth.users(id) on delete cascade,
  subject_user_id uuid references auth.users(id) on delete set null,
  rating integer check (rating is null or (rating between 1 and 5)),
  comment text not null default '' check (char_length(comment) <= 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.mentors (
  user_id uuid primary key references auth.users(id) on delete cascade,
  expertise text[] not null default '{}',
  bio text not null default '',
  availability text,
  created_at timestamptz not null default now()
);

create table if not exists public.student_experience (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.client_projects(id) on delete set null,
  title text not null,
  organization text not null default '',
  description text not null default '',
  certificate_url text,
  issued_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null default '',
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_projects_client on public.client_projects (client_user_id);
create index if not exists idx_projects_mentor on public.client_projects (mentor_id);
create index if not exists idx_milestones_project on public.project_milestones (project_id, sort_order);
create index if not exists idx_members_user on public.project_members (user_id);
create index if not exists idx_tasks_project on public.project_tasks (project_id);
create index if not exists idx_tasks_assignee on public.project_tasks (assignee_id);
create index if not exists idx_submissions_project on public.student_submissions (project_id);
create index if not exists idx_submissions_student on public.student_submissions (student_id);
create index if not exists idx_invoices_project on public.invoices (project_id);
create index if not exists idx_payments_invoice on public.payment_records (invoice_id);
create index if not exists idx_notifications_user on public.notifications (user_id, is_read);
create index if not exists idx_experience_user on public.student_experience (user_id);
create index if not exists idx_inquiries_status on public.business_inquiries (status, created_at);

-- updated_at triggers
drop trigger if exists trg_clients_updated on public.clients;
create trigger trg_clients_updated before update on public.clients
  for each row execute function public.set_updated_at();
drop trigger if exists trg_projects_updated on public.client_projects;
create trigger trg_projects_updated before update on public.client_projects
  for each row execute function public.set_updated_at();
drop trigger if exists trg_tasks_updated on public.project_tasks;
create trigger trg_tasks_updated before update on public.project_tasks
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. PROJECT ACCESS HELPERS (SECURITY DEFINER to avoid policy recursion)
-- ----------------------------------------------------------------------------
create or replace function public.is_project_member(pid uuid)
returns boolean language sql security definer set search_path = public stable as $$
  select public.is_admin() or exists (
    select 1 from public.project_members where project_id = pid and user_id = auth.uid());
$$;

create or replace function public.is_project_client(pid uuid)
returns boolean language sql security definer set search_path = public stable as $$
  select public.is_admin() or exists (
    select 1 from public.client_projects cp
    where cp.id = pid and (
      cp.client_user_id = auth.uid()
      or (cp.client_user_id is null
          and lower(cp.contact_email) = lower(coalesce(auth.jwt() ->> 'email', '')))
    ));
$$;

create or replace function public.is_project_mentor(pid uuid)
returns boolean language sql security definer set search_path = public stable as $$
  select public.is_admin() or exists (
    select 1 from public.client_projects cp
    where cp.id = pid and cp.mentor_id = auth.uid())
  or exists (
    select 1 from public.project_members pm
    where pm.project_id = pid and pm.user_id = auth.uid() and pm.team_role = 'mentor');
$$;

create or replace function public.can_view_project(pid uuid)
returns boolean language sql security definer set search_path = public stable as $$
  select public.is_project_member(pid) or public.is_project_client(pid) or public.is_project_mentor(pid);
$$;

create or replace function public.org_member_role(oid uuid, uid uuid)
returns text language sql security definer set search_path = public stable as $$
  select membership_role from public.organization_members
  where organization_id = oid and user_id = uid limit 1;
$$;

-- ----------------------------------------------------------------------------
-- 7. RLS: enable + policies for new tables
-- ----------------------------------------------------------------------------
alter table public.clients enable row level security;
alter table public.business_inquiries enable row level security;
alter table public.client_projects enable row level security;
alter table public.project_milestones enable row level security;
alter table public.project_members enable row level security;
alter table public.project_tasks enable row level security;
alter table public.student_submissions enable row level security;
alter table public.deliverables enable row level security;
alter table public.agreements enable row level security;
alter table public.invoices enable row level security;
alter table public.payment_records enable row level security;
alter table public.reviews enable row level security;
alter table public.mentors enable row level security;
alter table public.student_experience enable row level security;
alter table public.notifications enable row level security;

-- clients (profile row for business accounts)
drop policy if exists "Clients read own" on public.clients;
create policy "Clients read own" on public.clients for select
  using (id = auth.uid() or public.is_admin());
drop policy if exists "Clients insert own" on public.clients;
create policy "Clients insert own" on public.clients for insert
  with check (id = auth.uid() or public.is_admin());
drop policy if exists "Clients update own" on public.clients;
create policy "Clients update own" on public.clients for update
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- business inquiries: bounded anon insert (length/format checks above),
-- admins read/manage. NOTE: true rate-limiting needs an edge function.
drop policy if exists "Inquiries insert" on public.business_inquiries;
create policy "Inquiries insert" on public.business_inquiries for insert with check (true);
drop policy if exists "Admins manage inquiries" on public.business_inquiries;
create policy "Admins manage inquiries" on public.business_inquiries for all
  using (public.is_admin()) with check (public.is_admin());

-- client projects
drop policy if exists "Project viewers read project" on public.client_projects;
create policy "Project viewers read project" on public.client_projects for select
  using (public.can_view_project(id));
drop policy if exists "Admins insert projects" on public.client_projects;
create policy "Admins insert projects" on public.client_projects for insert
  with check (public.is_admin());
drop policy if exists "Admins update projects" on public.client_projects;
create policy "Admins update projects" on public.client_projects for update
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins delete projects" on public.client_projects;
create policy "Admins delete projects" on public.client_projects for delete
  using (public.is_admin());

-- milestones
drop policy if exists "Project viewers read milestones" on public.project_milestones;
create policy "Project viewers read milestones" on public.project_milestones for select
  using (public.can_view_project(project_id));
drop policy if exists "Mentors manage milestones" on public.project_milestones;
create policy "Mentors manage milestones" on public.project_milestones for insert
  with check (public.is_admin() or public.is_project_mentor(project_id));
drop policy if exists "Mentors update milestones" on public.project_milestones;
create policy "Mentors update milestones" on public.project_milestones for update
  using (public.is_admin() or public.is_project_mentor(project_id))
  with check (public.is_admin() or public.is_project_mentor(project_id));
drop policy if exists "Admins delete milestones" on public.project_milestones;
create policy "Admins delete milestones" on public.project_milestones for delete
  using (public.is_admin());

-- project members
drop policy if exists "Project viewers read members" on public.project_members;
create policy "Project viewers read members" on public.project_members for select
  using (public.can_view_project(project_id) or user_id = auth.uid());
drop policy if exists "Mentors manage members" on public.project_members;
create policy "Mentors manage members" on public.project_members for insert
  with check (public.is_admin() or public.is_project_mentor(project_id));
drop policy if exists "Admins update members" on public.project_members;
create policy "Admins update members" on public.project_members for update
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins delete members" on public.project_members;
create policy "Admins delete members" on public.project_members for delete
  using (public.is_admin());

-- project tasks
drop policy if exists "Project viewers read tasks" on public.project_tasks;
create policy "Project viewers read tasks" on public.project_tasks for select
  using (public.can_view_project(project_id));
drop policy if exists "Mentors create tasks" on public.project_tasks;
create policy "Mentors create tasks" on public.project_tasks for insert
  with check (public.is_admin() or public.is_project_mentor(project_id));
drop policy if exists "Assignees update own tasks" on public.project_tasks;
create policy "Assignees update own tasks" on public.project_tasks for update
  using (assignee_id = auth.uid())
  with check (assignee_id = auth.uid());
drop policy if exists "Mentors update tasks" on public.project_tasks;
create policy "Mentors update tasks" on public.project_tasks for update
  using (public.is_admin() or public.is_project_mentor(project_id))
  with check (public.is_admin() or public.is_project_mentor(project_id));
drop policy if exists "Admins delete tasks" on public.project_tasks;
create policy "Admins delete tasks" on public.project_tasks for delete
  using (public.is_admin() or public.is_project_mentor(project_id));

-- student submissions
drop policy if exists "Project viewers read submissions" on public.student_submissions;
create policy "Project viewers read submissions" on public.student_submissions for select
  using (student_id = auth.uid() or public.can_view_project(project_id));
drop policy if exists "Members submit work" on public.student_submissions;
create policy "Members submit work" on public.student_submissions for insert
  with check (student_id = auth.uid() and public.is_project_member(project_id));
drop policy if exists "Mentors review submissions" on public.student_submissions;
create policy "Mentors review submissions" on public.student_submissions for update
  using (public.is_admin() or public.is_project_mentor(project_id))
  with check (public.is_admin() or public.is_project_mentor(project_id));

-- deliverables & agreements
drop policy if exists "Project viewers read deliverables" on public.deliverables;
create policy "Project viewers read deliverables" on public.deliverables for select
  using (public.can_view_project(project_id));
drop policy if exists "Staff manage deliverables" on public.deliverables;
create policy "Staff manage deliverables" on public.deliverables for insert
  with check (public.is_admin() or public.is_project_mentor(project_id));
drop policy if exists "Staff update deliverables" on public.deliverables;
create policy "Staff update deliverables" on public.deliverables for update
  using (public.is_admin() or public.is_project_mentor(project_id))
  with check (public.is_admin() or public.is_project_mentor(project_id));

drop policy if exists "Project viewers read agreements" on public.agreements;
create policy "Project viewers read agreements" on public.agreements for select
  using (public.is_project_client(project_id) or public.is_project_mentor(project_id) or public.is_admin());
drop policy if exists "Admins manage agreements" on public.agreements;
create policy "Admins manage agreements" on public.agreements for all
  using (public.is_admin()) with check (public.is_admin());

-- invoices & payment records (admin-recorded; clients read-only)
drop policy if exists "Clients read invoices" on public.invoices;
create policy "Clients read invoices" on public.invoices for select
  using (public.is_project_client(project_id) or public.is_admin());
drop policy if exists "Admins manage invoices" on public.invoices;
create policy "Admins manage invoices" on public.invoices for all
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Clients read payments" on public.payment_records;
create policy "Clients read payments" on public.payment_records for select
  using (public.is_admin() or exists (
    select 1 from public.invoices i
    where i.id = invoice_id and public.is_project_client(i.project_id)));
drop policy if exists "Admins insert payments" on public.payment_records;
create policy "Admins insert payments" on public.payment_records for insert
  with check (public.is_admin());

-- reviews
drop policy if exists "Project viewers read reviews" on public.reviews;
create policy "Project viewers read reviews" on public.reviews for select
  using (public.can_view_project(project_id));
drop policy if exists "Members write reviews" on public.reviews;
create policy "Members write reviews" on public.reviews for insert
  with check (reviewer_id = auth.uid() and public.can_view_project(project_id));

-- mentors
drop policy if exists "Authenticated read mentors" on public.mentors;
create policy "Authenticated read mentors" on public.mentors for select
  using (auth.uid() is not null or public.is_admin());
drop policy if exists "Mentors manage own profile" on public.mentors;
create policy "Mentors manage own profile" on public.mentors for all
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

-- student experience records
drop policy if exists "Read own experience" on public.student_experience;
create policy "Read own experience" on public.student_experience for select
  using (user_id = auth.uid() or public.is_admin()
    or (project_id is not null and public.is_project_mentor(project_id)));
drop policy if exists "Staff issue experience" on public.student_experience;
create policy "Staff issue experience" on public.student_experience for insert
  with check (public.is_admin()
    or (project_id is not null and public.is_project_mentor(project_id)));
drop policy if exists "Admins manage experience" on public.student_experience;
create policy "Admins manage experience" on public.student_experience for update
  using (public.is_admin()) with check (public.is_admin());

-- notifications (created by admins / future server functions; users read+mark own)
drop policy if exists "Users read own notifications" on public.notifications;
create policy "Users read own notifications" on public.notifications for select
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "Users mark own notifications" on public.notifications;
create policy "Users mark own notifications" on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "Admins create notifications" on public.notifications;
create policy "Admins create notifications" on public.notifications for insert
  with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. HARDEN EXISTING POLICIES
-- ----------------------------------------------------------------------------

-- 8a. Profiles: was SELECT true (world-readable incl. resume_reference).
drop policy if exists "Users read profiles" on public.profiles;
drop policy if exists "Scoped profile reads" on public.profiles;
create policy "Scoped profile reads" on public.profiles for select using (
  auth.uid() = id
  or public.is_admin()
  or exists (
    select 1 from public.applications a
    join public.opportunities o on o.id = a.opportunity_id
    where a.student_id = profiles.id and o.created_by = auth.uid())
  or exists (
    select 1 from public.project_members pm
    where pm.user_id = profiles.id
      and pm.project_id in (
        select pm2.project_id from public.project_members pm2 where pm2.user_id = auth.uid()))
  or exists (
    select 1 from public.project_members pm
    join public.client_projects cp on cp.id = pm.project_id
    where pm.user_id = profiles.id and (cp.mentor_id = auth.uid() or public.is_project_mentor(cp.id)))
);

-- 8b. Applications: students may edit/withdraw ONLY, never set a decision.
drop policy if exists "Students withdraw own application" on public.applications;
drop policy if exists "Organizers update application status" on public.applications;
drop policy if exists "Students update own application safely" on public.applications;
create policy "Students update own application safely" on public.applications for update
  using (auth.uid() = student_id)
  with check (auth.uid() = student_id and status in ('Submitted', 'Withdrawn'));
drop policy if exists "Organizers update application status safely" on public.applications;
create policy "Organizers update application status safely" on public.applications for update
  using (
    public.is_admin()
    or exists (select 1 from public.opportunities o
      where o.id = opportunity_id and o.created_by = auth.uid()))
  with check (
    public.is_admin()
    or exists (select 1 from public.opportunities o
      where o.id = opportunity_id and o.created_by = auth.uid()));

-- 8c. Organization members: replace self-referential policy with helper.
drop policy if exists "Org admins manage members" on public.organization_members;
drop policy if exists "Members read own memberships" on public.organization_members;
create policy "Members read own memberships" on public.organization_members for select
  using (user_id = auth.uid() or public.is_admin()
    or public.org_member_role(organization_id, auth.uid()) in ('owner', 'admin'));
drop policy if exists "Org admins manage members" on public.organization_members;
create policy "Org admins manage members" on public.organization_members for all
  using (public.org_member_role(organization_id, auth.uid()) in ('owner', 'admin') or public.is_admin())
  with check (public.org_member_role(organization_id, auth.uid()) in ('owner', 'admin') or public.is_admin());

-- 8d. Bounded anon inserts (spam hygiene; true rate-limiting = edge function).
drop policy if exists "Anyone can submit listing report" on public.reported_listings;
create policy "Anyone can submit listing report" on public.reported_listings for insert
  with check (
    char_length(details) between 5 and 2000
    and char_length(reporter_email) between 5 and 254
    and position('@' in reporter_email) > 1);
drop policy if exists "Anyone insert inquiries" on public.partnership_inquiries;
create policy "Anyone insert inquiries" on public.partnership_inquiries for insert
  with check (
    char_length(message) between 5 and 4000
    and char_length(email) between 5 and 254
    and position('@' in email) > 1);
drop policy if exists "Anyone insert contact messages" on public.contact_messages;
create policy "Anyone insert contact messages" on public.contact_messages for insert
  with check (
    char_length(message) between 5 and 4000
    and char_length(email) between 5 and 254
    and position('@' in email) > 1);

-- ----------------------------------------------------------------------------
-- 9. MODERATION INTEGRITY: organiser-created opportunities always enter as
--    pending_review/pending; only admins can approve/feature/verify.
-- ----------------------------------------------------------------------------
create or replace function public.force_opportunity_moderation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() then
    return new;
  end if;
  if TG_OP = 'INSERT' then
    new.approval_status := 'pending';
    new.publication_status := 'pending_review';
    new.featured_status := false;
    new.organizer_verified := false;
  else
    -- UPDATE: non-admins cannot change moderation fields.
    new.approval_status := old.approval_status;
    new.publication_status := old.publication_status;
    new.featured_status := old.featured_status;
    new.organizer_verified := old.organizer_verified;
    new.verified_by := old.verified_by;
    new.last_verified_at := old.last_verified_at;
    new.verification_notes := old.verification_notes;
    new.verification_level := old.verification_level;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_opportunity_moderation_ins on public.opportunities;
create trigger trg_opportunity_moderation_ins
  before insert on public.opportunities
  for each row execute function public.force_opportunity_moderation();
drop trigger if exists trg_opportunity_moderation_upd on public.opportunities;
create trigger trg_opportunity_moderation_upd
  before update on public.opportunities
  for each row execute function public.force_opportunity_moderation();

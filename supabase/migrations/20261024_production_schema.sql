-- ============================================================================
-- CAMPUSLAUNCH PRODUCTION POSTGRESQL SCHEMA WITH ROW-LEVEL SECURITY (RLS)
-- Migration: 20261024_production_schema.sql
-- Target Database: PostgreSQL 15+ / Supabase
-- Compliance: India Digital Personal Data Protection (DPDP) Act 2023 & ISO/IEC 27001
-- ============================================================================

-- Enable pgcrypto for UUID generation and cryptographic security
create extension if not exists "pgcrypto";

-- ============================================================================
-- 1. USER ROLES TABLE (Separated from public profiles to prevent privilege escalation)
-- ============================================================================
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('student', 'organizer', 'admin')),
  assigned_at timestamptz not null default now(),
  assigned_by uuid references auth.users(id) on delete set null
);

comment on table public.user_roles is 'Enforces strictly isolated authorization roles. Users cannot edit their own role.';

-- Helper function to check if the current caller is an authorized administrator
create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = 'admin'
  );
$$;

-- Helper function to check if the current caller is an organizer
create or replace function public.is_organizer()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role in ('organizer', 'admin')
  );
$$;

-- ============================================================================
-- 2. STUDENT & USER PROFILES
-- ============================================================================
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  college text not null default '',
  degree text not null default '',
  graduation_year integer check (graduation_year is null or (graduation_year >= 2000 and graduation_year <= 2035)),
  bio text not null default '',
  skills text[] not null default '{}',
  interests text[] not null default '{}',
  github_url text default '',
  linkedin_url text default '',
  portfolio_url text default '',
  resume_reference text default '',
  consent_given_at timestamptz default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 3. ORGANIZATIONS TABLE
-- ============================================================================
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  website text not null default '',
  contact_email text not null,
  organization_type text not null check (organization_type in ('company', 'college', 'student_club', 'community')),
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected')),
  verified_at timestamptz,
  verified_by uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- 3b. ORGANIZATION MEMBERS TABLE (Associates organizers with organizations)
-- ============================================================================
create table if not exists public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  membership_role text not null default 'member' check (membership_role in ('owner', 'admin', 'member')),
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

-- ============================================================================
-- 4. OPPORTUNITIES TABLE
-- ============================================================================
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  type text not null check (type in ('hackathon', 'internship')),
  description text not null,
  organization_id uuid references public.organizations(id) on delete cascade,
  organization_name text not null,
  organizer_verified boolean not null default false,
  verification_level text not null default 'unverified' check (verification_level in ('unverified', 'community_vetted', 'official_partner')),
  last_verified_at timestamptz,
  verified_by uuid references auth.users(id) on delete set null,
  verification_notes text default '',
  category text not null,
  skills text[] not null default '{}',
  eligibility text not null default '',
  mode text not null check (mode in ('online', 'offline', 'hybrid')),
  location text not null default 'Online',
  application_type text not null check (application_type in ('internal', 'external')),
  external_application_url text,
  source_url text,
  registration_start date,
  registration_deadline date not null,
  start_date date,
  end_date date,
  duration text,
  compensation_type text not null default 'none' check (compensation_type in ('paid', 'stipend', 'prize', 'unpaid', 'none')),
  compensation_details text,
  openings_count integer,
  problem_statement text,
  requirements text,
  responsibilities text,
  schedule text,
  rules text,
  team_size text,
  publication_status text not null default 'draft' check (publication_status in ('draft', 'pending_review', 'published', 'closed', 'archived')),
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected', 'suspended')),
  featured_status boolean not null default false,
  is_sample boolean not null default false, -- Explicitly flags demo seed data vs genuine production opportunities
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_opportunities_lookup on public.opportunities (type, publication_status, approval_status, registration_deadline);
create index if not exists idx_opportunities_slug on public.opportunities (slug);

-- ============================================================================
-- 5. APPLICATIONS TABLE
-- ============================================================================
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  cover_letter text not null,
  resume_reference text not null,
  portfolio_url text default '',
  answers jsonb not null default '{}'::jsonb,
  applicant_consent boolean not null default true,
  status text not null default 'Submitted' check (status in ('Submitted', 'Under Review', 'Shortlisted', 'Selected', 'Rejected', 'Withdrawn')),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (opportunity_id, student_id)
);

create index if not exists idx_applications_student on public.applications (student_id);
create index if not exists idx_applications_opp on public.applications (opportunity_id);

-- ============================================================================
-- 6. SAVED OPPORTUNITIES (Bookmarks)
-- ============================================================================
create table if not exists public.saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

-- ============================================================================
-- 7. REPORTED LISTINGS (Trust & Safety Grievance Queue)
-- ============================================================================
create table if not exists public.reported_listings (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  reported_by uuid references auth.users(id) on delete set null,
  reporter_email text not null,
  category text not null check (category in ('scam_fraud', 'misleading_stipend', 'broken_link', 'inappropriate_content', 'other')),
  details text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved', 'dismissed')),
  moderator_notes text default '',
  resolved_by uuid references auth.users(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 8. MODERATION AUDIT LOGS (Immutable record of administrative decisions)
-- ============================================================================
create table if not exists public.moderation_audit_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('approve_opp', 'reject_opp', 'feature_opp', 'unfeature_opp', 'suspend_opp', 'verify_org', 'revoke_org', 'resolve_report')),
  target_id uuid not null,
  target_type text not null check (target_type in ('opportunity', 'organization', 'report')),
  notes text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- 9. DATA DELETION REQUESTS (DPDP Act 2023 / GDPR Right to Erasure)
-- ============================================================================
create table if not exists public.data_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_email text not null,
  reason text,
  status text not null default 'pending' check (status in ('pending', 'processing', 'completed')),
  requested_at timestamptz not null default now(),
  completed_at timestamptz
);

-- ============================================================================
-- 10. INQUIRIES & CONTACT MESSAGES
-- ============================================================================
create table if not exists public.partnership_inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  organization text not null,
  email text not null,
  inquiry_type text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

-- ============================================================================
-- ROW-LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
alter table public.user_roles enable row level security;
alter table public.profiles enable row level security;
alter table public.organizations enable row level security;
alter table public.organization_members enable row level security;
alter table public.opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.reported_listings enable row level security;
alter table public.moderation_audit_logs enable row level security;
alter table public.data_deletion_requests enable row level security;
alter table public.partnership_inquiries enable row level security;
alter table public.contact_messages enable row level security;

-- 1. USER ROLES: Public can read own role; only super-admin can insert/modify
create policy "Users read own role" on public.user_roles
  for select using (auth.uid() = user_id or public.is_admin());

-- 2. PROFILES: Anyone authenticated can read basic profile; users edit ONLY their own profile
create policy "Users read profiles" on public.profiles
  for select using (true);

create policy "Users insert own profile" on public.profiles
  for insert with check (auth.uid() = id);

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- 3. ORGANIZATIONS: Everyone can read verified orgs; organizers manage their own
create policy "Public read verified organizations" on public.organizations
  for select using (verification_status = 'verified' or created_by = auth.uid() or public.is_admin());

create policy "Organizers insert organizations" on public.organizations
  for insert with check (auth.uid() = created_by or public.is_admin());

create policy "Organizers update own organization" on public.organizations
  for update using (created_by = auth.uid() or public.is_admin());

-- 3b. ORGANIZATION MEMBERS: Members can view their memberships; admins manage all
create policy "Members read own memberships" on public.organization_members
  for select using (user_id = auth.uid() or public.is_admin());

create policy "Org admins manage members" on public.organization_members
  for all using (
    exists (
      select 1 from public.organization_members
      where organization_id = public.organization_members.organization_id
        and user_id = auth.uid()
        and membership_role in ('owner', 'admin')
    ) or public.is_admin()
  );

-- 4. OPPORTUNITIES: Public reads ONLY published & approved opportunities; organizers manage own
create policy "Public read published opportunities" on public.opportunities
  for select using (
    (publication_status = 'published' and approval_status = 'approved')
    or created_by = auth.uid()
    or public.is_admin()
  );

create policy "Organizers create opportunities" on public.opportunities
  for insert with check (
    (auth.uid() = created_by and public.is_organizer())
    or public.is_admin()
  );

create policy "Organizers update own opportunities" on public.opportunities
  for update using (
    created_by = auth.uid() or public.is_admin()
  );

create policy "Organizers delete own opportunities" on public.opportunities
  for delete using (
    created_by = auth.uid() or public.is_admin()
  );

-- 5. APPLICATIONS: Students manage own; Organizers read ONLY applications for their opportunities!
create policy "Students insert applications" on public.applications
  for insert with check (
    auth.uid() = student_id
    and exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id
        and o.publication_status = 'published'
        and o.approval_status = 'approved'
        and o.registration_deadline >= current_date
    )
  );

create policy "Students view own applications" on public.applications
  for select using (
    auth.uid() = student_id
    or exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id and o.created_by = auth.uid()
    )
    or public.is_admin()
  );

create policy "Organizers update application status" on public.applications
  for update using (
    exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id and o.created_by = auth.uid()
    )
    or public.is_admin()
  );

create policy "Students withdraw own application" on public.applications
  for update using (auth.uid() = student_id);

-- 6. SAVED ITEMS
create policy "Users manage own saved items" on public.saved_opportunities
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- 7. REPORTED LISTINGS
create policy "Anyone can submit listing report" on public.reported_listings
  for insert with check (true);

create policy "Only admins view and manage reports" on public.reported_listings
  for all using (public.is_admin());

-- 8. AUDIT LOGS
create policy "Only admins read audit logs" on public.moderation_audit_logs
  for select using (public.is_admin());

create policy "Only admins insert audit logs" on public.moderation_audit_logs
  for insert with check (public.is_admin());

-- 9. DATA DELETION REQUESTS
create policy "Users submit own deletion request" on public.data_deletion_requests
  for insert with check (auth.uid() = user_id);

create policy "Users view own deletion request" on public.data_deletion_requests
  for select using (auth.uid() = user_id or public.is_admin());

-- 10. INQUIRIES & CONTACT MESSAGES
create policy "Anyone insert inquiries" on public.partnership_inquiries for insert with check (true);
create policy "Only admins view inquiries" on public.partnership_inquiries for select using (public.is_admin());

create policy "Anyone insert contact messages" on public.contact_messages for insert with check (true);
create policy "Only admins view contact messages" on public.contact_messages for select using (public.is_admin());

-- ============================================================================
-- HELPER ADMIN BOOTSTRAP PROCEDURE
-- Run in Supabase SQL Editor once after signing up:
-- SELECT public.bootstrap_admin('your-admin-email@example.com');
-- ============================================================================
create or replace function public.bootstrap_admin(admin_email text)
returns text
language plpgsql
security definer
as $$
declare
  target_user_id uuid;
begin
  select id into target_user_id from auth.users where email = admin_email;
  if target_user_id is null then
    return 'Error: No auth user found with email ' || admin_email;
  end if;

  insert into public.user_roles (user_id, role, assigned_at)
  values (target_user_id, 'admin', now())
  on conflict (user_id) do update set role = 'admin', assigned_at = now();

  return 'Success: Granted ADMIN role to ' || admin_email;
end;
$$;

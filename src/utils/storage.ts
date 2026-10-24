import { UserProfile } from '../types';

export const TODAY_ISO = '2026-10-24';

export function safeGetStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`[CampusLaunch] Failed reading key "${key}" from localStorage:`, err);
    return fallback;
  }
}

export function safeSetStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[CampusLaunch] Failed writing key "${key}" to localStorage:`, err);
  }
}

export function generateUuid(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'cl-' + Math.random().toString(36).substring(2, 9) + '-' + Date.now().toString(36);
}

export function slugify(input: string): string {
  const base = (input || 'opportunity')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  const suffix = Math.random().toString(36).substring(2, 6);
  return `${base}-${suffix}`;
}

export function formatDateIN(dateString?: string, includeTime = false): string {
  if (!dateString) return 'Not specified';
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    const options: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    };
    if (includeTime) {
      options.hour = '2-digit';
      options.minute = '2-digit';
      options.hour12 = true;
    }
    return d.toLocaleDateString('en-IN', options);
  } catch {
    return dateString;
  }
}

export function isOpportunityExpired(deadlineStr?: string, pubStatus?: string): boolean {
  if (pubStatus === 'closed' || pubStatus === 'archived') return true;
  if (!deadlineStr) return false;
  const deadline = new Date(deadlineStr);
  const now = new Date(TODAY_ISO);
  deadline.setHours(23, 59, 59, 999);
  now.setHours(0, 0, 0, 0);
  return deadline < now;
}

export function getDaysRemaining(deadlineStr?: string): { days: number; text: string; urgent: boolean } | null {
  if (!deadlineStr) return null;
  const deadline = new Date(deadlineStr);
  const now = new Date(TODAY_ISO);
  deadline.setHours(23, 59, 59, 999);
  now.setHours(0, 0, 0, 0);
  
  const diffTime = deadline.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { days: diffDays, text: 'Registration Closed', urgent: false };
  }
  if (diffDays === 0) {
    return { days: 0, text: 'Closing Today!', urgent: true };
  }
  if (diffDays === 1) {
    return { days: 1, text: 'Closing Tomorrow!', urgent: true };
  }
  if (diffDays <= 3) {
    return { days: diffDays, text: `${diffDays} days left`, urgent: true };
  }
  return { days: diffDays, text: `${diffDays} days left`, urgent: false };
}

export function isValidUrl(urlStr?: string): boolean {
  if (!urlStr || urlStr.trim() === '') return true;
  try {
    const u = new URL(urlStr);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidEmail(emailStr?: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr || '');
}

export function calculateProfileCompletion(profile?: UserProfile | null): {
  percentage: number;
  missingFields: string[];
} {
  if (!profile) return { percentage: 0, missingFields: ['Sign in to build profile'] };

  const items: { label: string; passed: boolean }[] = [
    { label: 'Full Name', passed: Boolean(profile.fullName?.trim()) },
    { label: 'College / Institute', passed: Boolean(profile.college?.trim()) },
    { label: 'Degree / Branch', passed: Boolean(profile.degree?.trim()) },
    { label: 'Graduation Year', passed: Boolean(profile.graduationYear && profile.graduationYear >= 2020) },
    { label: 'Bio / Objective', passed: Boolean(profile.bio?.trim() && profile.bio.length >= 10) },
    { label: 'Technical Skills (at least 2)', passed: Array.isArray(profile.skills) && profile.skills.length >= 2 },
    { label: 'Portfolio or GitHub Link', passed: Boolean(profile.githubUrl?.trim() || profile.portfolioUrl?.trim() || profile.linkedinUrl?.trim()) },
    { label: 'Resume Reference', passed: Boolean(profile.resumeReference?.trim()) },
  ];

  const completed = items.filter((i) => i.passed).length;
  const missing = items.filter((i) => !i.passed).map((i) => i.label);
  const percentage = Math.round((completed / items.length) * 100);

  return { percentage, missingFields: missing };
}

export const SUPABASE_MIGRATION_SQL = `-- CampusLaunch Production Relational Schema & Row-Level Security (RLS)
-- File: supabase/migrations/001_campuslaunch_schema_and_rls.sql

create extension if not exists "pgcrypto";

-- 1. SECURE USER ROLES TABLE
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'organizer', 'admin')),
  assigned_at timestamptz not null default now()
);

-- 2. STUDENT PROFILES TABLE
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  avatar_url text,
  college text default '',
  degree text default '',
  graduation_year integer check (graduation_year is null or (graduation_year >= 2000 and graduation_year <= 2035)),
  bio text default '',
  skills text[] default '{}',
  interests text[] default '{}',
  github_url text default '',
  linkedin_url text default '',
  portfolio_url text default '',
  resume_reference text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. ORGANIZATIONS TABLE
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  website text default '',
  contact_email text not null,
  organization_type text not null check (organization_type in ('company', 'college', 'student_club', 'community')),
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. OPPORTUNITIES TABLE
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  type text not null check (type in ('hackathon', 'internship')),
  description text not null,
  organization_id uuid references public.organizations(id) on delete cascade,
  organization_name text not null,
  organizer_verified boolean not null default false,
  category text not null,
  skills text[] not null default '{}',
  eligibility text not null default '',
  mode text not null check (mode in ('online', 'offline', 'hybrid')),
  location text not null default 'Online',
  application_type text not null check (application_type in ('internal', 'external')),
  external_application_url text,
  registration_start date,
  registration_deadline date not null,
  start_date date,
  end_date date,
  duration text,
  compensation_type text check (compensation_type in ('paid', 'stipend', 'prize', 'unpaid', 'none')),
  compensation_details text,
  openings_count integer,
  problem_statement text,
  requirements text,
  responsibilities text,
  schedule text,
  rules text,
  team_size text,
  publication_status text not null default 'published' check (publication_status in ('draft', 'pending_review', 'published', 'closed', 'archived')),
  approval_status text not null default 'approved' check (approval_status in ('pending', 'approved', 'rejected', 'suspended')),
  featured_status boolean not null default false,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_opportunities_public on public.opportunities (type, publication_status, approval_status, registration_deadline);

-- 5. APPLICATIONS TABLE
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  student_id uuid not null references auth.users(id) on delete cascade,
  cover_letter text not null,
  resume_reference text,
  portfolio_url text,
  status text not null default 'Submitted' check (status in ('Submitted', 'Under Review', 'Shortlisted', 'Selected', 'Rejected', 'Withdrawn')),
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (opportunity_id, student_id)
);

-- 6. SAVED OPPORTUNITIES TABLE
create table if not exists public.saved_opportunities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

-- 7. REPORTED LISTINGS TABLE
create table if not exists public.reported_listings (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  reported_by uuid references auth.users(id) on delete set null,
  category text not null,
  details text not null,
  status text not null default 'new' check (status in ('new', 'reviewed', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

-- RLS POLICIES
alter table public.user_roles enable row level security;
alter table public.profiles enable row level security;
alter table public.opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.reported_listings enable row level security;
`;

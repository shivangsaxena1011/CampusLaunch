# CampusLaunch — Phase 1 Repository Audit

Date: 2026-12-13 · Branch: `feat/youth-forge-transformation` · Baseline commit: `7219fd4`
Deployment inspected: https://campuslaunch.yuvaforge.workers.dev/ (SPA shell only; no env/config visible)

## 1. Stack & structure (verified)

| Area | Finding |
|---|---|
| Framework | React 19.3 + TypeScript + Vite 8, Tailwind CSS 3.4, `lucide-react` |
| Routing | **Custom state routing** in `src/App.tsx` (`currentRoute` string). No React Router. `navigate()` does not `pushState` — refresh/back-button lose the route. Existing paths preserved by this transformation: `/`, `/hackathons`, `/internships`, `/hackathons/:slug`, `/internships/:slug`, `/dashboard[/applications\|/saved\|/profile]`, `/organizer`, `/admin`, `/resources`, `/organizations`, `/about`, `/contact`, `/login`, `/signup`, `/privacy`, `/terms` |
| Build baseline | `npm run build` ✅ (463 kB JS / 120 kB gzip). `npm run lint` (oxlint) ⚠️ warnings only (unused imports/vars) |
| Pages | Home, Discovery, OpportunityDetail, StudentDashboard (760 lines), OrganizerPortal (796), AdminDashboard (553), Resources, Organizations, About, Contact, Auth, Policy |
| Components | Navbar, Footer, CampusLaunchLogo (SVG suite, 262 lines), OpportunityCard, StatusBadge, ToastContainer; modals: InternalApplication, ExternalRedirect, Report, OpportunityPreview, SqlMigration |
| Data | `src/data/mockData.ts` is already zero-mock (all arrays empty). **All runtime state lives in LocalStorage** under `campuslaunch_v4_clean_*` (12 collections + active account id), persisted by 12 effects in `App.tsx` |
| Supabase usage | Client created in `src/lib/supabase.ts`. **Only two real usages:** auth session sync and `logModerationAudit` insert. `fetchUserRoleFromDatabase()` exists but is **never called**. No `.from()` data queries anywhere — opportunities/applications/etc. are never read from or written to the database |
| DB schema | `supabase/migrations/20261024_production_schema.sql` (423 lines): `user_roles`, `profiles`, `organizations`, `organization_members`, `opportunities`, `applications`, `saved_opportunities`, `reported_listings`, `moderation_audit_logs`, `data_deletion_requests`, `partnership_inquiries`, `contact_messages` + RLS + `is_admin()/is_organizer()` + `bootstrap_admin()` |

## 2. Critical security findings (must fix)

1. **Privilege escalation via user metadata (critical).** `App.tsx:115,134` and `AuthPage.tsx:82` derive the role from `session.user.user_metadata.role`. Auth metadata is user-writable (`supabase.auth.updateUser({data:{role:'admin'}})` / sign-up metadata), so **any user can self-assign `admin`**. The correctly-isolated `user_roles` table + `fetchUserRoleFromDatabase()` helper exist but are unused. → Fix: role **only** from `user_roles`; sign-up metadata whitelists requested role to `student|client|organizer` (never `admin`/`mentor`); DB trigger creates the role row.
2. **LocalStorage passwordless authentication fallback (critical).** `AuthPage.tsx:97-115`: if Supabase is unconfigured (or fails), *any* email+6-char password signs in — creating an account on the spot if the email is new, and never checking a password against an existing local account. `handleSignup` in `App.tsx` creates local accounts with client-chosen role, stored in LocalStorage. → Fix: remove entirely. No backend configured ⇒ auth actions fail with an explicit notice; nothing is faked.
3. **Sensitive/business data in LocalStorage.** Accounts, profiles (resume references), applications, audit logs, deletion requests all persisted client-side and freely editable in devtools. → Fix: remove all LocalStorage persistence (except Supabase's own session storage). Data lives in Postgres under RLS.
4. **`bootstrap_admin(email)` is a SECURITY DEFINER function callable by any authenticated user** (default EXECUTE grants). Any signed-in user could promote anyone to admin. → Fix: `REVOKE EXECUTE ... FROM PUBLIC, anon, authenticated` in new migration (only the SQL-editor/postgres owner can run it).
5. **RLS weaknesses in existing schema:**
   - `profiles`: `SELECT using(true)` — every profile (incl. resume_reference) world-readable to anon. → Tighten: own / admin / organizer-of-their-application / project teammates.
   - `applications`: two overlapping UPDATE policies; the student one has no `WITH CHECK`, so a student could update own application to `Selected`. → Replace with student-can-only-withdraw + organizer/admin policies with proper `WITH CHECK`.
   - `reported_listings`, `partnership_inquiries`, `contact_messages`: `INSERT check(true)` unbounded (spam). → Bounded length/format checks in new migration. (True rate-limiting needs an edge function — recorded as pending, not claimed.)
   - `organization_members` policy is self-referential/recursive-prone. → Replace with SECURITY DEFINER membership helper.
   - `modified audit`: admin insert policy requires `is_admin()` but the client inserts with `admin_id = currentUser.id` where role came from metadata — after fix #1, server enforces this correctly.
6. **Hardcoded "today" breaks deadlines:** `TODAY_ISO = '2026-10-24'` in `storage.ts` drives `isOpportunityExpired/getDaysRemaining`. After that date every opportunity shows "Registration Closed". → Fix: real current date.
7. **Stale duplicated schema string:** `SUPABASE_MIGRATION_SQL` in `storage.ts` (100+ lines) diverges from the real migration and is shown by `SqlMigrationModal`. → Replace modal content with pointers to the versioned migration files.
8. **Routing/history:** no `pushState`/popstate, no scroll restoration, query strings (`?q=`, `?category=`) ride inside the route string ad-hoc. → Keep custom router (preserve all links) but sync with History API. No new router dependency.

## 3. Invented-information findings (must remove — trust)

`src/config/branding.ts` fabricates: legal name "CampusLaunch Technologies Private Limited", Bengaluru address, phone number, `support@/grievance@/partnerships@campuslaunch.in` emails, social links (`github.com/yuvaforge/CampusLaunch` — wrong org — and LinkedIn/Twitter/Discord), `foundedYear: 2026`, and badges claiming **"DPDP Act 2023 Compliant"** (also asserted in README, HomePage, AuthPage, PolicyPage). AboutPage says "Bhopal headquarters" while footer says Bengaluru — internally inconsistent. Per brief: never invent company info, never claim DPDP compliance without review. → Fix: branding config only contains verified facts (brand names, taglines, real repo URL); contact via the in-app contact form; privacy copy softened to describe practices without a compliance claim.

## 4. Duplication / unfinished

- `App.tsx` is a 940-line god component (state + 12 persistence effects + all handlers + router).
- Two different "SQL" sources (migration file vs embedded string).
- `mockData.ts` is vestigial (all empty) but kept as the empty-state seed — replaced by repository layer.
- `App.css` (184 lines) appears unused by `main.tsx` (check before deleting).
- OrganizerPortal/Admin/Student dashboards work against the LocalStorage collections only; no Supabase reads, so the deployed site cannot show real multi-user data.

## 5. What is worth preserving (keep)

- Zero-fake-data stance, empty states, sample-data flagging, compensation transparency (`unpaid` never shown as paid), external-application warning modal, report/scam flow, audit-log concept, profile-completion calculator, application status model, organizer preview modal, resources content, the `user_roles` + `is_admin()` server-side pattern, Supabase schema foundation, brand SVG logo suite, all existing routes/bookmarks.

## 6. Deployment/config unknowns (cannot verify from repo)

- Whether the workers.dev deployment has `VITE_SUPABASE_URL/ANON_KEY` set, and whether the 20261024 migration was applied to that Supabase project. The code must behave honestly in both cases: configured ⇒ real DB; not configured ⇒ public pages render, auth/mutations are refused with a clear notice (no silent local fallback).
- No Storage buckets, Edge Functions, or email templates exist in-repo. File uploads therefore remain reference-URL based (resume/portfolio/GitHub links) — unchanged from current behaviour.

## 7. Implementation plan (phased)

See `docs/IMPLEMENTATION_PLAN.md` for the phase checklist and status.

# Youth Forge × CampusLaunch

**Building opportunities. Forging futures.**
*Where student talent meets real-world work.*

[Youth Forge](https://github.com/shivangsaxena1011) is the parent company — a digital services practice
(websites, applications, e-commerce, UI/UX, SaaS and custom software) delivered by mentored student teams.
**CampusLaunch** is its flagship student platform: verified internships and hackathons, skill-based
discovery, application tracking, and a structured path onto real client projects with named
responsibilities, deadlines and mentors.

Live deployment: https://campuslaunch.yuvaforge.workers.dev/

> No fake statistics, testimonials, clients or partnerships are shown anywhere on this platform.
> Opportunities appear only when published and moderation-approved; unpaid work is labelled unpaid.

---

## Brand architecture

| Brand | Role |
|---|---|
| **Youth Forge** | Parent: technology services, product delivery, mentorship, client relationships. Tagline: *Building opportunities. Forging futures.* |
| **CampusLaunch** | Flagship student platform: opportunities, applications, project workspace. Tagline: *Where student talent meets real-world work.* |

Design system: deep charcoal-violet surfaces (`#080713`, `#120D24`, `#21123B`), electric violet
(`#8B5CF6`, `#A78BFA`) and cyan (`#22D3EE`) accents, Space Grotesk headings + Inter body text,
glass panels, and a lazy-loaded React Three Fiber 3D hero (procedural geometry, reduced-motion
fallback, mounts only when on-screen).

## Quick start

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase values
npm run dev                  # http://localhost:5173
npm run build                # production build
npm run lint                 # oxlint
```

Without Supabase env vars the public site still renders, but sign-in and all submissions are
disabled with an explicit notice — by design. There is **no LocalStorage authentication fallback**
and no client-side persistence of user data.

## Database & authentication (Supabase)

Apply these migrations **in order** in the Supabase SQL Editor:

1. `supabase/migrations/20261024_production_schema.sql` — original CampusLaunch schema + RLS
2. `supabase/migrations/20261213_youth_forge_ecosystem.sql` — Youth Forge ecosystem: client/mentor
   roles, business inquiries, client projects, milestones, tasks, team members, submissions,
   deliverables, agreements, invoices, payment records, reviews, mentors, experience records,
   notifications; hardened RLS; server-side sign-up role provisioning; moderation-forcing trigger.
3. `supabase/migrations/20261214_google_oauth_role_claim.sql` — lets Google OAuth sign-ups claim the student/client/organizer role they picked before redirect (never admin/mentor). For Google sign-in, also enable the Google provider in Supabase Auth (OAuth client from Google Cloud Console; redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`).

Security model:

- Roles (`student | client | organizer | mentor | admin`) live in `public.user_roles` and are
  enforced by PostgreSQL Row-Level Security. **User metadata is never trusted for authorization** —
  sign-ups may only *request* `student`, `client` or `organizer`; the database trigger whitelists
  the request and downgrades anything else (including `admin`) to `student`.
- `admin`/`mentor` are granted only by an administrator in SQL. `bootstrap_admin()` is revoked
  from RPC access.
- Students see only their own data; organisers only their applicants; clients only their projects;
  project members/mentors only their project. Administrative actions are audit-logged.
- The frontend uses only the anon key. **Never expose the service-role key in frontend code.**
- Payments are **not** processed online: invoices are issued and payment records entered manually
  by an administrator after off-platform confirmation. The UI never fabricates a payment.

See `docs/AUDIT.md` (what was wrong and what changed) and `docs/IMPLEMENTATION_PLAN.md`
(incl. the honest list of pending items: Storage buckets, email templates, rate-limit edge
function, server-side account erasure, mentor picker UI).

## Routes

Public: `/`, `/services`, `/hackathons`, `/internships`, `/hackathons/:slug`, `/internships/:slug`,
`/resources`, `/organizations`, `/about`, `/contact`, `/privacy`, `/terms`, `/login`, `/signup`

Role workspaces: student `/dashboard*` + `/projects` · client `/client` · organizer `/organizer` ·
mentor `/projects` · admin `/admin`

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS · React Three Fiber / Drei / Three.js (lazy hero) ·
Motion · Supabase (PostgreSQL + Auth + RLS) · Cloudflare deployment · `_redirects` SPA fallback included.

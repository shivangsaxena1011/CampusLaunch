# Youth Forge × CampusLaunch — Implementation Plan & Status

Branch: `feat/youth-forge-transformation` (not pushed, not deployed)
Audit: `docs/AUDIT.md`

## Phase status

| Phase | Scope | Status |
|---|---|---|
| 1 | Full audit + plan | ✅ Done — `docs/AUDIT.md` |
| 2 | Brand identity, design system, premium landing | ✅ Done — dark forge theme (`#080713/#120D24/#21123B/#8B5CF6/#A78BFA/#22D3EE`), Space Grotesk + Inter, all 15 landing sections, invented branding/contact/compliance claims removed |
| 3 | 3D hero & animation | ✅ Done — React Three Fiber + Drei + Three.js lazy chunk, GSAP not needed (Motion used instead), IntersectionObserver mount/unmount, `prefers-reduced-motion` static fallback, DPR capped [1, 1.75] |
| 4 | Student platform | ✅ Done (code) — profile, skills, college/graduation, GitHub/LinkedIn/portfolio/resume refs, discovery + detail (mentorship/outcomes/compensation), applications + tracking, saved items, skill matching via filters, project history + experience records in dashboard/workspace |
| 5 | Client services & inquiry | ✅ Done (code) — `/services` with full inquiry form, lifecycle visualisation, `/client` dashboard (milestones, team, deliverables, agreements, invoices/payment records). No online payment, no fabricated confirmations |
| 6 | Project teams | ✅ Done (code) — `/projects` workspace: memberships, roles, tasks (start/submit), submissions with mentor review, mentor queue, admin quick tools |
| 7 | Database, auth & security | ✅ Done (code + tested) — role only from `user_roles`; sign-up trigger whitelists requested roles and downgrades `admin`/`mentor` requests; LocalStorage auth + persistence removed; `bootstrap_admin` RPC revoked; profile/application/org RLS hardened; moderation-forcing trigger; new ecosystem migration. **Verified against a real local PostgreSQL instance** (both migrations + RLS behaviour tests pass) |
| 8 | Admin dashboard | ✅ Done (code) — existing modules + new Client Projects & Business Inquiries tab: convert inquiries, advance stages, review submissions |
| 9 | Responsive/perf/a11y | 🟡 Partial — responsive layouts, focus-visible styles, reduced-motion support, lazy 3D, route smoke tests pass. **Pending:** real-device testing, Lighthouse pass, screen-reader audit |
| 10 | Production build & deploy verification | 🟡 Build ✅ (`npm run build`, `npm run lint` exit 0). **Not deployed** per brief |

## Deliberately NOT implemented / pending (honest list)

1. **Live Supabase project provisioning** — no credentials exist in the repo. Until `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY` are set in the deployment environment and both migrations are applied (in order) in the Supabase SQL Editor, the site renders publicly but sign-in/submissions are refused with an explicit notice. This is intentional: no LocalStorage fakery.
2. **File uploads** — résumé/portfolio remain reference URLs (as before). Supabase Storage buckets with scoped policies are a follow-up; no bucket policies are claimed today.
3. **Payments** — invoices/payment records are admin-recorded after off-platform confirmation. No payment gateway integration.
4. **Email** — password reset + verification rely on Supabase Auth email templates configured in the Supabase dashboard (not in repo).
5. **Rate limiting** — anon insert forms have DB length/format checks + honeypots; true rate limiting needs an Edge Function.
6. **Account erasure completion** — the dashboard registers a request and marks it `processing`; final Auth-user deletion must run server-side via the Auth Admin API (service role must never ship in frontend code).
7. **Mentor assignment UI** — admins set `mentor_id` via SQL today; a mentor-picker in Admin is a follow-up.
8. **Notifications creation UI** — table + read policies exist; producers (admin actions/edge functions) are hooks for follow-up work.

## Route map (all links verified working in code)

Public: `/` `/services` `/hackathons` `/internships` `/hackathons/:slug` `/internships/:slug` `/resources` `/organizations` `/about` `/contact` `/privacy` `/terms` `/login` `/signup`
Student: `/dashboard` `/dashboard/applications` `/dashboard/saved` `/dashboard/profile` `/projects`
Client: `/client` · Organizer: `/organizer` · Mentor: `/projects` · Admin: `/admin`

## Verification performed

- `npm run build` ✅ (main bundle 569 kB / 152 kB gzip; 3D scene lazy chunk 947 kB / 251 kB gzip, loaded only when hero is on-screen)
- `npm run lint` ✅ exit 0 (warnings only, mostly pre-existing unused imports in legacy pages)
- PostgreSQL grammar parse of both migrations ✅
- Live PostgreSQL test (embedded): both migrations apply in order; metadata `requested_role=admin` → `student`; client role + row provisioned; non-admin project insert blocked by RLS; clients see only own projects; organiser self-approval forced to `pending_review`; anon profile reads return 0 rows; applicant cannot set own application to `Selected`; applicant can withdraw ✅
- `vite preview` smoke test: `/`, `/services`, `/internships`, `/dashboard`, `/client`, `/projects`, `/admin`, `/login`, unknown route all serve the SPA ✅

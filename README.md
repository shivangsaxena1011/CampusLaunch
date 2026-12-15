# CampusLaunch

**Launch Your Career. Build Your Future.**

CampusLaunch is a standalone student internship and practical project-opportunity platform built for college students, undergraduates, and freshers. It connects learners with verified internship tracks across 14 technical domains, structured application and resume workflows, and ethical mentorship under **"Build Your Project With CampusLaunch"**.

---

## Features

- **14 Technical Internship Domains**: Frontend, Backend, Full Stack, Python, Java, AI/ML, Data Science & Analytics, Cybersecurity, Cloud Computing, UI/UX Design, Mobile App Development, DevOps, Software Testing & QA, and Database Management.
- **Transparent Internship Listings**: Displays role descriptions, required skills, eligibility, duration, and remote/hybrid/on-site work modes. Stipends, vacancy counts, and deadlines appear only when confirmed, and sample preview listings are visibly badged.
- **Structured Application Workflow & Private Resume Storage**: Collects academic course/year details, technical skills, GitHub/LinkedIn links, motivation statement, explicit applicant consent, and PDF/DOC/DOCX resume uploads stored privately via Supabase Storage with signed URL access and duplicate-application prevention.
- **Build Your Project With CampusLaunch**: Dedicated mentorship track for students who need help choosing a topic, scoping architecture, building a working prototype, writing documentation, or deploying a project across 8 technical categories.
- **Interactive 3D Launchpad Hero**: Adaptive WebGL scene featuring the CampusLaunch career rocket, project blueprint slab, and graduation cap/track emblem with mobile performance scaling and reduced-motion support.
- **Role-Based Dashboards & Security**:
  - **Students**: Saved internships, application status tracking, profile completion, and data-erasure requests.
  - **Organizers / Moderators / Admins**: Internship creation and moderation queue, signed-URL applicant resume review, student project inquiry tracking, report handling, and moderation audit logs backed by PostgreSQL Row-Level Security (RLS).

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS 3, Lucide Icons, Three.js (`@react-three/fiber` + `@react-three/drei`)
- **Backend & Database**: Supabase (PostgreSQL, Row-Level Security, Supabase Auth with Email/Password + Google OAuth, Private Storage Buckets)
- **Linting, Testing & Hosting**: Oxlint, Node.js Built-in Test Runner (`node --test`), Cloudflare Workers Static Assets (`wrangler.jsonc` SPA routing + `public/_headers` CSP security headers)

---

## Project Structure

```text
├── public/                     # Static assets, _headers (CSP), robots.txt, sitemap.xml, og-image.svg
├── src/
│   ├── components/
│   │   ├── applications/       # Shared structured InternshipApplicationForm + resume upload
│   │   ├── common/             # Navbar, Footer, CampusLaunchLogo, OpportunityCard, StatusBadge, ToastContainer
│   │   ├── modals/             # InternalApplicationModal, ExternalRedirectModal, ReportModal, SqlMigrationModal
│   │   └── three/              # Hero3DLaunchpad interactive WebGL launchpad scene
│   ├── config/
│   │   └── branding.ts         # Standalone branding config, 14 internship domains & 8 project categories
│   ├── lib/
│   │   ├── supabase.ts         # Public Supabase client + server-verified role resolution
│   │   └── repository.ts       # Single RLS-enforced data access layer & signed resume URL helpers
│   ├── pages/                  # Home, DiscoveryPage, OpportunityDetailPage, ApplyPage, BuildProjectPage,
│   │                           # AboutPage, ContactPage, FaqPage, PolicyPage, AuthPage, Dashboards
│   ├── types/                  # TypeScript models
│   └── utils/                  # Validation, date/stipend formatters, safe external href guards
├── supabase/migrations/        # Versioned Postgres + RLS + Storage SQL migrations
├── tests/                      # Automated unit and guardrail checks (node --test)
└── wrangler.jsonc              # Cloudflare Workers SPA asset configuration
```

---

## Local Installation

```bash
git clone https://github.com/shivangsaxena1011/CampusLaunch.git
cd CampusLaunch
npm install
```

Start the local development server:

```bash
npm run dev
```

Run checks locally:

```bash
npm test
npm run lint
npm run build
```

---

## Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-public-anon-or-publishable-key
VITE_APP_ENV=production
```

**Security Note:** Never place the Supabase `service_role` key in frontend source code, `.env.example`, or CI build variables.

---

## Database Setup & Deployment

1. **Supabase Migrations**: Apply the SQL files in `supabase/migrations/` in chronological order via the Supabase SQL Editor or Supabase CLI:
   - `20261024_production_schema.sql`
   - `20261213_youth_forge_ecosystem.sql`
   - `20261214_google_oauth_role_claim.sql`
   - `20261215_security_hardening.sql`
   - `20261216_campuslaunch_repositioning.sql`
2. **Build & Deploy (Cloudflare Workers)**:
   ```bash
   npm run build
   npx wrangler deploy
   ```
   `wrangler.jsonc` serves `./dist` with `"not_found_handling": "single-page-application"` and `public/_headers` enforces strict Content-Security-Policy and frame protections.

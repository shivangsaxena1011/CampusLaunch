# CampusLaunch 🚀
> **Your Next Opportunity Starts Here.**  
> India's premier verified student opportunity, hackathon discovery, and technical internship platform.

[![Vite](https://img.shields.io/badge/Vite-6.x-646CFF?style=flat&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=flat&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![PostgreSQL / Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_RLS-3ECF8E?style=flat&logo=supabase&logoColor=white)](https://supabase.com/)
[![DPDP Act Compliant](https://img.shields.io/badge/Privacy-India_DPDP_Act_2023-blue?style=flat)](https://www.meity.gov.in/)

---

## 🌟 Overview

**CampusLaunch** bridges the information divide between premier institutions and technical campuses across India. It aggregates verified national hackathons, 36-hour coding challenges, open-source fellowships, and practical engineering internships with transparent compensation disclosures.

### Key Capabilities

1. **Verified Hackathon & Internship Discovery**:
   - Filter by tech stack (Go, React, Python, Cloud, Solidity, AI/ML), work mode (Online, Offline, Hybrid), compensation (Stipend in INR, Prize Pools), and status.
   - Real-time countdown timers (*"Closing Today!"*, *"3 days left"*, *"Registration Closed"*).
   - Provenance tracking with official source URLs and moderator verification stamps.
   - Clear labeling of sample/demo records to distinguish sandbox test records from live production opportunities.

2. **Student Dashboard & Application Hub**:
   - Dynamic Profile Strength calculator (calculates percentage completion with actionable checklists).
   - Application tracker with real-time status badges (`Submitted`, `Under Review`, `Shortlisted`, `Selected`, `Rejected`, `Withdrawn`).
   - One-click application withdrawal mechanism.
   - Saved opportunities bookmark manager.
   - Self-service DPDP Act 2023 account deletion & personal data erasure request workflow.

3. **Organizer Center & Applicant Review**:
   - Post and edit opportunities with multi-step validation.
   - **Live Student View Preview** modal before publishing.
   - Review submitted student statements, GitHub proof-of-work, and resume cloud links.
   - One-click applicant status progression.

4. **Trust & Moderation Admin Panel**:
   - Moderation queue for approving, rejecting, featuring, and suspending opportunities.
   - Immutable **Moderation Audit Trail** logging all administrative decisions.
   - Organization identity verification for university clubs and tech companies.
   - Student grievance review queue for reporting suspected scams, fee demands, or broken links.
   - User data erasure management queue.

5. **Student Resources & Playbooks Hub (`/resources`)**:
   - *The Ultimate 36-Hour Hackathon Playbook* (team formation, MVP scoping, pitch deck).
   - *Technical Resume & Proof-of-Work Standards* (quantifiable metrics, GitHub hygiene).
   - *Internship Safety & Scam Warning Guide* (anti-fraud guidelines).
   - *Cracking Google Summer of Code (GSoC)* (proposal strategies and mentor communication).

6. **Security & Privacy Architecture**:
   - Complete PostgreSQL Row-Level Security (RLS) policies guaranteeing students cannot read other students' private data and organizers can only access applicants for their own listings.
   - Explicit DPDP Act 2023 & GDPR consent checkboxes prior to collecting resumes.
   - Anti-spam honeypot fields and submission debouncing.
   - Environment-gated development persona switcher (disabled automatically in production).

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons.
- **Tooling**: Vite (sub-second HMR and ~900ms production builds).
- **Database & Auth**: PostgreSQL 15+ / Supabase (with complete RLS policies and cryptographic UUIDs).
- **Date & Region Handling**: Indian Standard Time (IST) / `en-IN` formatting.

---

## 📂 Project Architecture

```
CampusLaunch/
├── supabase/
│   └── migrations/
│       └── 20261024_production_schema.sql  # Complete PostgreSQL schema & RLS policies
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── TopBanner.tsx              # Environment banner & persona test bar
│   │   │   ├── Navbar.tsx                 # Responsive header with role navigation
│   │   │   ├── Footer.tsx                 # Brand footer with legal & contact links
│   │   │   ├── OpportunityCard.tsx        # Card with verified badge & timer
│   │   │   ├── StatusBadge.tsx            # Color-coded application status badge
│   │   │   └── ToastContainer.tsx         # Notification alerts
│   │   └── modals/
│   │       ├── InternalApplicationModal.tsx  # In-app application form with consent
│   │       ├── ExternalRedirectModal.tsx     # Anti-scam external link warning
│   │       ├── ReportModal.tsx               # Grievance reporting dialog
│   │       ├── OpportunityPreviewModal.tsx   # Live student view preview
│   │       └── SqlMigrationModal.tsx         # Production schema inspector
│   ├── data/
│   │   └── mockData.ts                    # Curated sample Indian opportunities (SIH, Flipkart, Razorpay)
│   ├── lib/
│   │   └── supabase.ts                    # Supabase client wrapper & role helpers
│   ├── pages/
│   │   ├── HomePage.tsx                   # Hero, stats, featured opportunities, roadmap
│   │   ├── DiscoveryPage.tsx              # Filterable hackathons & internships catalog
│   │   ├── OpportunityDetailPage.tsx      # Comprehensive breakdown & application triggers
│   │   ├── StudentDashboard.tsx           # Profile, applications, bookmarks, data erasure
│   │   ├── OrganizerPortal.tsx            # Opportunity builder & applicant review
│   │   ├── AdminDashboard.tsx             # Moderation, audit trail, reports, org verification
│   │   ├── ResourcesPage.tsx              # Student career & hackathon guides
│   │   ├── OrganizationsPage.tsx          # University TPO & club partnership portal
│   │   ├── AboutPage.tsx                  # Brand mission & Bhopal headquarters
│   │   ├── ContactPage.tsx                # Support desk with spam protection
│   │   ├── AuthPage.tsx                   # Sign in & registration
│   │   └── PolicyPage.tsx                 # DPDP Act privacy policy & terms
│   ├── types/
│   │   └── index.ts                       # TypeScript interfaces
│   ├── utils/
│   │   └── storage.ts                     # LocalStorage fallback & date utilities
│   ├── App.tsx                            # Central coordinator & route manager
│   ├── main.tsx                           # Application entrypoint
│   └── index.css                          # Tailwind CSS setup
├── .env.example                           # Production environment template
├── tailwind.config.js                     # Tailwind configuration
├── tsconfig.json                          # TypeScript configuration
└── package.json                           # Dependencies & scripts
```

---

## 🚀 Quick Start Guide

### 1. Clone the repository
```bash
git clone https://github.com/shivangsaxena1011/CampusLaunch.git
cd CampusLaunch
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start local development server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for production
```bash
npm run build
```

---

## 🗄️ Database & Cloud Deployment (Supabase)

1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard and execute the script in:
   `supabase/migrations/20261024_production_schema.sql`
3. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
4. Fill in your credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   VITE_APP_ENV=production
   ```
5. Deploy to Vercel, Netlify, or Cloudflare Pages with build command `npm run build` and output directory `dist`.

---

## 📄 License & Attribution

- **Author**: [Shivang Saxena](https://github.com/shivangsaxena1011)
- **Organization**: CampusLaunch Technologies Pvt. Ltd., Bhopal, India
- **License**: MIT License

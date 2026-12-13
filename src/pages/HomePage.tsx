import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  Search,
  ArrowRight,
  ArrowUpRight,
  ShieldCheck,
  GraduationCap,
  Briefcase,
  Code2,
  Users,
  Layers,
  Sparkles,
  CheckCircle2,
  Send,
  Flame,
  Network,
  Handshake,
  Rocket,
  ClipboardList,
  BadgeCheck,
  Building2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Opportunity } from '../types';
import { OpportunityCard } from '../components/common/OpportunityCard';
import { SITE_CONFIG, SERVICES, PROJECT_LIFECYCLE, TECH_STACK } from '../config/branding';

const ForgeScene = lazy(() => import('../components/three/ForgeScene'));

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const h = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);
  return reduced;
}

/** Mounts the WebGL canvas only when near the viewport; static fallback otherwise. */
function HeroSceneMount() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => setVisible(e.isIntersecting)),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative h-[340px] sm:h-[440px] lg:h-[540px] w-full" aria-hidden="true">
      <div className="absolute inset-0 rounded-[2rem] bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.22),rgba(18,13,36,0.2)_55%,transparent_78%)]" />
      {reduced ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-44 h-44 rounded-full border border-[#8B5CF6]/50 bg-[radial-gradient(circle,rgba(34,211,238,0.35),rgba(139,92,246,0.15)_60%,transparent)]" />
        </div>
      ) : visible ? (
        <Suspense
          fallback={
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-40 h-40 rounded-full bg-[#8B5CF6]/20 blur-2xl animate-pulse" />
            </div>
          }
        >
          <ForgeScene />
        </Suspense>
      ) : null}
      <div className="pointer-events-none absolute bottom-3 left-3 forge-glass rounded-xl px-3 py-2 text-[11px] text-slate-300 hidden sm:flex items-center gap-2">
        <Network className="w-3.5 h-3.5 text-[#22D3EE]" />
        <span>Core · students · clients · mentors — one ecosystem</span>
      </div>
    </div>
  );
}

const Reveal = ({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, y: 28 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-[#A78BFA]">
    <span className="h-px w-8 bg-[#22D3EE]/70" />
    {children}
  </span>
);

interface HomePageProps {
  opportunities: Opportunity[];
  navigate: (path: string) => void;
  savedOpportunityIds: string[];
  onToggleSave: (opp: Opportunity) => void;
  onInitiateApply: (opp: Opportunity) => void;
  onSubmitContact: (data: { name: string; email: string; subject: string; message: string }) => Promise<void>;
  backendConfigured: boolean;
  loading: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({
  opportunities,
  navigate,
  savedOpportunityIds,
  onToggleSave,
  onInitiateApply,
  onSubmitContact,
  backendConfigured,
  loading,
}) => {
  const [query, setQuery] = useState('');
  const [contact, setContact] = useState({ name: '', email: '', subject: 'General inquiry', message: '' });
  const [contactSent, setContactSent] = useState(false);
  const [sending, setSending] = useState(false);

  const approved = opportunities.filter((o) => o.publicationStatus === 'published' && o.approvalStatus === 'approved');
  const featured = approved.filter((o) => o.featuredStatus).slice(0, 6);
  const showcase = (featured.length ? featured : approved).slice(0, 3);
  const internships = approved.filter((o) => o.type === 'internship').slice(0, 3);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(query.trim() ? `/internships?q=${encodeURIComponent(query.trim())}` : '/internships');
  };

  const submitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await onSubmitContact(contact);
      setContactSent(true);
    } catch {
      /* App already surfaced the error toast */
    } finally {
      setSending(false);
    }
  };

  const btnPrimary =
    'group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#7c3aed] px-6 py-3 text-sm font-semibold text-white shadow-[0_8px_30px_rgba(139,92,246,0.35)] transition hover:brightness-110 active:scale-[0.98]';
  const btnGhost =
    'inline-flex items-center gap-2 rounded-full forge-glass px-6 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/10 active:scale-[0.98]';

  return (
    <div className="overflow-x-clip bg-[#080713] text-[#F8FAFC]">
      {/* ---------- 1. CINEMATIC HERO ---------- */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_45%_at_70%_10%,rgba(139,92,246,0.18),transparent),radial-gradient(ellipse_45%_35%_at_10%_85%,rgba(34,211,238,0.08),transparent)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pt-14 pb-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pt-24 lg:pb-24">
          <div className="space-y-7">
            <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <span className="forge-glass inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold text-[#A78BFA]">
                <Flame className="h-3.5 w-3.5 text-[#22D3EE]" />
                {SITE_CONFIG.parent} × {SITE_CONFIG.name}
              </span>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl"
            >
              Where student talent meets <span className="forge-gradient-text">real-world work.</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
            >
              Youth Forge delivers professional digital products for businesses — built by mentored
              student teams. CampusLaunch is where those students discover verified internships,
              hackathons and real project experience.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-wrap items-center gap-3"
            >
              <button type="button" onClick={() => navigate('/signup')} className={btnPrimary}>
                <GraduationCap className="h-4 w-4" /> Join as a student
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button type="button" onClick={() => navigate('/services#inquiry')} className={btnGhost}>
                <Briefcase className="h-4 w-4 text-[#22D3EE]" /> Start a project
              </button>
            </motion.div>

            <motion.form
              onSubmit={submitSearch}
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="forge-glass flex max-w-xl items-center gap-2 rounded-2xl p-2"
              role="search"
            >
              <Search className="ml-2 h-4 w-4 shrink-0 text-slate-400" />
              <label htmlFor="hero-search" className="sr-only">Search opportunities</label>
              <input
                id="hero-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search internships by skill or title — React, Python…"
                className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
              />
              <button type="submit" className="shrink-0 rounded-xl bg-[#8B5CF6] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#7c3aed]">
                Search
              </button>
            </motion.form>

            <div className="flex flex-wrap gap-x-6 gap-y-2 text-[12px] text-slate-400">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Verified listings, honest stipends</span>
              <span className="inline-flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-[#22D3EE]" /> Mentored student teams</span>
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-3.5 w-3.5 text-[#A78BFA]" /> No fake stats, no fake clients</span>
            </div>
          </div>

          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: 0.25 }}>
            <HeroSceneMount />
          </motion.div>
        </div>
      </section>

      {/* ---------- service ribbon ---------- */}
      <div className="border-y border-white/8 bg-white/[0.02] py-4 overflow-hidden" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.25em] text-slate-400">
          {[...SERVICES, ...SERVICES].map((s, i) => (
            <span key={i} className="inline-flex items-center gap-10">{s}<span className="text-[#22D3EE]">✦</span></span>
          ))}
        </div>
      </div>

      {/* ---------- 2+3. YOUTH FORGE × CAMPUSLAUNCH ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <article className="forge-glass group h-full rounded-[1.75rem] p-8 transition hover:border-[#8B5CF6]/40 sm:p-10">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#8B5CF6]/15 text-[#A78BFA]">
                <Flame className="h-6 w-6" />
              </div>
              <Eyebrow>Parent company</Eyebrow>
              <h2 className="font-display mt-3 text-3xl font-bold">YOUTH FORGE</h2>
              <p className="mt-1 text-sm font-semibold text-[#22D3EE]">{SITE_CONFIG.parentTagline}</p>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                Youth Forge is the technology services and product studio: client relationships,
                engineering delivery, mentorship and quality. Businesses hire us for websites,
                applications and design — and a structured student team, supervised by mentors,
                helps build them.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-slate-300">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> Clear project lifecycle from inquiry to handover</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> Quotation and agreement before development starts</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> Client dashboard with milestones, deliverables and invoices</li>
              </ul>
              <button type="button" onClick={() => navigate('/services')} className="mt-7 inline-flex items-center gap-1.5 text-sm font-bold text-[#A78BFA] hover:text-white">
                Explore digital services <ArrowUpRight className="h-4 w-4" />
              </button>
            </article>
          </Reveal>
          <Reveal delay={0.12}>
            <article className="h-full rounded-[1.75rem] border border-[#22D3EE]/20 bg-gradient-to-b from-[#21123B]/80 to-[#120D24]/60 p-8 transition hover:border-[#22D3EE]/40 sm:p-10">
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#22D3EE]/12 text-[#22D3EE]">
                <Rocket className="h-6 w-6" />
              </div>
              <Eyebrow>Flagship platform</Eyebrow>
              <h2 className="font-display mt-3 text-3xl font-bold">CampusLaunch</h2>
              <p className="mt-1 text-sm font-semibold text-[#22D3EE]">{SITE_CONFIG.tagline}</p>
              <p className="mt-4 text-sm leading-relaxed text-slate-300">
                CampusLaunch is the opportunity layer: verified internships and hackathons, skill-based
                matching, application tracking — and a direct path onto real Youth Forge client
                projects with named responsibilities, deadlines and mentors.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-slate-300">
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> Every listing shows mode, duration, skills and compensation honestly</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> Unpaid work is labelled unpaid — never dressed up as paid</li>
                <li className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" /> Project experience becomes a verifiable record</li>
              </ul>
              <button type="button" onClick={() => navigate('/internships')} className="mt-7 inline-flex items-center gap-1.5 text-sm font-bold text-[#22D3EE] hover:text-white">
                Browse opportunities <ArrowUpRight className="h-4 w-4" />
              </button>
            </article>
          </Reveal>
        </div>
      </section>

      {/* ---------- 4. STUDENT OPPORTUNITIES ---------- */}
      <section className="border-y border-white/8 bg-[#120D24]/50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div className="max-w-xl">
                <Eyebrow>For students</Eyebrow>
                <h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">Opportunities with the fine print visible</h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  Title, organisation, required skills, duration, work mode, compensation, mentorship
                  and learning outcomes — shown before you apply, not after.
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => navigate('/hackathons')} className={btnGhost}>Hackathons</button>
                <button type="button" onClick={() => navigate('/internships')} className={btnPrimary}>Internships <ArrowRight className="h-4 w-4" /></button>
              </div>
            </div>
          </Reveal>

          <div className="mt-10">
            {loading ? (
              <div className="forge-glass rounded-3xl p-10 text-center text-sm text-slate-300" role="status">Loading live opportunities…</div>
            ) : internships.length ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {internships.map((opp) => (
                  <OpportunityCard key={opp.id} opportunity={opp} navigate={navigate} isSaved={savedOpportunityIds.includes(opp.id)} onToggleSave={() => onToggleSave(opp)} onInitiateApply={onInitiateApply} />
                ))}
              </div>
            ) : (
              <Reveal>
                <div className="forge-glass rounded-3xl p-8 text-center sm:p-12">
                  <GraduationCap className="mx-auto h-10 w-10 text-[#A78BFA]" />
                  <h3 className="font-display mt-4 text-xl font-bold">No live internships published yet</h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                    {backendConfigured
                      ? 'Opportunities appear here as soon as organisers publish and moderators approve them. Create a student account to be ready to apply.'
                      : 'This deployment is not connected to its database yet, so no listings can be loaded. Connect Supabase (see README) to publish real opportunities.'}
                  </p>
                  <button type="button" onClick={() => navigate('/signup')} className={`${btnPrimary} mt-6`}>Create a student account</button>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </section>

      {/* ---------- 5. DIGITAL SERVICES ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <Reveal>
          <Eyebrow>Youth Forge services</Eyebrow>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
            <h2 className="font-display max-w-xl text-3xl font-bold sm:text-4xl">Professional builds, powered by a student delivery team</h2>
            <button type="button" onClick={() => navigate('/services#inquiry')} className={btnGhost}>
              Start an inquiry <ArrowRight className="h-4 w-4 text-[#22D3EE]" />
            </button>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SERVICES.map((s, i) => (
            <Reveal key={s} delay={i * 0.04}>
              <button
                type="button"
                onClick={() => navigate(`/services?category=${encodeURIComponent(s)}#inquiry`)}
                className="forge-glass group h-full w-full rounded-2xl p-5 text-left transition hover:border-[#8B5CF6]/50 hover:bg-[#21123B]/60"
              >
                <span className="font-display text-[11px] font-bold text-[#22D3EE]">{String(i + 1).padStart(2, '0')}</span>
                <span className="mt-2 block text-sm font-semibold leading-snug">{s}</span>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-[#A78BFA] opacity-0 transition group-hover:opacity-100">
                  Enquire <ArrowUpRight className="h-3 w-3" />
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- 6+7. HOW THE ECOSYSTEM WORKS ---------- */}
      <section className="border-y border-white/8 bg-[#120D24]/50">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <Reveal>
            <Eyebrow>How the ecosystem works</Eyebrow>
            <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold sm:text-4xl">A business problem in. A mentored student team out.</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ClipboardList, step: '01', title: 'Business brings a brief', text: 'A client submits an inquiry with goals, budget range and timeline. Youth Forge analyses requirements — no code, no commitment confusion.' },
              { icon: Users, step: '02', title: 'Team is assembled', text: 'Students with matching skills are invited onto the project with defined frontend, backend or design responsibilities and a named mentor.' },
              { icon: Code2, step: '03', title: 'Build, review, ship', text: 'Milestones and tasks are tracked in the workspace. Mentors review GitHub submissions before anything reaches the client.' },
              { icon: Handshake, step: '04', title: 'Handover & experience', text: 'The client receives deliverables and documentation. Students earn a verifiable experience record for their profile.' },
            ].map((x, i) => (
              <Reveal key={x.step} delay={i * 0.08}>
                <div className="forge-glass relative h-full overflow-hidden rounded-3xl p-6">
                  <span className="font-display absolute right-5 top-4 text-4xl font-bold text-white/6">{x.step}</span>
                  <x.icon className="h-7 w-7 text-[#22D3EE]" />
                  <h3 className="font-display mt-4 text-base font-bold">{x.title}</h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-400">{x.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1}>
            <div className="mt-12">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">Client project lifecycle — tracked live in your dashboard</p>
              <ol className="mt-5 flex flex-wrap gap-2">
                {PROJECT_LIFECYCLE.map((stage, i) => (
                  <li key={stage} className="inline-flex items-center gap-2">
                    <span className="forge-glass rounded-full px-3.5 py-1.5 text-[12px] font-semibold text-slate-200">
                      <span className="mr-1.5 text-[#22D3EE]">{i + 1}.</span>{stage}
                    </span>
                    {i < PROJECT_LIFECYCLE.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />}
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- 8. FEATURED PROJECTS / WORK ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <Reveal>
          <Eyebrow>Featured work</Eyebrow>
          <h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">Work students can point to</h2>
          <p className="mt-3 max-w-xl text-sm text-slate-400">
            Featured opportunities and, as Youth Forge projects are delivered with client permission,
            the products student teams built. Nothing here is staged for show.
          </p>
        </Reveal>
        <div className="mt-10">
          {showcase.length ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {showcase.map((opp) => (
                <OpportunityCard key={opp.id} opportunity={opp} navigate={navigate} isSaved={savedOpportunityIds.includes(opp.id)} onToggleSave={() => onToggleSave(opp)} onInitiateApply={onInitiateApply} />
              ))}
            </div>
          ) : (
            <Reveal>
              <div className="forge-glass rounded-3xl p-8 text-center sm:p-12">
                <Layers className="mx-auto h-10 w-10 text-[#A78BFA]" />
                <h3 className="font-display mt-4 text-xl font-bold">Client projects will be showcased here</h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
                  Delivered Youth Forge client work is published only with the client&apos;s permission.
                  Until then, browse live student opportunities above.
                </p>
                <button type="button" onClick={() => navigate('/services')} className={`${btnGhost} mt-6`}>Become our next case study</button>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* ---------- 9. TECH STACK ---------- */}
      <section className="border-y border-white/8 bg-[#120D24]/50">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-wrap items-center justify-between gap-6">
              <div>
                <Eyebrow>Technology stack</Eyebrow>
                <h2 className="font-display mt-3 text-2xl font-bold sm:text-3xl">The tools this platform — and client work — run on</h2>
              </div>
              <ul className="flex max-w-xl flex-wrap gap-2">
                {TECH_STACK.map((t) => (
                  <li key={t} className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1.5 text-[12px] font-semibold text-slate-200">{t}</li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- 10. WHY YOUTH FORGE ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <Reveal>
          <Eyebrow>Why work with us</Eyebrow>
          <h2 className="font-display mt-3 max-w-2xl text-3xl font-bold sm:text-4xl">A services business with a training mission — run like both</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { icon: ShieldCheck, title: 'Accountable delivery', text: 'Fixed lifecycle, written agreement, milestone approvals and a client dashboard. You always know what stage your project is in.' },
            { icon: Users, title: 'Mentored student teams', text: 'Lower cost than a conventional agency, supervised by mentors who review the work before you see it. Fresh skills, current tooling.' },
            { icon: Sparkles, title: 'Honest by default', text: 'Real prices in proposals, real deadlines in dashboards, real payment records. We do not invent clients, metrics — or payment confirmations.' },
          ].map((x, i) => (
            <Reveal key={x.title} delay={i * 0.08}>
              <div className="forge-glass h-full rounded-3xl p-7">
                <x.icon className="h-7 w-7 text-[#A78BFA]" />
                <h3 className="font-display mt-4 text-lg font-bold">{x.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{x.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- 11+12. DUAL CTA ---------- */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-28">
        <div className="grid gap-6 lg:grid-cols-2">
          <Reveal>
            <div className="relative h-full overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#21123B] to-[#120D24] p-8 ring-1 ring-[#8B5CF6]/30 sm:p-10">
              <GraduationCap className="h-9 w-9 text-[#22D3EE]" />
              <h3 className="font-display mt-4 text-2xl font-bold">Students: build a record, not just a résumé</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Apply to verified opportunities, track every application, and get assigned to real
                Youth Forge projects with mentors, tasks and deadlines.
              </p>
              <button type="button" onClick={() => navigate('/signup')} className={`${btnPrimary} mt-7`}>
                Create your student account <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="relative h-full overflow-hidden rounded-[1.75rem] bg-[#F8FAFC] p-8 text-[#080713] sm:p-10">
              <Building2 className="h-9 w-9 text-[#7c3aed]" />
              <h3 className="font-display mt-4 text-2xl font-bold">Businesses: get a product, watch it being built</h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Tell us about your project. We respond with analysis and a quotation — timeline and
                payment terms are agreed in writing before any development begins.
              </p>
              <button
                type="button"
                onClick={() => navigate('/services#inquiry')}
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#080713] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#21123B] active:scale-[0.98]"
              >
                Start a project inquiry <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- 13. FAQ ---------- */}
      <section className="border-t border-white/8 bg-[#120D24]/50">
        <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:py-28">
          <Reveal>
            <Eyebrow>Questions</Eyebrow>
            <h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">Straight answers</h2>
          </Reveal>
          <div className="mt-10 space-y-3">
            {[
              {
                q: 'Are students paid for project work?',
                a: 'It depends on the engagement and is stated before anyone applies. CampusLaunch labels compensation explicitly: stipend, paid, prize — or unpaid. Unpaid learning opportunities are never presented as paid work, and completing one is recorded as experience, not employment.',
              },
              {
                q: 'How does Youth Forge price client work?',
                a: 'Every inquiry goes through requirement analysis first. You receive a written quotation with scope, milestones, timeline and payment schedule, and work begins only after agreement. There is no online checkout and no payment is confirmed automatically — invoices are issued and recorded manually.',
              },
              {
                q: 'Who actually builds our product?',
                a: 'A student team assembled for your project\u2019s skill set, supervised by a mentor who reviews submissions and approves milestones. You can see the assigned team, tasks and progress in the client dashboard.',
              },
              {
                q: 'How are students selected for a project team?',
                a: 'Youth Forge administrators invite students based on their CampusLaunch profiles — skills, GitHub/portfolio links and past applications. Roles (frontend, backend, design, QA) and deadlines are defined per project, not improvised.',
              },
              {
                q: 'What happens to my data?',
                a: 'Accounts, profiles and applications live in a secured database with row-level access rules: students see only their own data, clients only their projects, administrators only under audit. You can request erasure from your dashboard. See the Privacy Policy for details.',
              },
              {
                q: 'I organise a hackathon or internship. How do I list it?',
                a: 'Create an organiser account, publish the listing with full compensation and schedule details, and our moderators verify it before it goes live. Listings that demand fees or misstate stipends are rejected.',
              },
            ].map((f) => (
              <details key={f.q} className="forge-glass group rounded-2xl px-6 py-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-bold text-slate-100 focus:outline-none">
                  {f.q}
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#22D3EE] transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- 14. CONTACT ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <Reveal>
            <div>
              <Eyebrow>Contact</Eyebrow>
              <h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">Talk to a human</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-400">
                Students: questions about listings or your profile. Businesses: anything about a project
                that isn&apos;t covered by the inquiry form. We reply by email — no chatbots pretending to help.
              </p>
              <div className="mt-6 space-y-3 text-sm">
                <button type="button" onClick={() => navigate('/contact')} className="inline-flex items-center gap-2 font-semibold text-[#A78BFA] hover:text-white">
                  Full contact page <ArrowUpRight className="h-4 w-4" />
                </button>
                <p className="text-slate-500">For project work, the <button type="button" onClick={() => navigate('/services#inquiry')} className="font-semibold text-[#22D3EE] underline-offset-4 hover:underline">inquiry form</button> gives us everything needed for a proper quotation.</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            {contactSent ? (
              <div className="forge-glass rounded-3xl p-8 text-center" role="status">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                <h3 className="font-display mt-4 text-lg font-bold">Message sent</h3>
                <p className="mt-2 text-sm text-slate-400">We&apos;ve received it and will reply to {contact.email}.</p>
                <button type="button" onClick={() => { setContactSent(false); setContact({ name: '', email: '', subject: 'General inquiry', message: '' }); }} className={`${btnGhost} mt-5`}>
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={submitContact} className="forge-glass space-y-4 rounded-3xl p-6 sm:p-8">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="hc-name" className="mb-1.5 block text-[12px] font-bold text-slate-300">Name *</label>
                    <input id="hc-name" required value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#22D3EE]" placeholder="Your name" />
                  </div>
                  <div>
                    <label htmlFor="hc-email" className="mb-1.5 block text-[12px] font-bold text-slate-300">Email *</label>
                    <input id="hc-email" required type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#22D3EE]" placeholder="you@example.com" />
                  </div>
                </div>
                <div>
                  <label htmlFor="hc-subject" className="mb-1.5 block text-[12px] font-bold text-slate-300">Subject *</label>
                  <input id="hc-subject" required value={contact.subject} onChange={(e) => setContact({ ...contact, subject: e.target.value })} className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#22D3EE]" />
                </div>
                <div>
                  <label htmlFor="hc-msg" className="mb-1.5 block text-[12px] font-bold text-slate-300">Message *</label>
                  <textarea id="hc-msg" required rows={4} value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} className="w-full resize-none rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#22D3EE]" placeholder="How can we help?" />
                </div>
                <button type="submit" disabled={sending} className={`${btnPrimary} disabled:opacity-60`}>
                  <Send className="h-4 w-4" /> {sending ? 'Sending…' : 'Send message'}
                </button>
                {!backendConfigured && (
                  <p className="text-[11px] text-amber-300/90">Note: this deployment&apos;s database isn&apos;t connected yet, so sending will fail until it is configured.</p>
                )}
              </form>
            )}
          </Reveal>
        </div>
      </section>
    </div>
  );
};

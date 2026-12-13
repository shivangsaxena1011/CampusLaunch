import React from 'react';
import { ArrowRight, Code2, GraduationCap, ShieldCheck, Layers, BookOpen, Briefcase } from 'lucide-react';
import { SITE_CONFIG } from '../config/branding';

export const AboutPage: React.FC<{ navigate?: (path: string) => void }> = ({ navigate }) => {
  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="mx-auto max-w-5xl space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="space-y-4 text-center">
          <span className="inline-block rounded-full border border-blue-200/80 bg-blue-50 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-blue-700">
            About {SITE_CONFIG.name}
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900">
            Helping Students Bridge Learning and Real Engineering Work
          </h1>
          <p className="mx-auto max-w-2xl text-sm sm:text-base leading-relaxed text-slate-600">
            {SITE_CONFIG.mission}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Briefcase className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Transparent Student Internships</h2>
            <p className="text-sm leading-relaxed text-slate-600">
              CampusLaunch curates structured technical internship opportunities across 14 engineering, AI/ML, cybersecurity, cloud, analytics, and design tracks. Every listing shows confirmed work modes, skills, and eligibility without inflated claims.
            </p>
          </div>

          <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Code2 className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">Guided Practical Project Support</h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Through &ldquo;Build Your Project With CampusLaunch&rdquo;, students receive structured mentorship to pick meaningful problem statements, architect clean prototypes, write technical documentation, and deploy live projects ethically.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: ShieldCheck,
              title: 'No Fabricated Openings',
              text: 'Stipends, deadlines, and vacancy counts appear only when confirmed. Sample previews are explicitly labeled.',
            },
            {
              icon: Layers,
              title: 'End-to-End Application Tracking',
              text: 'Students submit one structured profile with resume storage and track review progress inside their personal dashboard.',
            },
            {
              icon: BookOpen,
              title: 'Ethical Technical Growth',
              text: 'Mentorship focuses on understanding software architecture and building proof-of-work portfolios for career readiness.',
            },
          ].map((x) => (
            <div key={x.title} className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <x.icon className="h-6 w-6 text-blue-600" />
              <h3 className="text-base font-bold text-slate-900">{x.title}</h3>
              <p className="text-xs sm:text-sm leading-relaxed text-slate-600">{x.text}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-8 sm:p-10 text-white sm:flex-row">
          <div className="space-y-2 text-center sm:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-sky-300">Start Building</span>
            <h3 className="text-xl font-bold">Ready to apply or scope your next project?</h3>
            <p className="text-xs sm:text-sm text-slate-300">
              Explore open internship tracks or request structured mentorship guidance.
            </p>
          </div>
          {navigate && (
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => navigate('/internships')}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-xs font-bold text-blue-950 hover:bg-blue-50"
              >
                <GraduationCap className="h-4 w-4" /> Explore Internships
              </button>
              <button
                type="button"
                onClick={() => navigate('/build-project')}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
              >
                Build Your Project <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

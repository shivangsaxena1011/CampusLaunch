import React from 'react';
import { ArrowRight, Briefcase, GraduationCap, ShieldCheck, Users, Flame, Rocket } from 'lucide-react';
import { SITE_CONFIG } from '../config/branding';

export const AboutPage: React.FC<{ navigate?: (path: string) => void }> = ({ navigate }) => {
  return (
    <div className="mx-auto max-w-5xl space-y-14 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-4 text-center">
        <span className="inline-block rounded-full border border-blue-200/60 bg-blue-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-blue-600">
          About {SITE_CONFIG.parent} × {SITE_CONFIG.name}
        </span>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">
          Building opportunities. Forging futures.
        </h1>
        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          {SITE_CONFIG.mission}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600">
            <Flame className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">{SITE_CONFIG.parent}</h2>
          <p className="text-sm font-semibold text-purple-600">{SITE_CONFIG.parentTagline}</p>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
            Youth Forge is a digital services practice — websites, applications, e-commerce and product
            design for businesses. Client work is delivered by student teams under mentor supervision,
            followed through a written lifecycle: inquiry, analysis, quotation, agreement, team
            assignment, development, review, testing, deployment and handover.
          </p>
        </div>
        <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600">
            <Rocket className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-slate-900">{SITE_CONFIG.name}</h2>
          <p className="text-sm font-semibold text-cyan-600">{SITE_CONFIG.tagline}</p>
          <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
            CampusLaunch is Youth Forge&apos;s flagship platform for students: verified internships and
            hackathons with transparent compensation, application tracking, and a path onto real client
            projects where work is assigned, mentored and recorded as experience.
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: 'Honest listings',
            text: 'Compensation, duration, mode and requirements are shown before you apply. Unpaid opportunities are labelled unpaid — never presented as paid work.',
          },
          {
            icon: Users,
            title: 'Mentored delivery',
            text: 'Student teams work under named mentors who review submissions and approve milestones before clients see them.',
          },
          {
            icon: GraduationCap,
            title: 'Experience you can prove',
            text: 'Applications, project roles and reviews stay attached to your profile — a record built on real work, not certificates of attendance.',
          },
        ].map((x) => (
          <div key={x.title} className="space-y-3 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
            <x.icon className="h-6 w-6 text-blue-600" />
            <h3 className="text-sm font-bold text-slate-900">{x.title}</h3>
            <p className="text-xs leading-relaxed text-slate-500">{x.text}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-slate-900 p-8 text-white sm:flex-row sm:p-10">
        <div className="space-y-2 text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Work with us</span>
          <h3 className="text-xl font-bold">Students join free. Businesses start with an inquiry.</h3>
          <p className="text-xs text-slate-400">No invented metrics — just a platform built to be judged on the work it produces.</p>
        </div>
        {navigate && (
          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => navigate('/signup')} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500">
              <GraduationCap className="h-4 w-4" /> Join as a student
            </button>
            <button type="button" onClick={() => navigate('/services#inquiry')} className="inline-flex items-center gap-2 rounded-xl bg-slate-800 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-700">
              <Briefcase className="h-4 w-4" /> Start a project <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

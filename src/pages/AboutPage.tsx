import React from 'react';
import { Rocket, Target, ShieldCheck, Heart, Users, MapPin, CheckCircle2, Mail } from 'lucide-react';
import { SITE_CONFIG } from '../config/branding';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero */}
      <div className="text-center space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full border border-blue-200/60">
          About {SITE_CONFIG.name}
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Democratizing Practical Tech Opportunities for Indian Students
        </h1>
        <p className="text-xs sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          {SITE_CONFIG.mission}
        </p>
      </div>

      {/* Mission Narrative Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-xs space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900">Why {SITE_CONFIG.name} Exists</h2>
        <p>
          Every year, thousands of national hackathons, open-source challenges, and technical internships are organized in India. Yet, millions of ambitious college students miss deadlines, encounter predatory "unpaid training with certificate fees" schemes, or struggle to navigate fragmented portal links.
        </p>
        <p>
          {SITE_CONFIG.name} was created with a clear single-minded principle: <strong>Authenticity and Transparency first.</strong> Every opportunity listed on our platform is vetted for genuine organizer identity, legitimate compensation/stipend disclosure, and zero fee demands.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
              01
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Truthful Listings</h3>
            <p className="text-xs text-slate-500">
              No hidden fees, no fake stipends, and no unsolicited marketing scams. We protect student time and dignity.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              02
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Proof-of-Work Centric</h3>
            <p className="text-xs text-slate-500">
              We empower students to get judged on verifiable GitHub repositories, deployed prototypes, and real code.
            </p>
          </div>

          <div className="space-y-2">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
              03
            </div>
            <h3 className="font-bold text-slate-900 text-sm">Campus Reach</h3>
            <p className="text-xs text-slate-500">
              Partnering directly with university student technical clubs, developer communities, and organizers across India.
            </p>
          </div>
        </div>
      </div>

      {/* Headquarters card */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Operating Information</span>
          <h3 className="text-xl font-bold text-white">{SITE_CONFIG.legalName}</h3>
          <p className="text-xs text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
            <MapPin className="w-4 h-4 text-blue-400 shrink-0" /> {SITE_CONFIG.contact.address}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Inquiries:</span>
          <a
            href={`mailto:${SITE_CONFIG.contact.supportEmail}`}
            className="text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl transition-colors"
          >
            {SITE_CONFIG.contact.supportEmail}
          </a>
        </div>
      </div>
    </div>
  );
};

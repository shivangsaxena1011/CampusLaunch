import React from 'react';
import { Rocket, Target, ShieldCheck, Heart, Users, MapPin, CheckCircle2 } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      {/* Hero */}
      <div className="text-center space-y-4">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
          About CampusLaunch
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Democratizing Practical Tech Opportunities for Indian Students
        </h1>
        <p className="text-xs sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Founded to bridge the information divide between premier institutes and Tier-2/Tier-3 engineering colleges across India.
        </p>
      </div>

      {/* Mission Narrative Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-sm space-y-6 text-xs sm:text-sm text-slate-700 leading-relaxed">
        <h2 className="text-xl font-bold text-slate-900">Why CampusLaunch Exists</h2>
        <p>
          Every year, hundreds of national hackathons, open-source fellowships, and engineering internships are announced in India. Yet, millions of ambitious college students miss deadlines, encounter predatory "unpaid training with certificate fees" schemes, or struggle to navigate fragmented portal links.
        </p>
        <p>
          CampusLaunch was created with a clear single-minded principle: <strong>Authenticity and Transparency first.</strong> Every opportunity listed on our platform is vetted for genuine organizer identity, legitimate compensation/stipend disclosure, and zero fee demands.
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
            <h3 className="font-bold text-slate-900 text-sm">Grassroots Campus Reach</h3>
            <p className="text-xs text-slate-500">
              Partnering directly with student tech clubs and university placement cells in Bhopal, Indore, Pune, Bengaluru, and beyond.
            </p>
          </div>
        </div>
      </div>

      {/* Headquarters card */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Headquartered in Central India</span>
          <h3 className="text-xl font-bold text-white">CampusLaunch Technologies Pvt. Ltd.</h3>
          <p className="text-xs text-slate-400 flex items-center justify-center sm:justify-start gap-1.5">
            <MapPin className="w-4 h-4 text-blue-400" /> Bhopal, Madhya Pradesh, India
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400">Inquiries:</span>
          <a
            href="mailto:support@campuslaunch.in"
            className="text-xs font-bold text-white bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl transition-colors"
          >
            support@campuslaunch.in
          </a>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  BookOpen,
  Sparkles,
  FileText,
  ShieldCheck,
  Code2,
  Clock,
  ArrowRight,
  CheckCircle2,
  X,
  Share2,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/branding';

interface ResourceGuide {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  icon: 'Sparkles' | 'FileText' | 'ShieldCheck' | 'Code2';
  summary: string;
  highlights: string[];
}

const STUDENT_RESOURCE_GUIDES: ResourceGuide[] = [
  {
    id: 'guide-hackathon-prep',
    title: 'The Ultimate 36-Hour Hackathon Playbook',
    subtitle: 'From Idea Selection to Winning the Jury Demo',
    category: 'Hackathons',
    readTime: '6 min read',
    icon: 'Sparkles',
    summary:
      'Learn how top student teams structure their time, choose feasible problem statements, build a working vertical slice, and deliver high-impact 3-minute pitches to jury members.',
    highlights: [
      'Locking your problem statement within the first 3 hours without scope-creep',
      'Assigning explicit roles: Architecture & Backend, Frontend UI, Pitch & Video Demo',
      'The 3-minute pitch formula: Hook, Live MVP Demo, Architecture, Business Impact',
      'Emergency contingency plans when APIs fail or network latency hits during on-stage demos',
    ],
  },
  {
    id: 'guide-developer-resume',
    title: 'Proof-of-Work: The Modern Developer Resume',
    subtitle: 'Why GitHub Repos Beat Generic College Resumes in 2026',
    category: 'Career & Internships',
    readTime: '5 min read',
    icon: 'FileText',
    summary:
      'Cut through automated filters by showcasing verifiable projects with clean README documentation, deployed cloud links, and demonstrable problem-solving capabilities.',
    highlights: [
      'Formatting high-impact bullet points: Action verb + Technical tool + Measurable outcome',
      'Structuring GitHub repository READMEs: Architecture diagrams, setup commands, live demo links',
      'Highlighting hackathon milestones, open-source pull requests, and technical community talks',
      'Avoiding generic tutorial clones (To-Do lists, weather apps) in favor of domain-specific tooling',
    ],
  },
  {
    id: 'guide-internship-safety',
    title: 'Recognizing Unpaid Training & Certificate Scams',
    subtitle: 'Student Safety Playbook for Campus Recruiting',
    category: 'Trust & Safety',
    readTime: '4 min read',
    icon: 'ShieldCheck',
    summary:
      'Learn how to identify predatory internship offers that demand money for training, certificates, or registration fees before you begin working.',
    highlights: [
      'The Golden Rule: Legitimate employers pay you for your work; they never ask you to pay them',
      'Red flags: Generic offer letters sent within hours of applying without any technical interview',
      'Verifying corporate identity using Ministry of Corporate Affairs (MCA) records and official domain emails',
      'How to report suspicious postings directly to the CampusLaunch trust and safety queue',
    ],
  },
  {
    id: 'guide-system-design',
    title: 'First-Principles System Design for Beginners',
    subtitle: 'Architecting Scalable Web Applications as a Student',
    category: 'Engineering Skills',
    readTime: '8 min read',
    icon: 'Code2',
    summary:
      'A practical introduction to databases, caching layers, message queues, and API design to help you stand out in technical internship interviews.',
    highlights: [
      'Relational vs Document databases: Choosing PostgreSQL vs MongoDB based on data integrity needs',
      'Authentication fundamentals: JWTs, session tokens, and secure password hashing with bcrypt',
      'Caching with Redis: Reducing database load and handling high-concurrency requests',
      'Containerization basics: Writing production Dockerfiles and running reproducible dev environments',
    ],
  },
];

export const ResourcesPage: React.FC = () => {
  const [selectedGuide, setSelectedGuide] = useState<ResourceGuide | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Page Header */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-8 sm:p-12 rounded-3xl relative overflow-hidden shadow-xl space-y-4">
        <div className="inline-flex items-center gap-1.5 bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-bold px-3 py-1 rounded-full">
          <BookOpen className="w-3.5 h-3.5" />
          <span>{SITE_CONFIG.name} Academy & Resources</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          Student Career & Hackathon Guides
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
          Actionable blueprints, proof-of-work standards, and safety playbooks designed specifically for Indian university students, aspiring software engineers, and campus hackers.
        </p>
      </div>

      {/* Guides Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {STUDENT_RESOURCE_GUIDES.map((guide) => {
          const icons = {
            Sparkles: <Sparkles className="w-6 h-6 text-amber-500" />,
            FileText: <FileText className="w-6 h-6 text-blue-500" />,
            ShieldCheck: <ShieldCheck className="w-6 h-6 text-emerald-500" />,
            Code2: <Code2 className="w-6 h-6 text-purple-500" />,
          };
          const Icon = icons[guide.icon] || <Sparkles className="w-6 h-6" />;

          return (
            <div
              key={guide.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between space-y-6 group"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                    {Icon}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                      {guide.category}
                    </span>
                    <span className="text-xs text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {guide.readTime}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {guide.title}
                  </h3>
                  <p className="text-xs font-semibold text-blue-600 mt-0.5">{guide.subtitle}</p>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{guide.summary}</p>

                {/* Key takeaways */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                    Core Insights Included:
                  </span>
                  <ul className="space-y-1.5 text-xs text-slate-700">
                    {guide.highlights.slice(0, 3).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                        <span className="leading-snug">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <span className="text-xs text-slate-400">Open & free for all students</span>
                <button
                  type="button"
                  onClick={() => setSelectedGuide(guide)}
                  className="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white font-bold text-xs transition-colors flex items-center gap-1.5"
                >
                  <span>Read Guide</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Guide Detail Modal */}
      {selectedGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full">
                  {selectedGuide.category} • {selectedGuide.readTime}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">{selectedGuide.title}</h2>
                <p className="text-xs font-semibold text-blue-600 mt-0.5">{selectedGuide.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <p className="font-medium text-slate-800">{selectedGuide.summary}</p>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                  Comprehensive Takeaways & Practical Action Items:
                </h4>
                <ul className="space-y-2 text-xs">
                  {selectedGuide.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <span className="leading-relaxed">{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-100 text-xs text-blue-900 space-y-1">
                <p className="font-bold">Next Steps for Indian University Students:</p>
                <p className="text-blue-800 text-[11px] leading-relaxed">
                  Apply these standards to your {SITE_CONFIG.name} profile and GitHub repositories. Reviewers and recruiters check live proof-of-work before conducting interview rounds.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedGuide(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

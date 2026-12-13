import React, { useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Compass,
  FileCode2,
  Rocket,
  Send,
  ShieldCheck,
  Terminal,
  BookOpen,
} from 'lucide-react';
import { PROJECT_DOMAINS } from '../config/branding';
import { UserAccount } from '../types';
import { isValidEmail } from '../utils/storage';

interface BuildProjectPageProps {
  currentUser: UserAccount | null;
  initialDomain?: string;
  navigate: (path: string) => void;
  onSubmitInquiry: (data: {
    studentName: string;
    studentEmail: string;
    collegeName: string;
    projectDomain: string;
    projectDescription: string;
    preferredTechnology: string;
    academicDeadline: string;
    budgetNote: string;
  }) => Promise<void>;
}

const SUPPORT_PILLARS = [
  {
    title: 'Topic Selection & Scoping',
    desc: 'Turn vague classroom themes into a concrete, realistic problem statement with clear deliverables.',
    icon: Compass,
  },
  {
    title: 'Working Prototype Engineering',
    desc: 'Hands-on architecture guidance across frontend, backend APIs, databases, AI/ML models, or security tooling.',
    icon: Code2,
  },
  {
    title: 'Technical Mentorship & Code Reviews',
    desc: 'Learn best practices, debugging workflows, and clean modular architecture so you understand every component.',
    icon: BookOpen,
  },
  {
    title: 'Documentation & Live Deployment',
    desc: 'Prepare clean READMEs, system architecture diagrams, demo scripts, and cloud deployment checklists.',
    icon: Rocket,
  },
];

export const BuildProjectPage: React.FC<BuildProjectPageProps> = ({
  currentUser,
  initialDomain = '',
  navigate,
  onSubmitInquiry,
}) => {
  const [form, setForm] = useState({
    studentName: currentUser?.name || '',
    studentEmail: currentUser?.email || '',
    collegeName: '',
    projectDomain: (
      PROJECT_DOMAINS.find((d) => d.toLowerCase() === initialDomain.toLowerCase()) ||
      PROJECT_DOMAINS[0]
    ) as string,
    projectDescription: '',
    preferredTechnology: '',
    academicDeadline: '',
    budgetNote: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (form.studentName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!isValidEmail(form.studentEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.collegeName.trim().length < 2) {
      setError('Please enter your college or institute name.');
      return;
    }
    if (form.projectDescription.trim().length < 20) {
      setError('Please describe your project idea or goal (at least 20 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitInquiry({
        studentName: form.studentName.trim(),
        studentEmail: form.studentEmail.trim(),
        collegeName: form.collegeName.trim(),
        projectDomain: form.projectDomain,
        projectDescription: form.projectDescription.trim(),
        preferredTechnology: form.preferredTechnology.trim(),
        academicDeadline: form.academicDeadline.trim(),
        budgetNote: form.budgetNote.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit inquiry right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 text-white py-16 border-b border-blue-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-200 text-xs font-semibold">
              <Terminal className="w-3.5 h-3.5" />
              Practical Project Mentorship
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
              Build Your Project With CampusLaunch
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
              Whether you have a concept you want to turn into a working prototype, need help choosing a strong final-year topic, or want structured technical guidance on documentation and deployment, CampusLaunch helps you build real skills the right way.
            </p>
            <div className="flex flex-wrap gap-3 text-xs">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-slate-200">
                <ShieldCheck className="w-4 h-4 text-sky-400" />
                Zero Academic Misrepresentation
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-slate-200">
                <FileCode2 className="w-4 h-4 text-sky-400" />
                Hands-On Mentorship &amp; Architecture Review
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {PROJECT_DOMAINS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setForm((prev) => ({ ...prev, projectDomain: cat }))}
                className={`text-left p-3.5 rounded-2xl border transition-all ${
                  form.projectDomain === cat
                    ? 'bg-blue-600 border-blue-400 text-white shadow-lg'
                    : 'bg-white/10 border-white/15 text-slate-200 hover:bg-white/15'
                }`}
              >
                <p className="text-xs font-semibold">{cat}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Grid: Pillars + Form */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-600">How We Support Students</p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">From Idea to Deployed Prototype</h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Our mentorship track teaches engineering rigor so you graduate with projects you built, understand deeply, and can demo confidently in technical interviews.
            </p>
          </div>

          <div className="space-y-4">
            {SUPPORT_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl bg-blue-50 border border-blue-200/80 p-5 text-xs sm:text-sm text-blue-950 space-y-1.5">
            <p className="font-bold">Academic Integrity Commitment</p>
            <p className="text-blue-900/90 leading-relaxed">
              CampusLaunch provides mentorship, code reviews, architecture planning, and prototyping guidance for legitimate learning. We do not participate in plagiarism, fabricated research, or ghostwritten academic submissions.
            </p>
          </div>
        </div>

        {/* Project Inquiry Form */}
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Project Inquiry Submitted</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                Thank you, <strong>{form.studentName}</strong>. Your request for{' '}
                <strong>{form.projectDomain}</strong> guidance has been recorded in our database. Our mentorship team will review your timeline and reply via email.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setForm((prev) => ({
                      ...prev,
                      projectDescription: '',
                      preferredTechnology: '',
                      academicDeadline: '',
                      budgetNote: '',
                    }));
                  }}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
                >
                  Submit Another Project Request
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/internships')}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold"
                >
                  Explore Internships
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Student Project Inquiry Form</h2>
                <p className="text-sm text-slate-600 mt-1">
                  Tell us about your domain, technical stack goals, and academic schedule.
                </p>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-700 font-medium">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Student Name *</label>
                  <input
                    type="text"
                    required
                    value={form.studentName}
                    onChange={(e) => setForm({ ...form, studentName: e.target.value })}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={form.studentEmail}
                    onChange={(e) => setForm({ ...form, studentEmail: e.target.value })}
                    placeholder="you@college.edu"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">College / Institute *</label>
                  <input
                    type="text"
                    required
                    value={form.collegeName}
                    onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
                    placeholder="Your college or university"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Project Domain *</label>
                  <select
                    value={form.projectDomain}
                    onChange={(e) => setForm({ ...form, projectDomain: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {PROJECT_DOMAINS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Project Description &amp; Learning Goals *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.projectDescription}
                  onChange={(e) => setForm({ ...form, projectDescription: e.target.value })}
                  placeholder="Share your problem statement, or let us know if you need help choosing a topic, building a prototype, writing documentation, or deploying..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Preferred Technology
                  </label>
                  <input
                    type="text"
                    value={form.preferredTechnology}
                    onChange={(e) => setForm({ ...form, preferredTechnology: e.target.value })}
                    placeholder="React, Python, FastAPI..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Academic Deadline
                  </label>
                  <input
                    type="text"
                    value={form.academicDeadline}
                    onChange={(e) => setForm({ ...form, academicDeadline: e.target.value })}
                    placeholder="e.g. May 2027 / 6 weeks"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Budget (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.budgetNote}
                    onChange={(e) => setForm({ ...form, budgetNote: e.target.value })}
                    placeholder="Optional guidance budget"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-all"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting Inquiry...' : 'Submit Project Inquiry'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};

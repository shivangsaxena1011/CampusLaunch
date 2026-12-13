import React, { useState } from 'react';
import { ArrowRight, ChevronDown, HelpCircle } from 'lucide-react';

interface FaqPageProps {
  navigate: (path: string) => void;
}

const FAQ_GROUPS = [
  {
    title: 'Internships & Applications',
    items: [
      {
        q: 'Who is eligible to apply for internships on CampusLaunch?',
        a: 'Undergraduate students, college learners, and recent graduates can browse domains and apply. Individual listings state any specific academic year, skill, or course requirements.',
      },
      {
        q: 'How are internships verified on CampusLaunch?',
        a: 'Every opportunity goes through moderation review before appearing publicly. Stipend, openings count, and deadlines are shown only when confirmed. Any sample showcase listings carry a visible "Sample Preview" tag.',
      },
      {
        q: 'Can I apply to multiple internships or submit a general profile?',
        a: 'You can apply once per specific internship (duplicate submissions to the same listing are automatically prevented) and track your application progress from your Student Dashboard.',
      },
      {
        q: 'What file formats are accepted for resume upload?',
        a: 'You can upload PDF, DOC, or DOCX files up to 5 MB into private access-controlled storage, or provide a valid resume link such as a Google Drive or portfolio PDF URL.',
      },
    ],
  },
  {
    title: 'Build Your Project With CampusLaunch',
    items: [
      {
        q: 'Who should use "Build Your Project With CampusLaunch"?',
        a: 'Students who have a project idea and need technical guidance, students looking for help picking a practical topic, or learners needing support to architect, document, and deploy a working prototype.',
      },
      {
        q: 'Does CampusLaunch support final-year and portfolio projects ethically?',
        a: 'Yes. We provide structured engineering mentorship, system design guidance, debugging support, documentation templates, and deployment walkthroughs. We do not facilitate academic fraud or ghostwritten submissions.',
      },
      {
        q: 'What categories of student projects do you support?',
        a: 'We support Web Development, AI/ML, Python, Cybersecurity, Full Stack Applications, Data Analytics, Final-Year Engineering Projects, and Custom Technical Projects.',
      },
    ],
  },
  {
    title: 'Privacy & Account Safety',
    items: [
      {
        q: 'Who can view my personal contact details and resume?',
        a: 'Row-level security ensures students only view their own profile and applications. Your application details and resume are accessible only to authorized platform moderators and the organization reviewing that specific internship.',
      },
      {
        q: 'Are students ever charged to apply for an internship?',
        a: 'No. Applying for internships on CampusLaunch is free for students. If any third-party listing requests payment for placement or certificates, report it immediately.',
      },
    ],
  },
];

export const FaqPage: React.FC<FaqPageProps> = ({ navigate }) => {
  const [openKey, setOpenKey] = useState<string>('0-0');

  return (
    <div className="bg-slate-50 min-h-screen py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-xs font-semibold">
            <HelpCircle className="w-3.5 h-3.5" />
            Help Center &amp; FAQs
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">Frequently Asked Questions</h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">
            Clear answers about discovering student internships, submitting applications, uploading resumes, and building technical projects with CampusLaunch.
          </p>
        </div>

        <div className="space-y-8">
          {FAQ_GROUPS.map((group, gIdx) => (
            <section key={group.title} className="space-y-3">
              <h2 className="text-base font-bold text-slate-900 px-1">{group.title}</h2>
              <div className="space-y-2.5">
                {group.items.map((item, iIdx) => {
                  const key = `${gIdx}-${iIdx}`;
                  const open = openKey === key;
                  return (
                    <div
                      key={item.q}
                      className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenKey(open ? '' : key)}
                        aria-expanded={open}
                        className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-slate-900 hover:bg-slate-50 transition-colors"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 transition-transform shrink-0 ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && (
                        <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <div className="rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-lg">
          <div className="space-y-1 text-center sm:text-left">
            <h3 className="text-lg font-bold">Still have a question?</h3>
            <p className="text-xs sm:text-sm text-blue-100">
              Reach out to our team directly or explore open internship domains.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="px-5 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 text-xs font-bold inline-flex items-center gap-1.5"
            >
              Contact Us <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => navigate('/internships')}
              className="px-5 py-2.5 rounded-xl bg-blue-800/60 hover:bg-blue-800 text-white text-xs font-bold"
            >
              Explore Internships
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

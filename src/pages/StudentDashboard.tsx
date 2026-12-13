import React, { useState } from 'react';
import {
  GraduationCap,
  FileText,
  Bookmark,
  User,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Trash2,
  Plus,
  X,
  Send,
  Building2,
  Calendar,
  AlertCircle,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import {
  Opportunity,
  Application,
  UserProfile,
  UserAccount,
  SavedOpportunity,
  EcosystemData,
  EMPTY_ECOSYSTEM,
} from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { OpportunityCard } from '../components/common/OpportunityCard';
import { calculateProfileCompletion, formatDateIN, safeExternalHref } from '../utils/storage';

interface StudentDashboardProps {
  initialTab?: 'overview' | 'applications' | 'saved' | 'profile';
  currentUser: UserAccount;
  profile: UserProfile | null;
  onUpdateProfile: (updated: UserProfile) => Promise<void>;
  ecosystem?: EcosystemData;
  applications: Application[];
  opportunities: Opportunity[];
  savedOpportunities: SavedOpportunity[];
  navigate: (path: string) => void;
  onWithdrawApplication: (applicationId: string) => void;
  onToggleSave: (opp: Opportunity) => void;
  onInitiateApply: (opp: Opportunity) => void;
  onRequestDataDeletion: (reason: string) => void;
  notify: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  initialTab = 'overview',
  currentUser,
  profile,
  onUpdateProfile,
  applications,
  opportunities,
  savedOpportunities,
  navigate,
  onWithdrawApplication,
  onToggleSave,
  onInitiateApply,
  onRequestDataDeletion,
  notify,
  ecosystem = EMPTY_ECOSYSTEM,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'applications' | 'saved' | 'profile'>(initialTab);
  const [applicationFilter, setApplicationFilter] = useState<string>('all');
  const [selectedAppModal, setSelectedAppModal] = useState<Application | null>(null);
  const [showDeletionModal, setShowDeletionModal] = useState(false);
  const [deletionReason, setDeletionReason] = useState('');

  // Profile Editor Form State
  const [fullName, setFullName] = useState(profile?.fullName || currentUser.name);
  const [college, setCollege] = useState(profile?.college || '');
  const [degree, setDegree] = useState(profile?.degree || '');
  const [graduationYear, setGraduationYear] = useState<number>(profile?.graduationYear || 2026);
  const [bio, setBio] = useState(profile?.bio || '');
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [githubUrl, setGithubUrl] = useState(profile?.githubUrl || '');
  const [linkedinUrl, setLinkedinUrl] = useState(profile?.linkedinUrl || '');
  const [portfolioUrl, setPortfolioUrl] = useState(profile?.portfolioUrl || '');
  const [resumeReference, setResumeReference] = useState(profile?.resumeReference || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Calculations
  const completion = calculateProfileCompletion(profile);

  // Filtered applications for current user
  const myApplications = applications.filter((a) => a.studentId === currentUser.id);

  const displayedApplications = myApplications.filter((a) => {
    if (applicationFilter === 'all') return true;
    return a.status.toLowerCase().replace(/\s+/g, '_') === applicationFilter;
  });

  // Saved Opportunities objects
  const mySavedOpps = opportunities.filter((o) =>
    savedOpportunities.some((s) => s.userId === currentUser.id && s.opportunityId === o.id)
  );

  const handleAddSkill = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = newSkillInput.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);

    const updated: UserProfile = {
      id: currentUser.id,
      fullName: fullName.trim(),
      college: college.trim(),
      degree: degree.trim(),
      graduationYear: Number(graduationYear),
      bio: bio.trim(),
      skills,
      interests: profile?.interests || ['Hackathons', 'Web Development'],
      githubUrl: githubUrl.trim(),
      linkedinUrl: linkedinUrl.trim(),
      portfolioUrl: portfolioUrl.trim(),
      resumeReference: resumeReference.trim(),
      consentGivenAt: profile?.consentGivenAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await onUpdateProfile(updated);
      notify('Student profile updated successfully!');
    } catch {
      /* App already surfaced the error */
    } finally {
      setSavingProfile(false);
    }
  };

  const handleConfirmDataDeletion = () => {
    onRequestDataDeletion(deletionReason || 'Student self-service deletion request');
    setShowDeletionModal(false);
    notify('Your data-erasure request has been registered.', 'info');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          {currentUser.avatar || profile?.avatarUrl ? (
            <img
              src={currentUser.avatar || profile?.avatarUrl}
              alt={currentUser.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-blue-600 shadow-md"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center text-2xl font-black border-2 border-blue-600 shadow-md" aria-hidden="true">
              {(profile?.fullName || currentUser.name || 'U').charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">
                {profile?.fullName || currentUser.name}
              </h1>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                Student Account
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {profile?.college || 'University/College not added'} • Class of{' '}
              {profile?.graduationYear || 2026}
            </p>
          </div>
        </div>

        {/* Tab Navigation Pill Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl self-stretch md:self-auto overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: Sparkles },
            { id: 'applications', label: `Applications (${myApplications.length})`, icon: Send },
            { id: 'saved', label: `Saved (${mySavedOpps.length})`, icon: Bookmark },
            { id: 'profile', label: 'Edit Profile & Privacy', icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? 'bg-white text-blue-600 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Profile Completion Bar */}
          <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider bg-blue-500 text-white px-2.5 py-0.5 rounded-full">
                  Profile Strength
                </span>
                <span className="text-xs text-blue-200 font-semibold">{completion.percentage}% Complete</span>
              </div>
              <h3 className="text-lg font-bold text-white">
                {completion.percentage >= 85
                  ? 'Your student profile is recruiter-ready!'
                  : 'Complete your profile to increase shortlisting chances'}
              </h3>
              <p className="text-xs text-slate-300">
                {completion.missingFields.length > 0
                  ? `Recommended: Add ${completion.missingFields.slice(0, 2).join(', ')} to stand out.`
                  : 'All core fields completed. You are 3x more likely to be shortlisted by hackathon organizers.'}
              </p>
              {/* Progress track */}
              <div className="w-full bg-blue-950/80 rounded-full h-2.5 overflow-hidden border border-blue-800/80 mt-2">
                <div
                  className="bg-emerald-400 h-2.5 rounded-full transition-all duration-500"
                  style={{ width: `${completion.percentage}%` }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className="px-5 py-2.5 rounded-xl bg-white text-blue-950 hover:bg-blue-50 font-bold text-xs shadow-md transition-colors whitespace-nowrap"
            >
              Update Profile Details
            </button>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-slate-400 text-xs font-medium">Total Applied</span>
              <p className="text-2xl font-black text-slate-900 mt-1">{myApplications.length}</p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-slate-400 text-xs font-medium">In Active Review</span>
              <p className="text-2xl font-black text-amber-600 mt-1">
                {myApplications.filter((a) => a.status === 'Submitted' || a.status === 'Under Review').length}
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-slate-400 text-xs font-medium">Shortlisted / Selected</span>
              <p className="text-2xl font-black text-purple-600 mt-1">
                {myApplications.filter((a) => a.status === 'Shortlisted' || a.status === 'Selected').length}
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-slate-400 text-xs font-medium">Saved Opportunities</span>
              <p className="text-2xl font-black text-blue-600 mt-1">{mySavedOpps.length}</p>
            </div>
          </div>

          {/* Recent Applications List */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">Recent Applications</h3>
              <button
                type="button"
                onClick={() => setActiveTab('applications')}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                View all ({myApplications.length})
              </button>
            </div>

            {myApplications.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {myApplications.slice(0, 3).map((app) => {
                  const opp = opportunities.find((o) => o.id === app.opportunityId);
                  return (
                    <div key={app.id} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <h4 className="text-xs font-bold text-slate-900 hover:text-blue-600 cursor-pointer">
                          {opp?.title || 'Opportunity'}
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          {opp?.organizationName} • Applied on {formatDateIN(app.submittedAt)}
                        </p>
                      </div>
                      <StatusBadge status={app.status} size="sm" />
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-500 space-y-2">
                <p>You haven't submitted any internal applications yet.</p>
                <button
                  type="button"
                  onClick={() => navigate('/hackathons')}
                  className="px-4 py-2 bg-blue-50 text-blue-700 rounded-xl font-bold"
                >
                  Explore Opportunities
                </button>
              </div>
            )}
          </div>

          {/* Assigned Youth Forge projects */}
          <div className="bg-gradient-to-r from-[#120D24] to-[#21123B] text-white rounded-3xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold">Your Youth Forge project work</h3>
                <p className="text-[11px] text-slate-400">Real client projects you have been invited onto, with tasks and mentors.</p>
              </div>
              <button type="button" onClick={() => navigate('/projects')} className="text-xs font-bold text-cyan-300 hover:underline shrink-0">
                Open workspace →
              </button>
            </div>
            {(() => {
              const memberships = ecosystem.projectMembers.filter((m) => m.userId === currentUser.id);
              const mine = ecosystem.clientProjects.filter((p) => memberships.some((m) => m.projectId === p.id));
              if (!mine.length) {
                return (
                  <p className="text-xs text-slate-400">
                    No project assignments yet. Youth Forge invites students from completed profiles — keep your skills and GitHub link current.
                  </p>
                );
              }
              return (
                <ul className="divide-y divide-white/10">
                  {mine.map((p) => {
                    const membership = memberships.find((m) => m.projectId === p.id);
                    const myTasks = ecosystem.projectTasks.filter((t) => t.projectId === p.id && t.assigneeId === currentUser.id);
                    return (
                      <li key={p.id} className="py-3">
                        <p className="text-sm font-bold">{p.businessName} <span className="ml-1 text-[10px] font-semibold uppercase tracking-wide text-cyan-300">{p.stage.replace('_', ' ')}</span></p>
                        <p className="text-[11px] text-slate-400">
                          {membership ? `Role: ${membership.teamRole.replace('_', ' ')}` : ''}
                          {p.mentorName ? ` · Mentor: ${p.mentorName}` : ''}
                          {` · ${myTasks.length} task${myTasks.length === 1 ? '' : 's'} assigned to you`}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              );
            })()}
          </div>
        </div>
      )}

      {/* TAB 2: APPLICATIONS TRACKER */}
      {activeTab === 'applications' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-900">Application Tracker</h2>
              <p className="text-xs text-slate-500">Track and manage all your submitted opportunity applications</p>
            </div>

            {/* Status Filter */}
            <select
              value={applicationFilter}
              onChange={(e) => setApplicationFilter(e.target.value)}
              className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
            >
              <option value="all">All Statuses ({myApplications.length})</option>
              <option value="submitted">Submitted</option>
              <option value="under_review">Under Review</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="selected">Selected</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
          </div>

          {displayedApplications.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {displayedApplications.map((app) => {
                const opp = opportunities.find((o) => o.id === app.opportunityId);
                return (
                  <div
                    key={app.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                          {opp?.type || 'Opportunity'}
                        </span>
                        <StatusBadge status={app.status} size="sm" />
                      </div>
                      <h3
                        onClick={() => opp && navigate(opp.type === 'hackathon' ? `/hackathons/${opp.slug}` : `/internships/${opp.slug}`)}
                        className="text-sm font-bold text-slate-900 hover:text-blue-600 cursor-pointer line-clamp-2"
                      >
                        {opp?.title || 'Unknown Opportunity'}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        {opp?.organizationName} • Applied {formatDateIN(app.submittedAt)}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => setSelectedAppModal(app)}
                        className="text-blue-600 hover:underline font-bold"
                      >
                        View Submission
                      </button>

                      {app.status !== 'Withdrawn' && app.status !== 'Rejected' && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm('Are you sure you want to withdraw this application?')) {
                              onWithdrawApplication(app.id);
                            }
                          }}
                          className="text-rose-600 hover:text-rose-700 font-semibold"
                        >
                          Withdraw
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
              <p className="text-xs text-slate-500">No applications found under this filter.</p>
              <button
                type="button"
                onClick={() => setApplicationFilter('all')}
                className="text-xs font-bold text-blue-600 hover:underline"
              >
                Clear Status Filter
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SAVED OPPORTUNITIES */}
      {activeTab === 'saved' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900">Saved Opportunities</h2>
              <p className="text-xs text-slate-500">Your bookmarked hackathons and internships</p>
            </div>
          </div>

          {mySavedOpps.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {mySavedOpps.map((opp) => (
                <OpportunityCard
                  key={opp.id}
                  opportunity={opp}
                  navigate={navigate}
                  isSaved={true}
                  onToggleSave={() => onToggleSave(opp)}
                  onInitiateApply={onInitiateApply}
                />
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Bookmark className="w-6 h-6" />
              </div>
              <p className="text-xs text-slate-500">You haven't bookmarked any opportunities yet.</p>
              <button
                type="button"
                onClick={() => navigate('/hackathons')}
                className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold text-xs"
              >
                Discover Hackathons
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PROFILE & PRIVACY CONTROLS */}
      {activeTab === 'profile' && (
        <div className="space-y-8">
          <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div>
              <h2 className="text-xl font-black text-slate-900">Edit Student Profile</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Keep your profile accurate. This data is attached whenever you submit an internal application.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">College / Institute</label>
                <input
                  type="text"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="e.g. IIT Roorkee, BITS Pilani"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Degree / Branch</label>
                <input
                  type="text"
                  value={degree}
                  onChange={(e) => setDegree(e.target.value)}
                  placeholder="e.g. B.Tech in Computer Science"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Graduation Year</label>
                <input
                  type="number"
                  min={2022}
                  max={2032}
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(Number(e.target.value))}
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bio / Objective</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell recruiters about your interests, technical passions, and what drives you..."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Interactive Skills Tagging */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Technical Skills & Tools</label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Type skill (e.g. Go, Docker, PyTorch) and press Enter or Add..."
                  className="flex-1 text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                />
                <button
                  type="button"
                  onClick={() => handleAddSkill()}
                  className="px-4 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs rounded-xl flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="text-xs font-semibold bg-slate-100 text-slate-800 px-3 py-1 rounded-xl flex items-center gap-1.5"
                  >
                    <span>{s}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(s)}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Links Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">GitHub Profile URL</label>
                <input
                  type="url"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  placeholder="https://github.com/your-username"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">LinkedIn Profile URL</label>
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  placeholder="https://linkedin.com/in/your-username"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Portfolio Website</label>
                <input
                  type="url"
                  value={portfolioUrl}
                  onChange={(e) => setPortfolioUrl(e.target.value)}
                  placeholder="https://yourname.dev"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Resume Link (Cloud PDF)</label>
                <input
                  type="url"
                  value={resumeReference}
                  onChange={(e) => setResumeReference(e.target.value)}
                  placeholder="https://drive.google.com/file/d/your-resume/view"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Your profile is visible only to you, organisers of opportunities you apply to, and administrators</span>
              </span>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all flex items-center gap-2"
              >
                <span>{savingProfile ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>

          {/* DEDICATED DATA ERASURE & ACCOUNT DELETION WORKFLOW (P1 REQUIREMENT) */}
          <div className="bg-white rounded-3xl border border-rose-200 p-6 sm:p-8 space-y-4 shadow-xs">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-rose-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Right to Erasure & Account Deletion</span>
                </h3>
                <p className="text-xs text-slate-600 mt-1 max-w-xl leading-relaxed">
                  Under India's Digital Personal Data Protection Act 2023, you have the right to permanently erase your profile, submitted cover letters, resumes, and bookmarks from our databases.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowDeletionModal(true)}
                className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-colors whitespace-nowrap"
              >
                Request Account Deletion
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Account Deletion Confirmation Modal */}
      {showDeletionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Confirm Account Deletion</h3>
                <p className="text-xs text-slate-500">This action cannot be undone.</p>
              </div>
            </div>

            <p className="text-xs text-slate-700 leading-relaxed">
              Submitting this request will revoke access to your application tracker, permanently erase your resume references, and remove your profile from all organizer review dashboards.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Optional Reason for Leaving:
              </label>
              <textarea
                rows={2}
                value={deletionReason}
                onChange={(e) => setDeletionReason(e.target.value)}
                placeholder="e.g. Graduated, no longer seeking opportunities..."
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-600"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowDeletionModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDataDeletion}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/20"
              >
                Confirm Erasure Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Submitted Application Detail Modal */}
      {selectedAppModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                  Application Details
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-1">Submitted Statement</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppModal(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
              <p className="text-slate-500 text-[11px]">Submitted On: {formatDateIN(selectedAppModal.submittedAt, true)}</p>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-700">Status:</span>
                <StatusBadge status={selectedAppModal.status} size="sm" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Cover Letter / Note:</label>
              <div className="p-3.5 bg-slate-50 rounded-xl text-xs text-slate-700 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-line border border-slate-100">
                {selectedAppModal.coverLetter}
              </div>
            </div>

            {safeExternalHref(selectedAppModal.resumeReference) && (
              <div className="text-xs">
                <span className="font-bold text-slate-700 block mb-0.5">Resume Reference:</span>
                <a
                  href={safeExternalHref(selectedAppModal.resumeReference)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline truncate block"
                >
                  {selectedAppModal.resumeReference}
                </a>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAppModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

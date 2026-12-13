import React, { useState } from 'react';
import {
  Briefcase,
  Plus,
  Eye,
  Edit3,
  Trash2,
  Users,
  CheckCircle2,
  Clock,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Send,
  Building2,
  Code2,
  IndianRupee,
  Calendar,
  AlertCircle,
  FileText,
  X,
  Award,
} from 'lucide-react';
import {
  Opportunity,
  Application,
  Organization,
  UserAccount,
  ApplicationStatus,
  OpportunityType,
  OpportunityMode,
  ApplicationType,
  CompensationType,
} from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { OpportunityPreviewModal } from '../components/modals/OpportunityPreviewModal';
import { formatDateIN, safeExternalHref, slugify } from '../utils/storage';
import { INTERNSHIP_DOMAINS } from '../config/branding';
import { resolveResumeUrl } from '../lib/repository';

interface OrganizerPortalProps {
  currentUser: UserAccount;
  organizations: Organization[];
  opportunities: Opportunity[];
  applications: Application[];
  navigate: (path: string) => void;
  onSaveOpportunity: (opp: Opportunity) => Promise<void>;
  onDeleteOpportunity: (oppId: string) => void;
  onUpdateApplicationStatus: (appId: string, newStatus: ApplicationStatus) => void;
  notify: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const OrganizerPortal: React.FC<OrganizerPortalProps> = ({
  currentUser,
  organizations,
  opportunities,
  applications,
  navigate,
  onSaveOpportunity,
  onDeleteOpportunity,
  onUpdateApplicationStatus,
  notify,
}) => {
  const [activeTab, setActiveTab] = useState<'listings' | 'create' | 'applicants'>('listings');
  const [editingOppId, setEditingOppId] = useState<string | null>(null);
  const [previewOpp, setPreviewOpp] = useState<Opportunity | null>(null);
  const [selectedAppReview, setSelectedAppReview] = useState<Application | null>(null);
  const [applicantFilterOppId, setApplicantFilterOppId] = useState<string>('all');

  // Form State for Create/Edit Opportunity
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState<OpportunityType>('internship');
  const [formCategory, setFormCategory] = useState<string>(INTERNSHIP_DOMAINS[0]);
  const [formOrgName, setFormOrgName] = useState('');
  const [formMode, setFormMode] = useState<OpportunityMode>('online');
  const [formLocation, setFormLocation] = useState('Remote / Online');
  const [formAppType, setFormAppType] = useState<ApplicationType>('internal');
  const [formExternalUrl, setFormExternalUrl] = useState('');
  const [formDeadline, setFormDeadline] = useState('');
  const [formCompensationType, setFormCompensationType] = useState<CompensationType>('none');
  const [formCompensationDetails, setFormCompensationDetails] = useState('');
  const [formOpeningsCount, setFormOpeningsCount] = useState<string>('');
  const [formIsSample, setFormIsSample] = useState<boolean>(false);
  const [formDuration, setFormDuration] = useState('');
  const [formTeamSize, setFormTeamSize] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formProblemStatement, setFormProblemStatement] = useState('');
  const [formMentorship, setFormMentorship] = useState('');
  const [formLearning, setFormLearning] = useState('');
  const [formEligibility, setFormEligibility] = useState('');
  const [formSkills, setFormSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [openingResume, setOpeningResume] = useState(false);

  // My Opportunities (created strictly by current user)
  const myOpportunities = opportunities.filter(
    (o) => o.createdBy === currentUser.id
  );

  // Filtered applicants
  const relevantApplications = applications.filter((app) => {
    if (applicantFilterOppId === 'all') {
      return myOpportunities.some((o) => o.id === app.opportunityId);
    }
    return app.opportunityId === applicantFilterOppId;
  });

  const handleStartCreate = () => {
    setEditingOppId(null);
    setFormTitle('');
    setFormType('internship');
    setFormCategory(INTERNSHIP_DOMAINS[0]);
    setFormOrgName('');
    setFormMode('online');
    setFormLocation('Remote');
    setFormAppType('internal');
    setFormExternalUrl('');
    setFormDeadline('');
    setFormCompensationType('none');
    setFormCompensationDetails('');
    setFormOpeningsCount('');
    setFormIsSample(false);
    setFormDuration('8 Weeks');
    setFormTeamSize('');
    setFormDescription('');
    setFormProblemStatement('');
    setFormMentorship('');
    setFormLearning('');
    setFormEligibility('College students & recent graduates');
    setFormSkills(['React', 'TypeScript', 'Git']);
    setFormError(null);
    setActiveTab('create');
  };

  const handleStartEdit = (opp: Opportunity) => {
    setEditingOppId(opp.id);
    setFormTitle(opp.title);
    setFormType(opp.type);
    setFormCategory(opp.category);
    setFormOrgName(opp.organizationName);
    setFormMode(opp.mode);
    setFormLocation(opp.location);
    setFormAppType(opp.applicationType);
    setFormExternalUrl(opp.externalApplicationUrl || '');
    setFormDeadline(opp.registrationDeadline || '');
    setFormCompensationType(opp.compensationType);
    setFormCompensationDetails(opp.compensationDetails || '');
    setFormOpeningsCount(opp.openingsCount ? String(opp.openingsCount) : '');
    setFormIsSample(Boolean(opp.isSample));
    setFormDuration(opp.duration || '');
    setFormTeamSize(opp.teamSize || '');
    setFormDescription(opp.description);
    setFormProblemStatement(opp.problemStatement || '');
    setFormMentorship(opp.mentorshipDetails || '');
    setFormLearning(opp.learningOutcomes || '');
    setFormEligibility(opp.eligibility);
    setFormSkills(opp.skills);
    setFormError(null);
    setActiveTab('create');
  };

  const handleAddSkill = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const s = skillInput.trim();
    if (s && !formSkills.includes(s)) {
      setFormSkills([...formSkills, s]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setFormSkills(formSkills.filter((s) => s !== skillToRemove));
  };

  const handlePreviewCurrent = () => {
    const oppToPreview: Opportunity = {
      id: editingOppId || 'preview-id',
      slug: slugify(formTitle),
      title: formTitle || 'Untitled Opportunity Preview',
      type: formType,
      description: formDescription || 'Sample description text for preview.',
      organizationId: 'org-devhub',
      organizationName: formOrgName,
      organizerVerified: true,
      verificationLevel: 'community_vetted',
      isSample: formIsSample,
      category: formCategory,
      skills: formSkills,
      eligibility: formEligibility,
      mode: formMode,
      location: formLocation,
      applicationType: formAppType,
      externalApplicationUrl: formExternalUrl,
      registrationDeadline: formDeadline || undefined,
      duration: formDuration,
      teamSize: formTeamSize,
      openingsCount: formOpeningsCount ? Number(formOpeningsCount) || undefined : undefined,
      compensationType: formCompensationType,
      compensationDetails: formCompensationDetails,
      problemStatement: formProblemStatement,
      publicationStatus: 'published',
      approvalStatus: 'approved',
      featuredStatus: false,
      createdBy: currentUser.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setPreviewOpp(oppToPreview);
  };

  const handleSubmitOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || formTitle.trim().length < 5) {
      setFormError('Please enter a descriptive opportunity title (at least 5 characters).');
      return;
    }
    if (!formDescription.trim() || formDescription.trim().length < 20) {
      setFormError('Please enter a clear description (at least 20 characters).');
      return;
    }
    if (formAppType === 'external' && (!formExternalUrl.trim() || !formExternalUrl.startsWith('http'))) {
      setFormError('Please provide a valid destination URL (http:// or https://) for external applications.');
      return;
    }

    const opportunityData: Opportunity = {
      id: editingOppId || `opp-${Date.now()}`,
      slug: editingOppId
        ? opportunities.find((o) => o.id === editingOppId)?.slug || slugify(formTitle)
        : slugify(formTitle),
      title: formTitle.trim(),
      type: formType,
      description: formDescription.trim(),
      organizationId: 'org-devhub',
      organizationName: formOrgName.trim(),
      organizerVerified: true,
      verificationLevel: 'community_vetted',
      isSample: formIsSample,
      category: formCategory,
      skills: formSkills,
      eligibility: formEligibility.trim(),
      mode: formMode,
      location: formLocation.trim(),
      applicationType: formAppType,
      externalApplicationUrl: formAppType === 'external' ? formExternalUrl.trim() : undefined,
      registrationDeadline: formDeadline || undefined,
      duration: formDuration.trim(),
      teamSize: formTeamSize.trim(),
      openingsCount: formOpeningsCount ? Number(formOpeningsCount) || undefined : undefined,
      compensationType: formCompensationType,
      compensationDetails: formCompensationDetails.trim(),
      problemStatement: formProblemStatement.trim(),
      mentorshipDetails: formMentorship.trim() || undefined,
      learningOutcomes: formLearning.trim() || undefined,
      publicationStatus: 'published',
      approvalStatus: 'approved',
      featuredStatus: false,
      createdBy: currentUser.id,
      createdAt: editingOppId
        ? opportunities.find((o) => o.id === editingOppId)?.createdAt || new Date().toISOString()
        : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await onSaveOpportunity(opportunityData);
    } catch {
      return; // App already surfaced the error
    }
    notify(
      editingOppId
        ? `Updated "${formTitle}".`
        : `Submitted "${formTitle}" for moderation. It becomes visible after an administrator approves it.`,
      'success'
    );
    setActiveTab('listings');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md">
            <Building2 className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">Organizer Center</h1>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
                Host & Recruiter
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Publish internships, review student applications, and keep listing details transparent
            </p>
          </div>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl self-stretch md:self-auto overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('listings')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'listings' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>My Listings ({myOpportunities.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('applicants')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'applicants' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Applicant Review ({relevantApplications.length})</span>
          </button>

          <button
            type="button"
            onClick={handleStartCreate}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'create' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{editingOppId ? 'Edit Listing' : 'Post Opportunity'}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: LISTINGS */}
      {activeTab === 'listings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900">Active & Published Listings</h2>
            <button
              type="button"
              onClick={handleStartCreate}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Post New Opportunity
            </button>
          </div>

          {myOpportunities.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myOpportunities.map((opp) => {
                const appCount = applications.filter((a) => a.opportunityId === opp.id).length;
                return (
                  <div
                    key={opp.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
                          {opp.type}
                        </span>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md border border-emerald-200">
                          {opp.publicationStatus}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 line-clamp-2">{opp.title}</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Deadline: {formatDateIN(opp.registrationDeadline)} • {opp.mode}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-1 text-slate-600 font-semibold">
                        <Users className="w-3.5 h-3.5 text-blue-600" />
                        <span>{appCount} Applicants</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setApplicantFilterOppId(opp.id);
                            setActiveTab('applicants');
                          }}
                          className="px-3 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold rounded-lg text-xs"
                        >
                          Review Applicants
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(opp)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                          title="Edit Opportunity"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Are you sure you want to delete "${opp.title}"?`)) {
                              onDeleteOpportunity(opp.id);
                              notify('Listing deleted.', 'info');
                            }
                          }}
                          className="p-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50"
                          title="Delete Listing"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 space-y-3">
              <p className="text-xs text-slate-500">You haven't posted any opportunities yet.</p>
              <button
                type="button"
                onClick={handleStartCreate}
                className="px-5 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl"
              >
                Create Your First Opportunity
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: APPLICANT REVIEW CENTER */}
      {activeTab === 'applicants' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-black text-slate-900">Applicant Review Center</h2>
              <p className="text-xs text-slate-500">Screen students, inspect resumes, and update selection statuses</p>
            </div>

            {/* Opportunity filter dropdown */}
            <select
              value={applicantFilterOppId}
              onChange={(e) => setApplicantFilterOppId(e.target.value)}
              className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600 max-w-xs"
            >
              <option value="all">All My Opportunities</option>
              {myOpportunities.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title}
                </option>
              ))}
            </select>
          </div>

          {relevantApplications.length > 0 ? (
            <div className="space-y-3">
              {relevantApplications.map((app) => {
                const opp = opportunities.find((o) => o.id === app.opportunityId);
                return (
                  <div
                    key={app.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">{app.studentName}</span>
                        <StatusBadge status={app.status} size="sm" />
                      </div>
                      <p className="text-xs text-slate-500">
                        {app.studentCollege} ({app.studentGraduationYear}) • Applied to{' '}
                        <strong className="text-slate-700">{opp?.title}</strong> on {formatDateIN(app.submittedAt)}
                      </p>
                      <div className="flex flex-wrap gap-1 pt-1">
                        {app.studentSkills.map((s) => (
                          <span key={s} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end md:self-center">
                      <button
                        type="button"
                        onClick={() => setSelectedAppReview(app)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                      >
                        Read Statement
                      </button>

                      {/* Status Dropdown */}
                      <select
                        value={app.status}
                        onChange={(e) => {
                          onUpdateApplicationStatus(app.id, e.target.value as ApplicationStatus);
                          notify(`Updated applicant status to "${e.target.value}"`);
                        }}
                        className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600 text-slate-800"
                      >
                        <option value="Submitted">Submitted</option>
                        <option value="Under Review">Under Review</option>
                        <option value="Shortlisted">Shortlisted</option>
                        <option value="Selected">Selected</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
              <p className="text-xs text-slate-500">No student applicants for the selected opportunity yet.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: CREATE / EDIT OPPORTUNITY FORM */}
      {activeTab === 'create' && (
        <form onSubmit={handleSubmitOpportunity} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                {editingOppId ? 'Edit Opportunity' : 'Post New Campus Opportunity'}
              </h2>
              <p className="text-xs text-slate-500">List an upcoming student internship</p>
            </div>
            <button
              type="button"
              onClick={handlePreviewCurrent}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Live Student Preview</span>
            </button>
          </div>

          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Opportunity Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="e.g. Full-Stack Engineering Intern 2026"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Opportunity Type</label>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value as OpportunityType)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Technical Domain *</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
              >
                {INTERNSHIP_DOMAINS.map((domain) => (
                  <option key={domain} value={domain}>
                    {domain}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hosting Organization</label>
              <input
                type="text"
                value={formOrgName}
                onChange={(e) => setFormOrgName(e.target.value)}
                placeholder="e.g. DevHub India or Company Name"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Mode & Location</label>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={formMode}
                  onChange={(e) => setFormMode(e.target.value as OpportunityMode)}
                  className="text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="online">Online</option>
                  <option value="offline">Offline / Onsite</option>
                  <option value="hybrid">Hybrid</option>
                </select>
                <input
                  type="text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="e.g. Bengaluru / Online"
                  className="text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Application Method</label>
              <select
                value={formAppType}
                onChange={(e) => setFormAppType(e.target.value as ApplicationType)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="internal">CampusLaunch Direct Application (Recommended)</option>
                <option value="external">Official External URL (Unstop, Devpost, Career Portal)</option>
              </select>
            </div>

            {formAppType === 'external' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  External Registration URL <span className="text-rose-500">*</span>
                </label>
                <input
                  type="url"
                  value={formExternalUrl}
                  onChange={(e) => setFormExternalUrl(e.target.value)}
                  placeholder="https://official-portal.com/register"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
                  required={formAppType === 'external'}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Application Deadline (Optional)</label>
              <input
                type="date"
                value={formDeadline}
                onChange={(e) => setFormDeadline(e.target.value)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Stipend Status</label>
              <select
                value={formCompensationType}
                onChange={(e) => setFormCompensationType(e.target.value as CompensationType)}
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-blue-600"
              >
                <option value="none">Not specified yet</option>
                <option value="paid">Confirmed Paid Stipend</option>
                <option value="unpaid">Unpaid / Academic Learning</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Confirmed Stipend Details</label>
              <input
                type="text"
                value={formCompensationDetails}
                onChange={(e) => setFormCompensationDetails(e.target.value)}
                placeholder="Leave blank unless stipend is confirmed"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Number of Openings (Optional)</label>
              <input
                type="number"
                min={1}
                value={formOpeningsCount}
                onChange={(e) => setFormOpeningsCount(e.target.value)}
                placeholder="Only enter when confirmed"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Duration</label>
              <input
                type="text"
                value={formDuration}
                onChange={(e) => setFormDuration(e.target.value)}
                placeholder="e.g. 8 Weeks, 3 Months"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Eligibility Criteria</label>
              <input
                type="text"
                value={formEligibility}
                onChange={(e) => setFormEligibility(e.target.value)}
                placeholder="e.g. B.Tech / BCA / MCA 2nd-4th Year"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formIsSample}
                  onChange={(e) => setFormIsSample(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                <span>Mark this listing as a <strong>Sample Preview</strong> (shown clearly as a demo format rather than a confirmed vacancy)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Description</label>
            <textarea
              rows={4}
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder="Outline what this challenge or internship entails, who should apply, and expected outcomes..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Problem Statement / Core Focus Tracks
            </label>
            <textarea
              rows={3}
              value={formProblemStatement}
              onChange={(e) => setFormProblemStatement(e.target.value)}
              placeholder="Specify track themes (e.g. FinTech, Vernacular AI, Cloud Resiliency)..."
              className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="org-mentorship" className="block text-xs font-bold text-slate-700 mb-1">
                Mentorship (if any)
              </label>
              <textarea
                id="org-mentorship"
                rows={3}
                value={formMentorship}
                onChange={(e) => setFormMentorship(e.target.value)}
                placeholder="e.g. Weekly mentor reviews, office hours, named industry mentor…"
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label htmlFor="org-learning" className="block text-xs font-bold text-slate-700 mb-1">
                Learning outcomes
              </label>
              <textarea
                id="org-learning"
                rows={3}
                value={formLearning}
                onChange={(e) => setFormLearning(e.target.value)}
                placeholder="Skills and experience applicants will genuinely gain…"
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
            </div>
          </div>

          {/* Skill Tagging */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Required Skills Tags</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add skill tag (e.g. TypeScript, Docker, Sol) and press Enter..."
                className="flex-1 text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-600"
              />
              <button
                type="button"
                onClick={() => handleAddSkill()}
                className="px-4 py-2 bg-blue-50 text-blue-700 font-bold text-xs rounded-xl"
              >
                Add Skill
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {formSkills.map((s) => (
                <span
                  key={s}
                  className="text-xs bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                >
                  <span>{s}</span>
                  <button type="button" onClick={() => handleRemoveSkill(s)} className="text-slate-400 hover:text-rose-600">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('listings')}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20"
            >
              {editingOppId ? 'Save Changes' : 'Publish Opportunity'}
            </button>
          </div>
        </form>
      )}

      {/* Preview Modal */}
      {previewOpp && (
        <OpportunityPreviewModal opportunity={previewOpp} onClose={() => setPreviewOpp(null)} />
      )}

      {/* Read Application Modal */}
      {selectedAppReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-xl w-full border border-slate-200 shadow-2xl p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">{selectedAppReview.studentName}</h3>
                <p className="text-xs text-slate-500">
                  {selectedAppReview.studentCollege}
                  {selectedAppReview.studentCourse ? ` · ${selectedAppReview.studentCourse}` : ''}
                  {selectedAppReview.studentYearSemester ? ` · ${selectedAppReview.studentYearSemester}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAppReview(null)}
                className="p-1 rounded-xl text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
              {selectedAppReview.studentEmail && (
                <div><span className="font-semibold text-slate-500">Email:</span> <span className="text-slate-800">{selectedAppReview.studentEmail}</span></div>
              )}
              {selectedAppReview.studentPhone && (
                <div><span className="font-semibold text-slate-500">Phone:</span> <span className="text-slate-800">{selectedAppReview.studentPhone}</span></div>
              )}
              {selectedAppReview.preferredDomain && (
                <div><span className="font-semibold text-slate-500">Domain:</span> <span className="text-slate-800">{selectedAppReview.preferredDomain}</span></div>
              )}
              {selectedAppReview.studentSkills?.length ? (
                <div className="sm:col-span-2"><span className="font-semibold text-slate-500">Skills:</span> <span className="text-slate-800">{selectedAppReview.studentSkills.join(', ')}</span></div>
              ) : null}
              <div className="sm:col-span-2 flex flex-wrap gap-3 pt-1">
                {safeExternalHref(selectedAppReview.githubUrl) && (
                  <a href={safeExternalHref(selectedAppReview.githubUrl)} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-semibold hover:underline inline-flex items-center gap-1">
                    GitHub <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {safeExternalHref(selectedAppReview.linkedinUrl) && (
                  <a href={safeExternalHref(selectedAppReview.linkedinUrl)} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-semibold hover:underline inline-flex items-center gap-1">
                    LinkedIn <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Motivation Statement:</label>
              <div className="p-3.5 bg-slate-50 rounded-xl text-xs text-slate-700 leading-relaxed max-h-48 overflow-y-auto whitespace-pre-line border border-slate-100">
                {selectedAppReview.coverLetter}
              </div>
            </div>

            {selectedAppReview.resumeReference && (
              <div className="text-xs flex items-center justify-between gap-2 bg-blue-50/70 border border-blue-100 p-3 rounded-xl">
                <span className="font-bold text-slate-700 truncate">
                  Resume: {selectedAppReview.resumeReference.startsWith('storage://') ? 'Uploaded Secure File' : selectedAppReview.resumeReference}
                </span>
                <button
                  type="button"
                  disabled={openingResume}
                  onClick={async () => {
                    setOpeningResume(true);
                    try {
                      const url = await resolveResumeUrl(selectedAppReview.resumeReference);
                      if (url) {
                        window.open(url, '_blank', 'noopener,noreferrer');
                      } else {
                        notify('Unable to resolve resume file URL.', 'error');
                      }
                    } finally {
                      setOpeningResume(false);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-semibold shrink-0 hover:bg-blue-700"
                >
                  {openingResume ? 'Opening...' : 'Open Resume'}
                </button>
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedAppReview(null)}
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

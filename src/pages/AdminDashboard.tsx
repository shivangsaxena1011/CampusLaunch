import React, { useState } from 'react';
import {
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Flag,
  Sparkles,
  Building2,
  Users,
  Briefcase,
  Mail,
  Trash2,
  ExternalLink,
  ChevronRight,
  Database,
  Terminal,
  FileText,
  UserX,
} from 'lucide-react';
import {
  Opportunity,
  Organization,
  Application,
  ReportedListing,
  PartnershipInquiry,
  ContactMessage,
  UserAccount,
  ModerationAuditLog,
  DataDeletionRequest,
  BusinessInquiry,
  EcosystemData,
  EMPTY_ECOSYSTEM,
  ProjectStage,
  PROJECT_STAGES,
  StudentProjectInquiry,
  OpportunityMode,
  CompensationType,
} from '../types';
import { INTERNSHIP_DOMAINS } from '../config/branding';
import { reviewSubmission } from '../lib/repository';
import { formatDateIN, safeExternalHref, slugify } from '../utils/storage';

interface AdminDashboardProps {
  currentUser: UserAccount;
  opportunities: Opportunity[];
  organizations: Organization[];
  applications: Application[];
  reportedListings: ReportedListing[];
  partnershipInquiries: PartnershipInquiry[];
  contactMessages: ContactMessage[];
  auditLogs: ModerationAuditLog[];
  deletionRequests: DataDeletionRequest[];
  onApproveOpportunity: (oppId: string, notes?: string) => void;
  onRejectOpportunity: (oppId: string, notes?: string) => void;
  onToggleFeatureOpportunity: (oppId: string) => void;
  onVerifyOrganization: (orgId: string) => void;
  onResolveReport: (reportId: string, action: 'dismiss' | 'suspend', notes?: string) => void;
  onProcessDeletionRequest: (requestId: string) => void;
  notify: (msg: string, type?: 'success' | 'info' | 'error') => void;
  onOpenSqlModal: () => void;
  ecosystem?: EcosystemData;
  onUpdateProjectStage?: (projectId: string, stage: ProjectStage) => void;
  onConvertInquiry?: (inquiry: BusinessInquiry) => void;
  onSaveOpportunity?: (opp: Opportunity) => Promise<void>;
  onUpdateStudentProjectInquiry?: (id: string, status: StudentProjectInquiry['status'], notes?: string) => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  opportunities,
  organizations,
  applications,
  reportedListings,
  partnershipInquiries,
  contactMessages,
  auditLogs,
  deletionRequests,
  onApproveOpportunity,
  onRejectOpportunity,
  onToggleFeatureOpportunity,
  onVerifyOrganization,
  onResolveReport,
  onProcessDeletionRequest,
  notify,
  onOpenSqlModal,
  ecosystem = EMPTY_ECOSYSTEM,
  onUpdateProjectStage,
  onConvertInquiry,
  onSaveOpportunity,
  onUpdateStudentProjectInquiry,
}) => {
  const [activeTab, setActiveTab] = useState<
    | 'overview'
    | 'moderation'
    | 'project_inquiries'
    | 'audit_logs'
    | 'organizations'
    | 'reports'
    | 'deletions'
    | 'messages'
    | 'client_projects'
  >('overview');
  const [reviewFeedback, setReviewFeedback] = useState<Record<string, string>>({});
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newOpp, setNewOpp] = useState({
    title: '',
    category: INTERNSHIP_DOMAINS[0] as string,
    organizationName: 'CampusLaunch Partner Track',
    mode: 'online' as OpportunityMode,
    location: 'Remote',
    duration: '8 Weeks',
    eligibility: 'College students & freshers',
    skills: 'React, TypeScript, Git',
    compensationType: 'none' as CompensationType,
    compensationDetails: '',
    openingsCount: '',
    deadline: '',
    isSample: false,
    description: '',
  });
  const [creatingOpp, setCreatingOpp] = useState(false);

  const handleReview = async (submissionId: string, status: 'approved' | 'changes_requested') => {
    try {
      await reviewSubmission(submissionId, status, reviewFeedback[submissionId] || '', currentUser.id);
      notify(status === 'approved' ? 'Submission approved.' : 'Changes requested.', 'success');
      window.location.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save the review.', 'error');
    }
  };

  const pendingOpportunities = opportunities.filter((o) => o.approvalStatus === 'pending');
  const activeReports = reportedListings.filter((r) => r.status === 'new');
  const pendingDeletions = deletionRequests.filter((d) => d.status === 'pending');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header Card */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-slate-800">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-purple-600/30 border border-purple-500/40 text-purple-400 flex items-center justify-center shadow-md">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white">Platform Administration</h1>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2.5 py-0.5 rounded-full">
                Lead Moderator
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Review submissions, verify campus organizers, and enforce trust and safety standards across India
            </p>
          </div>
        </div>

        {/* Tab Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-800 rounded-2xl self-stretch md:self-auto overflow-x-auto">
          {[
            { id: 'overview', label: 'Metrics', icon: Sparkles },
            { id: 'moderation', label: `Internships (${pendingOpportunities.length} pending)`, icon: Briefcase },
            { id: 'project_inquiries', label: `Project Requests (${ecosystem.studentProjectInquiries.length})`, icon: Terminal },
            { id: 'audit_logs', label: `Audit Trail (${auditLogs.length})`, icon: FileText },
            { id: 'organizations', label: `Organizations (${organizations.length})`, icon: Building2 },
            { id: 'reports', label: `Reports (${activeReports.length})`, icon: Flag },
            { id: 'deletions', label: `Erasure (${pendingDeletions.length})`, icon: UserX },
            { id: 'messages', label: `Inquiries (${partnershipInquiries.length + contactMessages.length})`, icon: Mail },
            { id: 'client_projects', label: `Client Projects (${ecosystem.clientProjects.length})`, icon: Briefcase },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  isActive ? 'bg-purple-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW METRICS */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-slate-400 text-xs font-medium">Total Opportunities</span>
              <p className="text-2xl font-black text-slate-900 mt-1">{opportunities.length}</p>
              <span className="text-[11px] text-emerald-600 font-semibold mt-1 inline-block">
                {opportunities.filter((o) => o.approvalStatus === 'approved').length} Active & Approved
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-slate-400 text-xs font-medium">Applications Received</span>
              <p className="text-2xl font-black text-blue-600 mt-1">{applications.length}</p>
              <span className="text-[11px] text-slate-500 font-semibold mt-1 inline-block">Across all college listings</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-slate-400 text-xs font-medium">Pending Approvals</span>
              <p className="text-2xl font-black text-amber-600 mt-1">{pendingOpportunities.length}</p>
              <span className="text-[11px] text-amber-600 font-semibold mt-1 inline-block">Requires moderator review</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-slate-400 text-xs font-medium">Reported Listings</span>
              <p className="text-2xl font-black text-rose-600 mt-1">{activeReports.length}</p>
              <span className="text-[11px] text-rose-600 font-semibold mt-1 inline-block">Student grievance queue</span>
            </div>
          </div>

          {/* Quick action card for Database schema */}
          <div className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-1 max-w-xl">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Terminal className="w-5 h-5 text-purple-300" />
                <span>Supabase PostgreSQL + RLS Production Schema</span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                CampusLaunch uses normalized relational tables for security. You can inspect or copy the DDL and RLS policies for cloud deployment at any time.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenSqlModal}
              className="px-5 py-2.5 rounded-xl bg-white text-purple-950 font-bold text-xs hover:bg-slate-100 shadow-md transition-colors whitespace-nowrap"
            >
              Open SQL Drawer
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: OPPORTUNITY MODERATION */}
      {activeTab === 'moderation' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-slate-900">Internship Moderation &amp; Publishing</h2>
              <p className="text-xs text-slate-500">Approve/reject listings or publish a new verified/sample internship</p>
            </div>
            {onSaveOpportunity && (
              <button
                type="button"
                onClick={() => setShowCreateForm((v) => !v)}
                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
              >
                {showCreateForm ? 'Close Form' : '+ Publish Internship'}
              </button>
            )}
          </div>

          {showCreateForm && onSaveOpportunity && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (newOpp.title.trim().length < 5 || newOpp.description.trim().length < 20) {
                  notify('Enter a title (5+ chars) and description (20+ chars).', 'error');
                  return;
                }
                setCreatingOpp(true);
                try {
                  await onSaveOpportunity({
                    id: `opp-${Date.now()}`,
                    slug: slugify(newOpp.title),
                    title: newOpp.title.trim(),
                    type: 'internship',
                    description: newOpp.description.trim(),
                    organizationId: 'org-campuslaunch',
                    organizationName: newOpp.organizationName.trim() || 'CampusLaunch',
                    organizerVerified: !newOpp.isSample,
                    verificationLevel: newOpp.isSample ? 'unverified' : 'community_vetted',
                    isSample: newOpp.isSample,
                    category: newOpp.category,
                    skills: newOpp.skills.split(',').map((s) => s.trim()).filter(Boolean),
                    eligibility: newOpp.eligibility.trim(),
                    mode: newOpp.mode,
                    location: newOpp.location.trim(),
                    applicationType: 'internal',
                    registrationDeadline: newOpp.deadline || undefined,
                    duration: newOpp.duration.trim(),
                    openingsCount: newOpp.openingsCount ? Number(newOpp.openingsCount) || undefined : undefined,
                    compensationType: newOpp.compensationType,
                    compensationDetails: newOpp.compensationDetails.trim() || undefined,
                    publicationStatus: 'published',
                    approvalStatus: 'approved',
                    featuredStatus: false,
                    createdBy: currentUser.id,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  });
                  setShowCreateForm(false);
                  setNewOpp((p) => ({ ...p, title: '', description: '' }));
                } finally {
                  setCreatingOpp(false);
                }
              }}
              className="bg-white rounded-2xl border border-blue-200 p-5 shadow-xs space-y-4 text-xs"
            >
              <h3 className="text-sm font-bold text-slate-900">Create Internship Listing</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Internship Title *"
                  value={newOpp.title}
                  onChange={(e) => setNewOpp({ ...newOpp, title: e.target.value })}
                  className="p-2.5 rounded-xl border border-slate-200"
                />
                <select
                  value={newOpp.category}
                  onChange={(e) => setNewOpp({ ...newOpp, category: e.target.value })}
                  className="p-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  {INTERNSHIP_DOMAINS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <input
                  required
                  placeholder="Organization Name *"
                  value={newOpp.organizationName}
                  onChange={(e) => setNewOpp({ ...newOpp, organizationName: e.target.value })}
                  className="p-2.5 rounded-xl border border-slate-200"
                />
                <select
                  value={newOpp.mode}
                  onChange={(e) => setNewOpp({ ...newOpp, mode: e.target.value as OpportunityMode })}
                  className="p-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="online">Remote</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="offline">On-site</option>
                </select>
                <input
                  placeholder="Duration (e.g. 8 Weeks)"
                  value={newOpp.duration}
                  onChange={(e) => setNewOpp({ ...newOpp, duration: e.target.value })}
                  className="p-2.5 rounded-xl border border-slate-200"
                />
                <input
                  placeholder="Skills (comma-separated)"
                  value={newOpp.skills}
                  onChange={(e) => setNewOpp({ ...newOpp, skills: e.target.value })}
                  className="p-2.5 rounded-xl border border-slate-200"
                />
                <select
                  value={newOpp.compensationType}
                  onChange={(e) => setNewOpp({ ...newOpp, compensationType: e.target.value as CompensationType })}
                  className="p-2.5 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="none">Stipend Not Specified</option>
                  <option value="paid">Confirmed Paid Stipend</option>
                  <option value="unpaid">Unpaid / Learning</option>
                </select>
                <input
                  placeholder="Confirmed Stipend Details (optional)"
                  value={newOpp.compensationDetails}
                  onChange={(e) => setNewOpp({ ...newOpp, compensationDetails: e.target.value })}
                  className="p-2.5 rounded-xl border border-slate-200"
                />
                <input
                  type="number"
                  min={1}
                  placeholder="Confirmed Openings (optional)"
                  value={newOpp.openingsCount}
                  onChange={(e) => setNewOpp({ ...newOpp, openingsCount: e.target.value })}
                  className="p-2.5 rounded-xl border border-slate-200"
                />
                <input
                  type="date"
                  value={newOpp.deadline}
                  onChange={(e) => setNewOpp({ ...newOpp, deadline: e.target.value })}
                  className="p-2.5 rounded-xl border border-slate-200"
                />
                <label className="sm:col-span-2 inline-flex items-center gap-2 text-slate-700">
                  <input
                    type="checkbox"
                    checked={newOpp.isSample}
                    onChange={(e) => setNewOpp({ ...newOpp, isSample: e.target.checked })}
                  />
                  <span>Mark as Sample Preview (never shown as real open seat)</span>
                </label>
              </div>
              <textarea
                required
                rows={3}
                placeholder="Role overview, learning outcomes, and eligibility..."
                value={newOpp.description}
                onChange={(e) => setNewOpp({ ...newOpp, description: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
              <button
                type="submit"
                disabled={creatingOpp}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white font-bold"
              >
                {creatingOpp ? 'Publishing...' : 'Save & Publish Listing'}
              </button>
            </form>
          )}

          <div className="space-y-3">
            {opportunities.map((opp) => (
              <div
                key={opp.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      {opp.type}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        opp.approvalStatus === 'approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : opp.approvalStatus === 'rejected'
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {opp.approvalStatus}
                    </span>
                    {opp.isSample && (
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded">
                        Sample Demo Record
                      </span>
                    )}
                    {opp.featuredStatus && (
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-800 px-2 py-0.5 rounded flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Featured
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-slate-900">{opp.title}</h3>
                  <p className="text-xs text-slate-500">
                    Host: <strong className="text-slate-700">{opp.organizationName}</strong> • Deadline:{' '}
                    {formatDateIN(opp.registrationDeadline)} • Mode: {opp.mode}
                  </p>
                  {safeExternalHref(opp.sourceUrl) && (
                    <a
                      href={safeExternalHref(opp.sourceUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <span>Announcement: {opp.sourceUrl}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 self-end lg:self-center">
                  <button
                    type="button"
                    onClick={() => {
                      onToggleFeatureOpportunity(opp.id);
                      notify(opp.featuredStatus ? 'Removed from Featured' : 'Marked as Featured Opportunity');
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                      opp.featuredStatus
                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opp.featuredStatus ? 'Unfeature' : 'Feature'}
                  </button>

                  {opp.approvalStatus !== 'approved' && (
                    <button
                      type="button"
                      onClick={() => {
                        const note = prompt('Enter moderation audit note for approval:', 'Pre-screened and verified.');
                        onApproveOpportunity(opp.id, note || undefined);
                        notify(`Approved "${opp.title}" for public discovery.`);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                    </button>
                  )}

                  {opp.approvalStatus !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => {
                        const note = prompt('Enter reason for rejection:', 'Incomplete documentation or unverified stipend.');
                        onRejectOpportunity(opp.id, note || undefined);
                        notify(`Rejected listing "${opp.title}".`, 'info');
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs"
                    >
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: MODERATION AUDIT LOGS (P1 REQUIREMENT) */}
      {activeTab === 'audit_logs' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">Moderation Audit Logs</h2>
            <p className="text-xs text-slate-500">Immutable trail of administrative approvals, rejections, and verifications</p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200 text-[10px]">
                  <tr>
                    <th className="p-3.5">Timestamp</th>
                    <th className="p-3.5">Action</th>
                    <th className="p-3.5">Target</th>
                    <th className="p-3.5">Moderator</th>
                    <th className="p-3.5">Audit Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50">
                      <td className="p-3.5 text-slate-500 whitespace-nowrap">{formatDateIN(log.createdAt, true)}</td>
                      <td className="p-3.5 font-bold uppercase text-[10px]">
                        <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                          {log.action.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3.5 font-semibold text-slate-900 max-w-xs truncate">{log.targetTitle}</td>
                      <td className="p-3.5 text-slate-600">{log.adminName}</td>
                      <td className="p-3.5 text-slate-500 italic max-w-xs truncate">{log.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ORGANIZATIONS VERIFICATION */}
      {activeTab === 'organizations' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">Organizations & Campus Clubs</h2>
            <p className="text-xs text-slate-500">Verify company & university club partner identities</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {organizations.map((org) => (
              <div key={org.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <span>{org.name}</span>
                      {org.verificationStatus === 'verified' && (
                        <CheckCircle2 className="w-4 h-4 text-blue-600 fill-blue-50" />
                      )}
                    </h3>
                    <p className="text-[11px] text-slate-500 capitalize">{org.organizationType} • {org.contactEmail}</p>
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                      org.verificationStatus === 'verified'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {org.verificationStatus}
                  </span>
                </div>

                <p className="text-xs text-slate-600 line-clamp-2">{org.description}</p>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  {safeExternalHref(org.website) ? (
                    <a
                      href={safeExternalHref(org.website)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                    >
                      <span>Website</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-slate-400">No website</span>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onVerifyOrganization(org.id);
                      notify(`Updated verification status for ${org.name}`);
                    }}
                    className={`px-3 py-1 rounded-xl text-xs font-bold ${
                      org.verificationStatus === 'verified'
                        ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {org.verificationStatus === 'verified' ? 'Revoke Verification' : 'Verify Partner'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: REPORTED LISTINGS QUEUE */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">Student Grievances & Integrity Reports</h2>
            <p className="text-xs text-slate-500">Promptly review suspected scam listings or broken external links</p>
          </div>

          {reportedListings.length > 0 ? (
            <div className="space-y-3">
              {reportedListings.map((rep) => (
                <div key={rep.id} className="bg-white rounded-2xl border border-rose-100 p-5 shadow-xs space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 px-2 py-0.5 rounded">
                        {rep.category.replace('_', ' ')}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-1">Listing: {rep.opportunityTitle}</h3>
                      <p className="text-[11px] text-slate-500">Reported by: {rep.reporterEmail} on {formatDateIN(rep.createdAt)}</p>
                    </div>
                    <span className="text-[10px] font-bold uppercase bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      {rep.status}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700 leading-relaxed border border-slate-100">
                    {rep.details}
                  </div>

                  <div className="pt-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onResolveReport(rep.id, 'dismiss');
                        notify('Report marked as dismissed.');
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                    >
                      Dismiss Report
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResolveReport(rep.id, 'suspend');
                        notify(`Action taken: Suspended reported listing.`);
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm"
                    >
                      Suspend Listing
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
              <p className="text-xs text-slate-500">Zero active reports in queue. All listings clear.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 6: DATA DELETION REQUESTS */}
      {activeTab === 'deletions' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">User Data Erasure Requests</h2>
            <p className="text-xs text-slate-500">Requests by students to permanently erase profile and application history</p>
          </div>

          {deletionRequests.length > 0 ? (
            <div className="space-y-3">
              {deletionRequests.map((req) => (
                <div key={req.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900 text-sm">{req.userName} ({req.userEmail})</p>
                    <p className="text-xs text-slate-500">Requested: {formatDateIN(req.requestedAt)} • Reason: {req.reason || 'Not specified'}</p>
                    <span className="text-[10px] uppercase font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                      {req.status}
                    </span>
                  </div>
                  {req.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => {
                        onProcessDeletionRequest(req.id);
                        notify(`Processed erasure request for ${req.userEmail}.`);
                      }}
                      className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl"
                    >
                      Execute Erasure
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="p-12 text-center bg-white rounded-3xl border border-slate-200">
              <p className="text-xs text-slate-500">Zero pending data deletion requests.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 7: INQUIRIES & MESSAGES */}
      {activeTab === 'messages' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">Partnership Inquiries & Support Messages</h2>
            <p className="text-xs text-slate-500">College placement offices, recruiters, and general inquiries</p>
          </div>

          <div className="space-y-3">
            {partnershipInquiries.map((inq) => (
              <div key={inq.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                      Partnership Inquiry
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{inq.name} ({inq.organization})</h3>
                    <p className="text-xs text-slate-500">{inq.email} • {inq.inquiryType}</p>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400">{formatDateIN(inq.createdAt)}</span>
                </div>
                <p className="text-xs text-slate-600 p-3 bg-slate-50 rounded-xl leading-relaxed">{inq.message}</p>
              </div>
            ))}

            {contactMessages.map((msg) => (
              <div key={msg.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      Contact Message
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 mt-1">{msg.name}</h3>
                    <p className="text-xs text-slate-500">{msg.email} • Subject: {msg.subject}</p>
                  </div>
                  <span className="text-[10px] font-semibold text-slate-400">{formatDateIN(msg.createdAt)}</span>
                </div>
                <p className="text-xs text-slate-600 p-3 bg-slate-50 rounded-xl leading-relaxed">{msg.message}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* STUDENT PROJECT INQUIRIES TAB */}
      {activeTab === 'project_inquiries' && (
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-black text-slate-900">Student Project Guidance Requests</h2>
            <p className="text-xs text-slate-500">
              Submissions from &ldquo;Build Your Project With CampusLaunch&rdquo; ({ecosystem.studentProjectInquiries.length})
            </p>
          </div>

          {ecosystem.studentProjectInquiries.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
              No student project inquiries recorded yet.
            </div>
          ) : (
            <div className="space-y-3">
              {ecosystem.studentProjectInquiries.map((inq) => (
                <div key={inq.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 px-2 py-0.5 rounded">
                        {inq.projectDomain}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 mt-1">
                        {inq.studentName} <span className="font-normal text-slate-500">· {inq.collegeName}</span>
                      </h3>
                      <p className="text-xs text-slate-500">
                        {inq.studentEmail}
                        {inq.preferredTechnology ? ` · Tech: ${inq.preferredTechnology}` : ''}
                        {inq.academicDeadline ? ` · Deadline: ${inq.academicDeadline}` : ''}
                        {inq.budgetNote ? ` · Budget: ${inq.budgetNote}` : ''}
                      </p>
                    </div>
                    {onUpdateStudentProjectInquiry ? (
                      <select
                        value={inq.status}
                        onChange={(e) =>
                          onUpdateStudentProjectInquiry(inq.id, e.target.value as StudentProjectInquiry['status'])
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800"
                      >
                        <option value="new">New</option>
                        <option value="reviewing">Reviewing</option>
                        <option value="mentoring">Mentoring</option>
                        <option value="completed">Completed</option>
                        <option value="archived">Archived</option>
                      </select>
                    ) : (
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                        {inq.status}
                      </span>
                    )}
                  </div>
                  <p className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 whitespace-pre-line">
                    {inq.projectDescription}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 8: CLIENT PROJECTS & BUSINESS INQUIRIES */}
      {activeTab === 'client_projects' && (
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-black text-slate-900">Client Projects & Business Inquiries</h2>
            <p className="text-xs text-slate-500">Convert inquiries, advance lifecycle stages, and review student submissions. All privileged writes are enforced by database RLS.</p>
          </div>

          <section aria-label="Business inquiries" className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Business inquiries ({ecosystem.businessInquiries.length})</h3>
            {ecosystem.businessInquiries.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">No business inquiries yet. Submissions from /services appear here.</div>
            ) : (
              ecosystem.businessInquiries.map((inq) => (
                <div key={inq.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{inq.businessName} <span className="font-medium text-slate-500">· {inq.clientName}</span></h4>
                      <p className="text-xs text-slate-500">{inq.email}{inq.phone ? ` · ${inq.phone}` : ''} · {inq.category}</p>
                    </div>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">{inq.status}</span>
                  </div>
                  <p className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">{inq.description}</p>
                  <p className="text-[11px] text-slate-500">
                    {inq.budgetRange ? `Budget: ${inq.budgetRange} · ` : ''}{inq.timeline ? `Timeline: ${inq.timeline} · ` : ''}
                    {inq.technologies.length ? `Tech: ${inq.technologies.join(', ')}` : ''}
                    {safeExternalHref(inq.referenceUrl) ? <> · <a href={safeExternalHref(inq.referenceUrl)} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Reference</a></> : ''}
                  </p>
                  {inq.status === 'new' && onConvertInquiry && (
                    <button type="button" onClick={() => onConvertInquiry(inq)} className="rounded-lg bg-blue-600 px-3.5 py-2 text-[11px] font-bold text-white hover:bg-blue-700">
                      Convert to client project
                    </button>
                  )}
                </div>
              ))
            )}
          </section>

          <section aria-label="Client projects" className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Client projects ({ecosystem.clientProjects.length})</h3>
            {ecosystem.clientProjects.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">No client projects yet. Convert an inquiry above to create the first one.</div>
            ) : (
              ecosystem.clientProjects.map((p) => {
                const members = ecosystem.projectMembers.filter((m) => m.projectId === p.id);
                const invoices = ecosystem.invoices.filter((i) => i.projectId === p.id);
                return (
                  <div key={p.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{p.businessName}</h4>
                        <p className="text-xs text-slate-500">{p.contactName} · {p.contactEmail} · {p.category} · created {formatDateIN(p.createdAt)}</p>
                      </div>
                      {onUpdateProjectStage && (
                        <label className="text-[11px] font-bold text-slate-500">
                          Stage{' '}
                          <select
                            value={p.stage}
                            onChange={(e) => onUpdateProjectStage(p.id, e.target.value as ProjectStage)}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-bold text-slate-800"
                            aria-label={`Stage for ${p.businessName}`}
                          >
                            {PROJECT_STAGES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                          </select>
                        </label>
                      )}
                    </div>
                    <p className="text-xs text-slate-600">{p.description}</p>
                    <p className="text-[11px] text-slate-500">
                      Team: {members.length ? members.map((m) => `${m.memberName || 'Member'} (${m.teamRole.replace('_', ' ')})`).join(', ') : 'not assigned'}
                      {p.mentorName ? ` · Mentor: ${p.mentorName}` : ''}
                      {invoices.length ? ` · Invoices: ${invoices.length}` : ''}
                    </p>
                  </div>
                );
              })
            )}
          </section>

          <section aria-label="Submission reviews" className="space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Student submissions to review ({ecosystem.submissions.filter((s) => s.reviewStatus === 'submitted').length} pending)</h3>
            {ecosystem.submissions.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs text-slate-500">No submissions yet.</div>
            ) : (
              ecosystem.submissions.map((s) => {
                const project = ecosystem.clientProjects.find((p) => p.id === s.projectId);
                return (
                  <div key={s.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900">{project?.businessName || 'Project'} <span className="ml-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">{s.reviewStatus.replace('_', ' ')}</span></p>
                      <span className="text-[11px] text-slate-400">{formatDateIN(s.createdAt)}</span>
                    </div>
                    <p className="text-xs">
                      {safeExternalHref(s.githubUrl) && <a href={safeExternalHref(s.githubUrl)} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-600 hover:underline">GitHub submission</a>}
                      {safeExternalHref(s.demoUrl) && <> · <a href={safeExternalHref(s.demoUrl)} target="_blank" rel="noopener noreferrer" className="font-semibold text-blue-600 hover:underline">Live demo</a></>}
                      {s.notes ? <span className="text-slate-500"> · {s.notes}</span> : null}
                    </p>
                    {s.mentorFeedback && <p className="text-xs text-slate-600">Feedback: {s.mentorFeedback}</p>}
                    {s.reviewStatus === 'submitted' && (
                      <div className="flex flex-wrap gap-2">
                        <input
                          value={reviewFeedback[s.id] || ''}
                          onChange={(e) => setReviewFeedback((f) => ({ ...f, [s.id]: e.target.value }))}
                          placeholder="Feedback for the student (optional)"
                          className="min-w-[220px] flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-blue-600"
                          aria-label="Feedback for student"
                        />
                        <button type="button" onClick={() => void handleReview(s.id, 'approved')} className="rounded-lg bg-emerald-600 px-3.5 py-2 text-[11px] font-bold text-white hover:bg-emerald-700">Approve</button>
                        <button type="button" onClick={() => void handleReview(s.id, 'changes_requested')} className="rounded-lg bg-amber-500 px-3.5 py-2 text-[11px] font-bold text-white hover:bg-amber-600">Request changes</button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </section>
        </div>
      )}
    </div>
  );
};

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
} from '../types';
import { formatDateIN } from '../utils/storage';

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
}) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'moderation' | 'audit_logs' | 'organizations' | 'reports' | 'deletions' | 'messages'
  >('overview');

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
            { id: 'moderation', label: `Moderation (${pendingOpportunities.length})`, icon: Briefcase },
            { id: 'audit_logs', label: `Audit Trail (${auditLogs.length})`, icon: FileText },
            { id: 'organizations', label: `Organizations (${organizations.length})`, icon: Building2 },
            { id: 'reports', label: `Reports (${activeReports.length})`, icon: Flag },
            { id: 'deletions', label: `Erasure (${pendingDeletions.length})`, icon: UserX },
            { id: 'messages', label: `Inquiries (${partnershipInquiries.length + contactMessages.length})`, icon: Mail },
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
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-slate-900">Opportunity Moderation Queue</h2>
              <p className="text-xs text-slate-500">Approve or reject organizer submissions and toggle featured status</p>
            </div>
          </div>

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
                  {opp.sourceUrl && (
                    <a
                      href={opp.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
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
                  <a
                    href={org.website}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>Website</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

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

      {/* TAB 6: DATA DELETION REQUESTS (DPDP ACT 2023) */}
      {activeTab === 'deletions' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-black text-slate-900">User Data Erasure Requests (DPDP Act Compliance)</h2>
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
    </div>
  );
};

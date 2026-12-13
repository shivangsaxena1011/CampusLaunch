import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ShieldAlert, DatabaseZap } from 'lucide-react';
import {
  UserAccount,
  UserProfile,
  Organization,
  Opportunity,
  Application,
  SavedOpportunity,
  ReportedListing,
  PartnershipInquiry,
  ContactMessage,
  ToastNotification,
  UserRole,
  ApplicationStatus,
  ModerationAuditLog,
  DataDeletionRequest,
  BusinessInquiry,
  EcosystemData,
  EMPTY_ECOSYSTEM,
  ProjectStage,
  StudentProjectInquiry,
} from './types';
import { generateUuid, roleHome, safeExternalHref } from './utils/storage';
import { isSupabaseConfigured, supabase, fetchUserRoleFromDatabase } from './lib/supabase';
import {
  fetchCoreData,
  fetchEcosystemData,
  saveOpportunity as repoSaveOpportunity,
  deleteOpportunity as repoDeleteOpportunity,
  patchOpportunity,
  toggleSaved as repoToggleSaved,
  submitApplication as repoSubmitApplication,
  patchApplicationStatus,
  upsertProfile,
  submitReport as repoSubmitReport,
  resolveReportRow,
  setOrganizationVerified,
  insertContactMessage,
  insertPartnershipInquiry,
  insertStudentProjectInquiry,
  updateStudentProjectInquiryStatus,
  requestDataDeletion as repoRequestDeletion,
  setDeletionStatus,
  insertAudit,
  setProjectStage as repoSetProjectStage,
  convertInquiryToProject,
  patchTaskStatus,
  addSubmission,
  mapClientProject,
} from './lib/repository';

// Common Components
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/ToastContainer';

// Modals
import { InternalApplicationModal } from './components/modals/InternalApplicationModal';
import { ExternalRedirectModal } from './components/modals/ExternalRedirectModal';
import { ReportModal } from './components/modals/ReportModal';
import { SqlMigrationModal } from './components/modals/SqlMigrationModal';
import { StructuredApplicationPayload } from './components/applications/InternshipApplicationForm';

// Pages
import { HomePage } from './pages/HomePage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { OpportunityDetailPage } from './pages/OpportunityDetailPage';
import { ApplyPage } from './pages/ApplyPage';
import { BuildProjectPage } from './pages/BuildProjectPage';
import { FaqPage } from './pages/FaqPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { OrganizerPortal } from './pages/OrganizerPortal';
import { AdminDashboard } from './pages/AdminDashboard';
import { ResourcesPage } from './pages/ResourcesPage';
import { OrganizationsPage } from './pages/OrganizationsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { PolicyPage } from './pages/PolicyPage';
import { ClientDashboard } from './pages/ClientDashboard';
import { ProjectWorkspace } from './pages/ProjectWorkspace';

export default function App() {
  const [currentRoute, setCurrentRoute] = useState<string>(
    () => window.location.pathname + window.location.search
  );

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [dataLoading, setDataLoading] = useState<boolean>(isSupabaseConfigured);

  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [savedOpportunities, setSavedOpportunities] = useState<SavedOpportunity[]>([]);
  const [reportedListings, setReportedListings] = useState<ReportedListing[]>([]);
  const [partnershipInquiries, setPartnershipInquiries] = useState<PartnershipInquiry[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [auditLogs, setAuditLogs] = useState<ModerationAuditLog[]>([]);
  const [deletionRequests, setDeletionRequests] = useState<DataDeletionRequest[]>([]);
  const [ecosystem, setEcosystem] = useState<EcosystemData>(EMPTY_ECOSYSTEM);

  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [applyModalOpp, setApplyModalOpp] = useState<Opportunity | null>(null);
  const [externalRedirectOpp, setExternalRedirectOpp] = useState<Opportunity | null>(null);
  const [reportModalOpp, setReportModalOpp] = useState<Opportunity | null>(null);
  const [sqlModalOpen, setSqlModalOpen] = useState(false);

  const notify = useCallback(
    (message: string, type: 'success' | 'info' | 'error' | 'warning' = 'success') => {
      const id = generateUuid();
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
    },
    []
  );

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const navigate = useCallback((path: string) => {
    setCurrentRoute(path);
    const here = window.location.pathname + window.location.search + window.location.hash;
    if (here !== path) {
      window.history.pushState({}, '', path);
    }
    const hashIdx = path.indexOf('#');
    if (hashIdx >= 0) {
      const id = path.slice(hashIdx + 1).split('?')[0];
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'auto' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onPop = () => setCurrentRoute(window.location.pathname + window.location.search);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  /* ----------------------------- data loading ----------------------------- */

  const reload = useCallback(async (userId: string | null) => {
    if (!supabase) return;
    setDataLoading(true);
    try {
      const core = await fetchCoreData(userId);
      setOpportunities(core.opportunities);
      setOrganizations(core.organizations);
      setApplications(core.applications);
      setSavedOpportunities(core.savedOpportunities);
      setReportedListings(core.reportedListings);
      setPartnershipInquiries(core.partnershipInquiries);
      setContactMessages(core.contactMessages);
      setAuditLogs(core.auditLogs);
      setDeletionRequests(core.deletionRequests);
      setProfiles(core.ownProfile ? [core.ownProfile] : []);
      if (core.ownProfile) {
        setCurrentUser((prev) =>
          prev && prev.id === core.ownProfile!.id ? { ...prev, name: core.ownProfile!.fullName || prev.name } : prev
        );
      }
    } catch (err) {
      console.error('[CampusLaunch] Failed to load data:', err);
    }
    try {
      setEcosystem(await fetchEcosystemData());
    } catch {
      setEcosystem(EMPTY_ECOSYSTEM);
    }
    setDataLoading(false);
  }, []);

  /* ------------------------------- auth ------------------------------- */
  // Role is read ONLY from public.user_roles (server-enforced). User
  // metadata is never trusted for authorization — display name only.

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      setDataLoading(false);
      return;
    }

    let cancelled = false;

    const syncUser = async (user: { id: string; email?: string; user_metadata?: Record<string, unknown>; created_at: string }) => {
      let dbRole = await fetchUserRoleFromDatabase(user.id);
      if (cancelled) return;
      // Google (OAuth) sign-up: the account-type chosen on the Register
      // tab was stashed in sessionStorage before redirect. Claim it
      // server-side — the RPC only ever grants student/client/organizer,
      // never mentor/admin. Missing RPC (migration not yet applied)
      // simply leaves the default student role in place.
      try {
        const wanted = sessionStorage.getItem('yf_oauth_role');
        if (wanted && ['student', 'client', 'organizer'].includes(wanted) && (!dbRole || dbRole === 'student')) {
          sessionStorage.removeItem('yf_oauth_role');
          const { data } = await supabase!.rpc('claim_self_service_role', { requested: wanted });
          if (typeof data === 'string') dbRole = data as UserRole;
        }
      } catch {
        /* keep the database role as-is */
      }
      if (cancelled) return;
      const role: UserRole = dbRole || 'student';
      setCurrentUser({
        id: user.id,
        name: (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name) || user.email?.split('@')[0] || 'User',
        email: user.email || '',
        role,
        createdAt: user.created_at,
      });
      setAuthLoading(false);
      reload(user.id);
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) void syncUser(session.user);
      else {
        setAuthLoading(false);
        reload(null);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) void syncUser(session.user);
      else if (!cancelled) {
        setCurrentUser(null);
        setAuthLoading(false);
        reload(null);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [reload]);

  useEffect(() => {
    if (!authLoading && currentUser && (currentRoute.startsWith('/login') || currentRoute.startsWith('/signup'))) {
      navigate(roleHome(currentUser.role));
    }
  }, [authLoading, currentUser, currentRoute, navigate]);

  const currentProfile = useMemo(
    () => profiles.find((p) => p.id === currentUser?.id) || null,
    [profiles, currentUser]
  );
  const currentRole = currentUser?.role || null;

  const savedOpportunityIds = useMemo(() => {
    if (!currentUser) return [];
    return savedOpportunities.filter((s) => s.userId === currentUser.id).map((s) => s.opportunityId);
  }, [savedOpportunities, currentUser]);

  const userApplications = useMemo(() => {
    if (!currentUser) return [];
    return applications.filter((a) => a.studentId === currentUser.id);
  }, [applications, currentUser]);

  const errMsg = (err: unknown, fallback: string) =>
    err instanceof Error ? err.message : fallback;

  /* ------------------------------ handlers ------------------------------ */

  const handleToggleSave = async (opp: Opportunity) => {
    if (!currentUser) {
      notify('Please sign in to save opportunities to your dashboard.', 'info');
      navigate('/login');
      return;
    }
    const currently = savedOpportunities.some((s) => s.userId === currentUser.id && s.opportunityId === opp.id);
    try {
      const row = await repoToggleSaved(currentUser.id, opp.id, currently);
      if (currently) {
        setSavedOpportunities((prev) => prev.filter((s) => !(s.userId === currentUser!.id && s.opportunityId === opp.id)));
        notify(`Removed "${opp.title}" from Saved Opportunities.`, 'info');
      } else {
        setSavedOpportunities((prev) => [
          ...prev,
          { id: (row as { id: string }).id, userId: currentUser.id, opportunityId: opp.id, createdAt: new Date().toISOString() },
        ]);
        notify(`Saved "${opp.title}" to your dashboard!`, 'success');
      }
    } catch (err) {
      notify(errMsg(err, 'Could not update saved opportunities.'), 'error');
    }
  };

  const handleInitiateApply = (opp: Opportunity) => {
    if (opp.applicationType === 'external') {
      setExternalRedirectOpp(opp);
      return;
    }
    if (!currentUser) {
      notify('Please sign in or create a student account to submit your application.', 'info');
      navigate('/login');
      return;
    }
    const existing = applications.find(
      (a) => a.opportunityId === opp.id && a.studentId === currentUser.id && a.status !== 'Withdrawn'
    );
    if (existing) {
      notify('You have already submitted an active application for this opportunity.', 'info');
      return;
    }
    setApplyModalOpp(opp);
  };

  const submitOpportunityApplication = async (
    opportunityId: string,
    data: StructuredApplicationPayload
  ) => {
    if (!currentUser) throw new Error('Sign in required.');
    await repoSubmitApplication({
      opportunityId,
      studentId: currentUser.id,
      coverLetter: data.coverLetter,
      resumeReference: data.resumeReference,
      portfolioUrl: data.portfolioUrl,
      answers: data.answers,
      consent: data.applicantConsent,
    });
    await reload(currentUser.id);
  };

  const handleSubmitInternalApplication = async (data: StructuredApplicationPayload) => {
    if (!applyModalOpp || !currentUser) return;
    try {
      await submitOpportunityApplication(applyModalOpp.id, data);
      setApplyModalOpp(null);
      notify(`Application for "${applyModalOpp.title}" submitted successfully!`, 'success');
    } catch (err) {
      notify(errMsg(err, 'Could not submit your application.'), 'error');
    }
  };

  const handleWithdrawApplication = async (applicationId: string) => {
    try {
      await patchApplicationStatus(applicationId, 'Withdrawn');
      setApplications((prev) => prev.map((a) => (a.id === applicationId ? { ...a, status: 'Withdrawn' as ApplicationStatus } : a)));
      notify('Application withdrawn.', 'info');
    } catch (err) {
      notify(errMsg(err, 'Could not withdraw the application.'), 'error');
    }
  };

  const handleSaveOpportunity = async (opp: Opportunity) => {
    if (!currentUser) throw new Error('Sign in required.');
    try {
      const saved = await repoSaveOpportunity(opp, currentUser.id);
      setOpportunities((prev) => {
        const idx = prev.findIndex((o) => o.id === saved.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [saved, ...prev];
      });
    } catch (err) {
      notify(errMsg(err, 'Could not save the opportunity.'), 'error');
      throw err;
    }
  };

  const handleDeleteOpportunity = async (oppId: string) => {
    try {
      await repoDeleteOpportunity(oppId);
      setOpportunities((prev) => prev.filter((o) => o.id !== oppId));
      notify('Opportunity deleted.', 'info');
    } catch (err) {
      notify(errMsg(err, 'Could not delete the opportunity.'), 'error');
    }
  };

  const handleUpdateApplicationStatus = async (appId: string, newStatus: ApplicationStatus) => {
    try {
      await patchApplicationStatus(appId, newStatus);
      setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status: newStatus, updatedAt: new Date().toISOString() } : a)));
    } catch (err) {
      notify(errMsg(err, 'Could not update the application status.'), 'error');
    }
  };

  const audit = (action: string, targetId: string, targetTitle: string, targetType: string, notes?: string) => {
    if (!currentUser) return;
    void insertAudit({ adminId: currentUser.id, adminName: currentUser.name, action, targetId, targetTitle, targetType, notes });
  };

  const handleApproveOpportunity = async (oppId: string, notes?: string) => {
    const opp = opportunities.find((o) => o.id === oppId);
    try {
      await patchOpportunity(oppId, {
        approval_status: 'approved',
        publication_status: 'published',
        organizer_verified: true,
        last_verified_at: new Date().toISOString(),
        verified_by: currentUser?.id || null,
        verification_notes: notes || 'Approved by administrator.',
      });
      setOpportunities((prev) =>
        prev.map((o) => (o.id === oppId ? { ...o, approvalStatus: 'approved', publicationStatus: 'published', organizerVerified: true } : o))
      );
      audit('approve_opp', oppId, opp?.title || 'Opportunity', 'opportunity', notes);
      notify('Opportunity approved and published.', 'success');
    } catch (err) {
      notify(errMsg(err, 'Could not approve the opportunity.'), 'error');
    }
  };

  const handleRejectOpportunity = async (oppId: string, notes?: string) => {
    const opp = opportunities.find((o) => o.id === oppId);
    try {
      await patchOpportunity(oppId, { approval_status: 'rejected', verification_notes: notes || null });
      setOpportunities((prev) => prev.map((o) => (o.id === oppId ? { ...o, approvalStatus: 'rejected' } : o)));
      audit('reject_opp', oppId, opp?.title || 'Opportunity', 'opportunity', notes);
      notify('Opportunity rejected.', 'info');
    } catch (err) {
      notify(errMsg(err, 'Could not reject the opportunity.'), 'error');
    }
  };

  const handleToggleFeatureOpportunity = async (oppId: string) => {
    const opp = opportunities.find((o) => o.id === oppId);
    const next = !opp?.featuredStatus;
    try {
      await patchOpportunity(oppId, { featured_status: next });
      setOpportunities((prev) => prev.map((o) => (o.id === oppId ? { ...o, featuredStatus: next } : o)));
      audit(next ? 'feature_opp' : 'unfeature_opp', oppId, opp?.title || 'Opportunity', 'opportunity');
    } catch (err) {
      notify(errMsg(err, 'Could not update featured status.'), 'error');
    }
  };

  const handleVerifyOrganization = async (orgId: string) => {
    const org = organizations.find((o) => o.id === orgId);
    const verified = org?.verificationStatus !== 'verified';
    try {
      await setOrganizationVerified(orgId, verified, currentUser?.id || '');
      setOrganizations((prev) =>
        prev.map((o) => (o.id === orgId ? { ...o, verificationStatus: verified ? 'verified' : 'pending' } : o))
      );
      audit(verified ? 'verify_org' : 'revoke_org', orgId, org?.name || 'Organization', 'organization');
      notify(verified ? 'Organization verified.' : 'Organization verification revoked.', 'success');
    } catch (err) {
      notify(errMsg(err, 'Could not update organization verification.'), 'error');
    }
  };

  const handleResolveReport = async (reportId: string, action: 'dismiss' | 'suspend', notes?: string) => {
    const report = reportedListings.find((r) => r.id === reportId);
    if (!report) return;
    try {
      if (action === 'suspend') {
        await patchOpportunity(report.opportunityId, { approval_status: 'suspended' });
        setOpportunities((prev) => prev.map((o) => (o.id === report.opportunityId ? { ...o, approvalStatus: 'suspended' } : o)));
      }
      await resolveReportRow(reportId, action === 'dismiss' ? 'dismissed' : 'resolved', notes, currentUser?.id);
      setReportedListings((prev) =>
        prev.map((r) => (r.id === reportId ? { ...r, status: action === 'dismiss' ? 'dismissed' : 'resolved', moderatorNotes: notes } : r))
      );
      audit('resolve_report', reportId, `Report on ${report.opportunityTitle}`, 'report', notes);
      notify('Report resolved.', 'success');
    } catch (err) {
      notify(errMsg(err, 'Could not resolve the report.'), 'error');
    }
  };

  const handleRequestDataDeletion = async (reason: string) => {
    if (!currentUser) return;
    try {
      await repoRequestDeletion(currentUser.id, currentUser.email, reason);
      notify('Your data-erasure request has been registered. An administrator will process it.', 'info');
    } catch (err) {
      notify(errMsg(err, 'Could not register the deletion request.'), 'error');
    }
  };

  const handleProcessDeletionRequest = async (requestId: string) => {
    try {
      // A browser client (anon key) cannot delete Supabase Auth users by
      // design. Mark processing; final erasure runs via the Auth Admin API
      // with the service role on a server — never in frontend code.
      await setDeletionStatus(requestId, 'processing');
      setDeletionRequests((prev) => prev.map((d) => (d.id === requestId ? { ...d, status: 'processing' } : d)));
      notify(
        'Request marked as processing. Final account erasure must be completed server-side via the Supabase Auth Admin API.',
        'warning'
      );
    } catch (err) {
      notify(errMsg(err, 'Could not update the deletion request.'), 'error');
    }
  };

  const handleSubmitReport = async (data: { category: ReportedListing['category']; details: string; email: string }) => {
    if (!reportModalOpp) return;
    try {
      await repoSubmitReport({
        opportunityId: reportModalOpp.id,
        reportedBy: currentUser?.id || null,
        email: data.email,
        category: data.category,
        details: data.details,
      });
      setReportModalOpp(null);
      notify('Thank you. Your report has been submitted to moderation.', 'info');
    } catch (err) {
      notify(errMsg(err, 'Could not submit the report.'), 'error');
    }
  };

  const handleUpdateProfile = async (updated: UserProfile) => {
    try {
      const saved = await upsertProfile(updated);
      setProfiles((prev) => {
        const idx = prev.findIndex((p) => p.id === saved.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [...prev, saved];
      });
      if (currentUser && saved.fullName) {
        setCurrentUser({ ...currentUser, name: saved.fullName });
      }
    } catch (err) {
      notify(errMsg(err, 'Could not update your profile.'), 'error');
      throw err;
    }
  };

  const handleAuthenticated = (account: UserAccount) => {
    setCurrentUser(account);
  };

  const handleLogout = async () => {
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        /* session state listener will clear the user */
      }
    }
    setCurrentUser(null);
    setEcosystem(EMPTY_ECOSYSTEM);
    notify('You have been signed out.');
    navigate('/');
  };

  /* ------------------------- ecosystem handlers ------------------------- */

  const handleSubmitStudentProjectInquiry = async (data: {
    studentName: string;
    studentEmail: string;
    collegeName: string;
    projectDomain: string;
    projectDescription: string;
    preferredTechnology: string;
    academicDeadline: string;
    budgetNote: string;
  }) => {
    try {
      const saved = await insertStudentProjectInquiry({
        ...data,
        studentId: currentUser?.id || null,
      });
      setEcosystem((prev) => ({
        ...prev,
        studentProjectInquiries: [saved, ...prev.studentProjectInquiries],
      }));
      notify('Project inquiry submitted! Our mentorship team will review it shortly.', 'success');
    } catch (err) {
      notify(errMsg(err, 'Could not submit project inquiry.'), 'error');
      throw err;
    }
  };

  const handleUpdateStudentProjectInquiry = async (
    id: string,
    status: StudentProjectInquiry['status'],
    notes?: string
  ) => {
    try {
      await updateStudentProjectInquiryStatus(id, status, notes);
      setEcosystem((prev) => ({
        ...prev,
        studentProjectInquiries: prev.studentProjectInquiries.map((inq) =>
          inq.id === id ? { ...inq, status, adminNotes: notes ?? inq.adminNotes } : inq
        ),
      }));
      notify('Project inquiry status updated.', 'success');
    } catch (err) {
      notify(errMsg(err, 'Could not update project inquiry.'), 'error');
    }
  };

  const handleUpdateProjectStage = async (projectId: string, stage: ProjectStage) => {
    try {
      await repoSetProjectStage(projectId, stage);
      setEcosystem((prev) => ({
        ...prev,
        clientProjects: prev.clientProjects.map((p) => (p.id === projectId ? { ...p, stage } : p)),
      }));
      notify('Project stage updated.', 'success');
    } catch (err) {
      notify(errMsg(err, 'Could not update the project stage.'), 'error');
    }
  };

  const handleConvertInquiry = async (inquiry: BusinessInquiry) => {
    try {
      const row = await convertInquiryToProject(inquiry);
      const project = mapClientProject(row as Record<string, unknown>);
      setEcosystem((prev) => ({
        ...prev,
        businessInquiries: prev.businessInquiries.map((i) => (i.id === inquiry.id ? { ...i, status: 'converted' as const } : i)),
        clientProjects: [project, ...prev.clientProjects],
      }));
      notify(`Client project created for ${inquiry.businessName}.`, 'success');
    } catch (err) {
      notify(errMsg(err, 'Could not convert the inquiry.'), 'error');
    }
  };

  const handleCompleteTask = async (taskId: string, status: 'in_progress' | 'in_review' | 'completed') => {
    try {
      await patchTaskStatus(taskId, status);
      setEcosystem((prev) => ({
        ...prev,
        projectTasks: prev.projectTasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
      }));
      notify('Task updated.', 'success');
    } catch (err) {
      notify(errMsg(err, 'Could not update the task.'), 'error');
    }
  };

  const handleSubmitWork = async (data: { projectId: string; taskId?: string | null; githubUrl: string; demoUrl?: string; notes?: string }) => {
    if (!currentUser) return;
    try {
      const row = await addSubmission({ ...data, studentId: currentUser.id });
      setEcosystem((prev) => ({ ...prev, submissions: [{ projectId: data.projectId, taskId: data.taskId || null, studentId: currentUser.id, githubUrl: data.githubUrl, demoUrl: data.demoUrl, notes: data.notes, reviewStatus: 'submitted' as const, createdAt: new Date().toISOString(), id: (row as unknown as { id: string }).id }, ...prev.submissions] }));
      notify('Work submitted for mentor review.', 'success');
      await reload(currentUser.id);
    } catch (err) {
      notify(errMsg(err, 'Could not submit your work.'), 'error');
      throw err;
    }
  };

  const handleSubmitContact = async (data: { name: string; email: string; subject: string; message: string }) => {
    try {
      await insertContactMessage(data);
      setContactMessages((prev) => [{ ...data, id: generateUuid(), status: 'new' as const, createdAt: new Date().toISOString() }, ...prev]);
    } catch (err) {
      notify(errMsg(err, 'Could not send your message. The backend may not be configured yet.'), 'error');
      throw err;
    }
  };

  const handleSubmitPartnership = async (data: { name: string; organization: string; email: string; inquiryType: string; message: string }) => {
    try {
      await insertPartnershipInquiry(data);
      setPartnershipInquiries((prev) => [{ ...data, id: generateUuid(), status: 'new' as const, createdAt: new Date().toISOString() }, ...prev]);
      notify('Partnership inquiry received. We will get back to you.', 'success');
    } catch (err) {
      notify(errMsg(err, 'Could not submit the inquiry. The backend may not be configured yet.'), 'error');
      throw err;
    }
  };

  /* ------------------------------- routing ------------------------------- */

  const noHash = currentRoute.split('#')[0];
  const [pathPart, queryPart] = noHash.split('?');
  const params = new URLSearchParams(queryPart || '');

  useEffect(() => {
    const titleMap: Record<string, string> = {
      '/': 'CampusLaunch — Student Internships & Practical Project Mentorship',
      '/internships': 'Explore Internships — CampusLaunch',
      '/apply': 'Apply for an Internship — CampusLaunch',
      '/build-project': 'Build Your Project With CampusLaunch',
      '/services': 'Build Your Project With CampusLaunch',
      '/about': 'About CampusLaunch',
      '/faq': 'Frequently Asked Questions — CampusLaunch',
      '/contact': 'Contact — CampusLaunch',
      '/privacy': 'Privacy Policy — CampusLaunch',
      '/terms': 'Terms & Conditions — CampusLaunch',
      '/login': 'Sign In — CampusLaunch',
      '/signup': 'Create Account — CampusLaunch',
    };
    document.title = titleMap[pathPart] || 'CampusLaunch — Internships & Student Projects';
  }, [pathPart]);

  const forbidden = (what: string) => (
    <div className="max-w-md mx-auto py-24 text-center space-y-4 px-4">
      <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
        <ShieldAlert className="w-7 h-7" />
      </div>
      <div className="space-y-1.5">
        <h2 className="text-2xl font-black text-slate-900">403 — Restricted Area</h2>
        <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
          {what} Privileges are assigned server-side and cannot be self-assigned.
        </p>
      </div>
      <button
        type="button"
        onClick={() => navigate('/')}
        className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors"
      >
        Return to Home
      </button>
    </div>
  );

  const loading = (label: string) => (
    <div className="max-w-md mx-auto py-24 text-center space-y-3 px-4" role="status">
      <p className="text-sm font-bold text-slate-700">{label}</p>
      <p className="text-xs text-slate-500">Loading from the database…</p>
    </div>
  );

  const renderContent = () => {
    const applySlugMatch = pathPart.match(/^\/internships\/([^/]+)\/apply$/);
    if (applySlugMatch) {
      const slug = decodeURIComponent(applySlugMatch[1]);
      const opp = opportunities.find((o) => o.slug === slug);
      return (
        <ApplyPage
          opportunity={opp}
          opportunities={opportunities}
          currentUser={currentUser}
          currentProfile={currentProfile}
          userApplications={userApplications}
          navigate={navigate}
          onSubmitApplication={submitOpportunityApplication}
          onSubmitGeneralApplication={handleSubmitContact}
          onInitiateExternalApply={handleInitiateApply}
        />
      );
    }

    const slugMatch = pathPart.match(/^\/internships\/(.+)$/);
    if (slugMatch) {
      const slug = decodeURIComponent(slugMatch[1]);
      const opp = opportunities.find((o) => o.slug === slug && o.type === 'internship');
      return (
        <OpportunityDetailPage
          opportunity={opp}
          navigate={navigate}
          currentUser={currentUser}
          currentProfile={currentProfile}
          userApplications={userApplications}
          isSaved={opp ? savedOpportunityIds.includes(opp.id) : false}
          onToggleSave={() => opp && void handleToggleSave(opp)}
          onInitiateApply={handleInitiateApply}
          onOpenReportModal={(o) => setReportModalOpp(o)}
          notify={notify}
        />
      );
    }

    switch (pathPart) {
      case '/':
        return (
          <HomePage
            opportunities={opportunities}
            navigate={navigate}
            savedOpportunityIds={savedOpportunityIds}
            onToggleSave={(o) => void handleToggleSave(o)}
            onInitiateApply={handleInitiateApply}
            onSubmitContact={handleSubmitContact}
            backendConfigured={isSupabaseConfigured}
            loading={dataLoading}
          />
        );

      case '/internships':
        return (
          <DiscoveryPage
            type="internship"
            opportunities={opportunities}
            navigate={navigate}
            savedOpportunityIds={savedOpportunityIds}
            onToggleSave={(o) => void handleToggleSave(o)}
            onInitiateApply={handleInitiateApply}
            initialQuery={params.get('q') || ''}
            initialCategory={params.get('category') || ''}
            initialMode={params.get('mode') || 'all'}
          />
        );

      case '/apply':
        return (
          <ApplyPage
            opportunities={opportunities}
            currentUser={currentUser}
            currentProfile={currentProfile}
            userApplications={userApplications}
            navigate={navigate}
            onSubmitApplication={submitOpportunityApplication}
            onSubmitGeneralApplication={handleSubmitContact}
            onInitiateExternalApply={handleInitiateApply}
          />
        );

      case '/build-project':
      case '/services':
        return (
          <BuildProjectPage
            currentUser={currentUser}
            initialDomain={params.get('domain') || ''}
            navigate={navigate}
            onSubmitInquiry={handleSubmitStudentProjectInquiry}
          />
        );

      case '/faq':
        return <FaqPage navigate={navigate} />;

      case '/client': {
        if (authLoading) return loading('Checking your session…');
        if (!currentUser) return <AuthPage initialMode="login" navigate={navigate} onAuthenticated={handleAuthenticated} notify={notify} />;
        if (currentRole !== 'client' && currentRole !== 'admin') return forbidden('The partner dashboard is restricted to authorized partner accounts.');
        return (
          <ClientDashboard
            currentUser={currentUser}
            ecosystem={ecosystem}
            navigate={navigate}
            notify={notify}
          />
        );
      }

      case '/projects': {
        if (authLoading) return loading('Checking your session…');
        if (!currentUser) return <AuthPage initialMode="login" navigate={navigate} onAuthenticated={handleAuthenticated} notify={notify} />;
        return (
          <ProjectWorkspace
            currentUser={currentUser}
            currentRole={currentRole}
            ecosystem={ecosystem}
            onCompleteTask={handleCompleteTask}
            onSubmitWork={handleSubmitWork}
            onUpdateProjectStage={handleUpdateProjectStage}
            navigate={navigate}
            notify={notify}
            reload={() => reload(currentUser.id)}
          />
        );
      }

      case '/dashboard':
      case '/dashboard/applications':
      case '/dashboard/saved':
      case '/dashboard/profile': {
        if (authLoading) return loading('Checking your session…');
        if (!currentUser) {
          return <AuthPage initialMode="login" navigate={navigate} onAuthenticated={handleAuthenticated} notify={notify} />;
        }
        const initialTab = pathPart.includes('applications')
          ? 'applications'
          : pathPart.includes('saved')
          ? 'saved'
          : pathPart.includes('profile')
          ? 'profile'
          : 'overview';
        return (
          <StudentDashboard
            initialTab={initialTab}
            currentUser={currentUser}
            profile={currentProfile}
            onUpdateProfile={handleUpdateProfile}
            applications={applications}
            opportunities={opportunities}
            savedOpportunities={savedOpportunities}
            navigate={navigate}
            onWithdrawApplication={(id) => void handleWithdrawApplication(id)}
            onToggleSave={(o) => void handleToggleSave(o)}
            onInitiateApply={handleInitiateApply}
            onRequestDataDeletion={(r) => void handleRequestDataDeletion(r)}
            notify={notify}
            ecosystem={ecosystem}
          />
        );
      }

      case '/organizer': {
        if (authLoading) return loading('Checking your session…');
        if (!currentUser) return <AuthPage initialMode="login" navigate={navigate} onAuthenticated={handleAuthenticated} notify={notify} />;
        if (currentRole !== 'organizer' && currentRole !== 'admin') return forbidden('The organizer portal requires an organizer account assigned by an administrator.');
        return (
          <OrganizerPortal
            currentUser={currentUser}
            organizations={organizations}
            opportunities={opportunities}
            applications={applications}
            navigate={navigate}
            onSaveOpportunity={handleSaveOpportunity}
            onDeleteOpportunity={(id) => void handleDeleteOpportunity(id)}
            onUpdateApplicationStatus={(id, s) => void handleUpdateApplicationStatus(id, s)}
            notify={notify}
          />
        );
      }

      case '/admin': {
        if (authLoading) return loading('Checking your session…');
        if (!currentUser || currentRole !== 'admin') return forbidden('This administrative console is restricted to verified platform administrators.');
        return (
          <AdminDashboard
            currentUser={currentUser}
            opportunities={opportunities}
            organizations={organizations}
            applications={applications}
            reportedListings={reportedListings}
            partnershipInquiries={partnershipInquiries}
            contactMessages={contactMessages}
            auditLogs={auditLogs}
            deletionRequests={deletionRequests}
            onApproveOpportunity={(id, n) => void handleApproveOpportunity(id, n)}
            onRejectOpportunity={(id, n) => void handleRejectOpportunity(id, n)}
            onToggleFeatureOpportunity={(id) => void handleToggleFeatureOpportunity(id)}
            onVerifyOrganization={(id) => void handleVerifyOrganization(id)}
            onResolveReport={(id, a, n) => void handleResolveReport(id, a, n)}
            onProcessDeletionRequest={(id) => void handleProcessDeletionRequest(id)}
            notify={notify}
            onOpenSqlModal={() => setSqlModalOpen(true)}
            ecosystem={ecosystem}
            onUpdateProjectStage={handleUpdateProjectStage}
            onConvertInquiry={(i) => void handleConvertInquiry(i)}
            onSaveOpportunity={handleSaveOpportunity}
            onUpdateStudentProjectInquiry={handleUpdateStudentProjectInquiry}
          />
        );
      }

      case '/resources':
        return <ResourcesPage />;

      case '/organizations':
        return <OrganizationsPage onSubmitInquiry={(d) => handleSubmitPartnership(d)} notify={notify} />;

      case '/about':
        return <AboutPage navigate={navigate} />;

      case '/contact':
        return <ContactPage onSubmitMessage={handleSubmitContact} notify={notify} />;

      case '/login':
        return <AuthPage initialMode="login" navigate={navigate} onAuthenticated={handleAuthenticated} notify={notify} />;

      case '/signup':
        return <AuthPage initialMode="signup" navigate={navigate} onAuthenticated={handleAuthenticated} notify={notify} />;

      case '/privacy':
        return <PolicyPage type="privacy" />;

      case '/terms':
        return <PolicyPage type="terms" />;

      default:
        return (
          <div className="max-w-md mx-auto py-20 text-center space-y-4 px-4">
            <h2 className="text-2xl font-black text-slate-800">404 - Page Not Found</h2>
            <p className="text-xs text-slate-500">The requested route does not exist.</p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-[#8B5CF6] text-white font-bold text-xs rounded-xl"
            >
              Back to Home
            </button>
          </div>
        );
    }
  };

  const isDarkRoute = pathPart === '/client' || pathPart === '/projects';

  return (
    <div
      className={`min-h-screen flex flex-col font-sans selection:bg-blue-600 selection:text-white ${
        isDarkRoute ? 'bg-[#080713] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      <Navbar
        currentRoute={pathPart}
        navigate={navigate}
        currentUser={currentUser}
        currentRole={currentRole}
        savedCount={savedOpportunityIds.length}
        appliedCount={userApplications.length}
        onLogout={() => void handleLogout()}
      />

      {!isSupabaseConfigured && (
        <div className="bg-amber-500/10 border-b border-amber-400/30 text-amber-200 text-[11px] px-4 py-2 text-center flex items-center justify-center gap-2" role="status">
          <DatabaseZap className="w-3.5 h-3.5 shrink-0" />
          <span>
            Backend not connected: set <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>, then apply the migrations in{' '}
            <code className="font-mono">supabase/migrations/</code>. Public pages still render; sign-in and submissions are disabled rather than faked locally.
          </span>
        </div>
      )}

      <main className="flex-1">{renderContent()}</main>

      <Footer navigate={navigate} onOpenSqlModal={() => setSqlModalOpen(true)} />

      {applyModalOpp && currentUser && (
        <InternalApplicationModal
          opportunity={applyModalOpp}
          currentUser={currentUser}
          currentProfile={currentProfile}
          existingApplications={userApplications}
          onClose={() => setApplyModalOpp(null)}
          onSubmit={(d) => void handleSubmitInternalApplication(d)}
        />
      )}

      {externalRedirectOpp && (
        <ExternalRedirectModal
          opportunity={externalRedirectOpp}
          onClose={() => setExternalRedirectOpp(null)}
          onConfirm={() => {
            const safeUrl = safeExternalHref(externalRedirectOpp.externalApplicationUrl);
            if (safeUrl) {
              window.open(safeUrl, '_blank', 'noopener,noreferrer');
            }
            setExternalRedirectOpp(null);
          }}
        />
      )}

      {reportModalOpp && (
        <ReportModal
          opportunity={reportModalOpp}
          currentUser={currentUser}
          onClose={() => setReportModalOpp(null)}
          onSubmitReport={(d) => void handleSubmitReport(d)}
        />
      )}

      {sqlModalOpen && <SqlMigrationModal onClose={() => setSqlModalOpen(false)} />}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

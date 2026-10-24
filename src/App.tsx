import React, { useState, useEffect, useMemo } from 'react';
import { ShieldAlert } from 'lucide-react';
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
} from './types';
import {
  INITIAL_ACCOUNTS,
  INITIAL_PROFILES,
  INITIAL_ORGANIZATIONS,
  INITIAL_OPPORTUNITIES,
  INITIAL_APPLICATIONS,
  INITIAL_SAVED_OPPORTUNITIES,
  INITIAL_REPORTED_LISTINGS,
  INITIAL_PARTNERSHIP_INQUIRIES,
  INITIAL_CONTACT_MESSAGES,
  INITIAL_AUDIT_LOGS,
  INITIAL_DELETION_REQUESTS,
} from './data/mockData';
import { safeGetStorage, safeSetStorage, generateUuid } from './utils/storage';
import { isSupabaseConfigured, supabase, logModerationAudit } from './lib/supabase';

// Common Components
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { ToastContainer } from './components/common/ToastContainer';

// Modals
import { InternalApplicationModal } from './components/modals/InternalApplicationModal';
import { ExternalRedirectModal } from './components/modals/ExternalRedirectModal';
import { ReportModal } from './components/modals/ReportModal';
import { SqlMigrationModal } from './components/modals/SqlMigrationModal';

// Pages
import { HomePage } from './pages/HomePage';
import { DiscoveryPage } from './pages/DiscoveryPage';
import { OpportunityDetailPage } from './pages/OpportunityDetailPage';
import { StudentDashboard } from './pages/StudentDashboard';
import { OrganizerPortal } from './pages/OrganizerPortal';
import { AdminDashboard } from './pages/AdminDashboard';
import { ResourcesPage } from './pages/ResourcesPage';
import { OrganizationsPage } from './pages/OrganizationsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { AuthPage } from './pages/AuthPage';
import { PolicyPage } from './pages/PolicyPage';

const STORAGE_PREFIX = 'campuslaunch_v4_clean_';

export default function App() {
  // Navigation State
  const [currentRoute, setCurrentRoute] = useState<string>('/');

  // Database Collections with LocalStorage Persistence
  const [accounts, setAccounts] = useState<UserAccount[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'accounts', INITIAL_ACCOUNTS)
  );
  const [profiles, setProfiles] = useState<UserProfile[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'profiles', INITIAL_PROFILES)
  );
  const [organizations, setOrganizations] = useState<Organization[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'organizations', INITIAL_ORGANIZATIONS)
  );
  const [opportunities, setOpportunities] = useState<Opportunity[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'opportunities', INITIAL_OPPORTUNITIES)
  );
  const [applications, setApplications] = useState<Application[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'applications', INITIAL_APPLICATIONS)
  );
  const [savedOpportunities, setSavedOpportunities] = useState<SavedOpportunity[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'saved_opportunities', INITIAL_SAVED_OPPORTUNITIES)
  );
  const [reportedListings, setReportedListings] = useState<ReportedListing[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'reported_listings', INITIAL_REPORTED_LISTINGS)
  );
  const [partnershipInquiries, setPartnershipInquiries] = useState<PartnershipInquiry[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'partnership_inquiries', INITIAL_PARTNERSHIP_INQUIRIES)
  );
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'contact_messages', INITIAL_CONTACT_MESSAGES)
  );
  const [auditLogs, setAuditLogs] = useState<ModerationAuditLog[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'audit_logs', INITIAL_AUDIT_LOGS)
  );
  const [deletionRequests, setDeletionRequests] = useState<DataDeletionRequest[]>(() =>
    safeGetStorage(STORAGE_PREFIX + 'deletion_requests', INITIAL_DELETION_REQUESTS)
  );

  // Active Session State (Defaults to null - unauthenticated guest)
  const [activeAccountId, setActiveAccountId] = useState<string | null>(() =>
    safeGetStorage(STORAGE_PREFIX + 'active_account_id', null)
  );

  // Sync Supabase Auth session on mount
  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          const userAccount: UserAccount = {
            id: session.user.id,
            name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            role: (session.user.user_metadata?.role as UserRole) || 'student',
            createdAt: session.user.created_at,
          };
          setAccounts((prev) => {
            if (prev.some((a) => a.id === userAccount.id)) return prev;
            return [...prev, userAccount];
          });
          setActiveAccountId(userAccount.id);
        }
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          const userAccount: UserAccount = {
            id: session.user.id,
            name: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
            email: session.user.email || '',
            role: (session.user.user_metadata?.role as UserRole) || 'student',
            createdAt: session.user.created_at,
          };
          setAccounts((prev) => {
            const idx = prev.findIndex((a) => a.id === userAccount.id);
            if (idx >= 0) {
              const copy = [...prev];
              copy[idx] = userAccount;
              return copy;
            }
            return [...prev, userAccount];
          });
          setActiveAccountId(userAccount.id);
        } else {
          setActiveAccountId(null);
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  // UI Modals & Notifications
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const [applyModalOpp, setApplyModalOpp] = useState<Opportunity | null>(null);
  const [externalRedirectOpp, setExternalRedirectOpp] = useState<Opportunity | null>(null);
  const [reportModalOpp, setReportModalOpp] = useState<Opportunity | null>(null);
  const [sqlModalOpen, setSqlModalOpen] = useState(false);

  // Sync state to LocalStorage
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'accounts', accounts);
  }, [accounts]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'profiles', profiles);
  }, [profiles]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'organizations', organizations);
  }, [organizations]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'opportunities', opportunities);
  }, [opportunities]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'applications', applications);
  }, [applications]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'saved_opportunities', savedOpportunities);
  }, [savedOpportunities]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'reported_listings', reportedListings);
  }, [reportedListings]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'partnership_inquiries', partnershipInquiries);
  }, [partnershipInquiries]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'contact_messages', contactMessages);
  }, [contactMessages]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'audit_logs', auditLogs);
  }, [auditLogs]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'deletion_requests', deletionRequests);
  }, [deletionRequests]);
  useEffect(() => {
    safeSetStorage(STORAGE_PREFIX + 'active_account_id', activeAccountId);
  }, [activeAccountId]);

  // Toast Notification Trigger
  const notify = (message: string, type: 'success' | 'info' | 'error' | 'warning' = 'success') => {
    const id = generateUuid();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Navigation Handler
  const navigate = (path: string) => {
    setCurrentRoute(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Current Session User & Profile
  const currentUser = useMemo(
    () => accounts.find((a) => a.id === activeAccountId) || null,
    [accounts, activeAccountId]
  );
  const currentProfile = useMemo(
    () => profiles.find((p) => p.id === activeAccountId) || null,
    [profiles, activeAccountId]
  );
  const currentRole = currentUser?.role || null;

  // Saved Opportunities IDs for current user
  const savedOpportunityIds = useMemo(() => {
    if (!currentUser) return [];
    return savedOpportunities
      .filter((s) => s.userId === currentUser.id)
      .map((s) => s.opportunityId);
  }, [savedOpportunities, currentUser]);

  // Applications for current user
  const userApplications = useMemo(() => {
    if (!currentUser) return [];
    return applications.filter((a) => a.studentId === currentUser.id);
  }, [applications, currentUser]);

  // Bookmark / Save Handler
  const handleToggleSave = (opp: Opportunity) => {
    if (!currentUser) {
      notify('Please sign in to save opportunities to your dashboard.', 'info');
      navigate('/login');
      return;
    }
    const existing = savedOpportunities.find(
      (s) => s.userId === currentUser.id && s.opportunityId === opp.id
    );
    if (existing) {
      setSavedOpportunities((prev) => prev.filter((s) => s.id !== existing.id));
      notify(`Removed "${opp.title}" from Saved Opportunities.`, 'info');
    } else {
      const newSaved: SavedOpportunity = {
        id: `save-${Date.now()}`,
        userId: currentUser.id,
        opportunityId: opp.id,
        createdAt: new Date().toISOString(),
      };
      setSavedOpportunities((prev) => [...prev, newSaved]);
      notify(`Saved "${opp.title}" to your dashboard!`, 'success');
    }
  };

  // Initiate Apply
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

  // Submit Internal Application
  const handleSubmitInternalApplication = (data: {
    coverLetter: string;
    resumeReference: string;
    portfolioUrl: string;
    applicantConsent: boolean;
  }) => {
    if (!applyModalOpp || !currentUser) return;

    const newApp: Application = {
      id: `app-${Date.now()}`,
      opportunityId: applyModalOpp.id,
      studentId: currentUser.id,
      studentName: currentProfile?.fullName || currentUser.name,
      studentEmail: currentUser.email,
      studentCollege: currentProfile?.college || 'Engineering Institute',
      studentGraduationYear: currentProfile?.graduationYear || 2026,
      studentSkills: currentProfile?.skills || ['React', 'TypeScript'],
      coverLetter: data.coverLetter,
      resumeReference: data.resumeReference,
      portfolioUrl: data.portfolioUrl,
      applicantConsent: data.applicantConsent,
      status: 'Submitted',
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setApplications((prev) => [newApp, ...prev]);
    setApplyModalOpp(null);
    notify(`Application for "${applyModalOpp.title}" submitted successfully!`, 'success');
  };

  // Withdraw Application
  const handleWithdrawApplication = (applicationId: string) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === applicationId ? { ...a, status: 'Withdrawn' as ApplicationStatus } : a))
    );
    notify('Application withdrawn.', 'info');
  };

  // Save / Update Opportunity
  const handleSaveOpportunity = (opp: Opportunity) => {
    setOpportunities((prev) => {
      const idx = prev.findIndex((o) => o.id === opp.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = opp;
        return copy;
      }
      return [opp, ...prev];
    });
  };

  // Delete Opportunity
  const handleDeleteOpportunity = (oppId: string) => {
    setOpportunities((prev) => prev.filter((o) => o.id !== oppId));
  };

  // Update Application Status (for Organizers & Admins)
  const handleUpdateApplicationStatus = (appId: string, newStatus: ApplicationStatus) => {
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, status: newStatus, updatedAt: new Date().toISOString() } : a))
    );
  };

  // Moderation Handlers (Admins) with Audit Logging
  const handleApproveOpportunity = (oppId: string, notes?: string) => {
    const opp = opportunities.find((o) => o.id === oppId);
    setOpportunities((prev) =>
      prev.map((o) =>
        o.id === oppId
          ? {
              ...o,
              approvalStatus: 'approved',
              publicationStatus: 'published',
              organizerVerified: true,
              lastVerifiedAt: new Date().toISOString(),
              verifiedBy: currentUser?.id,
              verificationNotes: notes || 'Approved by administrator.',
            }
          : o
      )
    );

    const auditEntry: ModerationAuditLog = {
      id: `audit-${Date.now()}`,
      adminId: currentUser?.id || 'admin',
      adminName: currentUser?.name || 'Administrator',
      action: 'approve_opp',
      targetId: oppId,
      targetTitle: opp?.title || 'Opportunity',
      targetType: 'opportunity',
      notes,
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [auditEntry, ...prev]);
    logModerationAudit(auditEntry.adminId, auditEntry.adminName, auditEntry.action, auditEntry.targetId, auditEntry.targetType, notes);
  };

  const handleRejectOpportunity = (oppId: string, notes?: string) => {
    const opp = opportunities.find((o) => o.id === oppId);
    setOpportunities((prev) =>
      prev.map((o) => (o.id === oppId ? { ...o, approvalStatus: 'rejected' } : o))
    );

    const auditEntry: ModerationAuditLog = {
      id: `audit-${Date.now()}`,
      adminId: currentUser?.id || 'admin',
      adminName: currentUser?.name || 'Administrator',
      action: 'reject_opp',
      targetId: oppId,
      targetTitle: opp?.title || 'Opportunity',
      targetType: 'opportunity',
      notes,
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [auditEntry, ...prev]);
  };

  const handleToggleFeatureOpportunity = (oppId: string) => {
    const opp = opportunities.find((o) => o.id === oppId);
    const newFeatured = !opp?.featuredStatus;
    setOpportunities((prev) =>
      prev.map((o) => (o.id === oppId ? { ...o, featuredStatus: newFeatured } : o))
    );

    const auditEntry: ModerationAuditLog = {
      id: `audit-${Date.now()}`,
      adminId: currentUser?.id || 'admin',
      adminName: currentUser?.name || 'Administrator',
      action: newFeatured ? 'feature_opp' : 'unfeature_opp',
      targetId: oppId,
      targetTitle: opp?.title || 'Opportunity',
      targetType: 'opportunity',
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [auditEntry, ...prev]);
  };

  const handleVerifyOrganization = (orgId: string) => {
    const org = organizations.find((o) => o.id === orgId);
    const newStatus = org?.verificationStatus === 'verified' ? 'pending' : 'verified';
    setOrganizations((prev) =>
      prev.map((o) =>
        o.id === orgId
          ? {
              ...o,
              verificationStatus: newStatus,
              verifiedAt: newStatus === 'verified' ? new Date().toISOString() : undefined,
              verifiedBy: newStatus === 'verified' ? currentUser?.id : undefined,
            }
          : o
      )
    );

    const auditEntry: ModerationAuditLog = {
      id: `audit-${Date.now()}`,
      adminId: currentUser?.id || 'admin',
      adminName: currentUser?.name || 'Administrator',
      action: newStatus === 'verified' ? 'verify_org' : 'revoke_org',
      targetId: orgId,
      targetTitle: org?.name || 'Organization',
      targetType: 'organization',
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [auditEntry, ...prev]);
  };

  // Resolve Student Report
  const handleResolveReport = (reportId: string, action: 'dismiss' | 'suspend', notes?: string) => {
    const report = reportedListings.find((r) => r.id === reportId);
    if (!report) return;

    if (action === 'suspend') {
      setOpportunities((prev) =>
        prev.map((o) => (o.id === report.opportunityId ? { ...o, approvalStatus: 'suspended' } : o))
      );
    }
    setReportedListings((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status: action === 'dismiss' ? 'dismissed' : 'resolved',
              moderatorNotes: notes,
              resolvedAt: new Date().toISOString(),
            }
          : r
      )
    );

    const auditEntry: ModerationAuditLog = {
      id: `audit-${Date.now()}`,
      adminId: currentUser?.id || 'admin',
      adminName: currentUser?.name || 'Administrator',
      action: 'resolve_report',
      targetId: reportId,
      targetTitle: `Report on ${report.opportunityTitle}`,
      targetType: 'report',
      notes: `${action.toUpperCase()}: ${notes || 'No notes'}`,
      createdAt: new Date().toISOString(),
    };
    setAuditLogs((prev) => [auditEntry, ...prev]);
  };

  // Data Deletion Workflow (DPDP Act 2023)
  const handleRequestDataDeletion = (reason: string) => {
    if (!currentUser) return;
    const req: DataDeletionRequest = {
      id: `del-${Date.now()}`,
      userId: currentUser.id,
      userEmail: currentUser.email,
      userName: currentUser.name,
      reason,
      status: 'pending',
      requestedAt: new Date().toISOString(),
    };
    setDeletionRequests((prev) => [req, ...prev]);
  };

  const handleProcessDeletionRequest = (requestId: string) => {
    const req = deletionRequests.find((d) => d.id === requestId);
    if (!req) return;

    // Erase user profile & applications
    setProfiles((prev) => prev.filter((p) => p.id !== req.userId));
    setApplications((prev) => prev.filter((a) => a.studentId !== req.userId));
    setSavedOpportunities((prev) => prev.filter((s) => s.userId !== req.userId));
    setAccounts((prev) => prev.filter((a) => a.id !== req.userId));
    setDeletionRequests((prev) =>
      prev.map((d) => (d.id === requestId ? { ...d, status: 'completed' as const } : d))
    );

    if (activeAccountId === req.userId) {
      setActiveAccountId(null);
      navigate('/');
    }
  };

  // Submit Report Modal
  const handleSubmitReport = (data: { category: any; details: string; email: string }) => {
    if (!reportModalOpp) return;
    const newReport: ReportedListing = {
      id: `rep-${Date.now()}`,
      opportunityId: reportModalOpp.id,
      opportunityTitle: reportModalOpp.title,
      reportedByUserId: currentUser?.id || 'guest',
      reporterEmail: data.email,
      category: data.category,
      details: data.details,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    setReportedListings((prev) => [newReport, ...prev]);
    setReportModalOpp(null);
    notify('Thank you. Your report has been submitted to moderation.', 'info');
  };

  // Update Profile
  const handleUpdateProfile = (updated: UserProfile) => {
    setProfiles((prev) => {
      const idx = prev.findIndex((p) => p.id === updated.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = updated;
        return copy;
      }
      return [...prev, updated];
    });
  };

  // Auth Handlers
  const handleLogin = (account: UserAccount) => {
    if (!accounts.some((a) => a.id === account.id)) {
      setAccounts((prev) => [...prev, account]);
    }
    setActiveAccountId(account.id);
  };

  const handleSignup = (name: string, email: string, role: UserRole) => {
    const id = `user-${Date.now()}`;
    const newAcc: UserAccount = {
      id,
      name,
      email,
      role,
      createdAt: new Date().toISOString(),
    };
    const newProf: UserProfile = {
      id,
      fullName: name,
      college: '',
      degree: '',
      graduationYear: 2026,
      bio: '',
      skills: ['React', 'JavaScript'],
      interests: ['Hackathons'],
      consentGivenAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setAccounts((prev) => [...prev, newAcc]);
    setProfiles((prev) => [...prev, newProf]);
    setActiveAccountId(id);
  };

  const handleLogout = () => {
    setActiveAccountId(null);
    notify('You have been signed out.');
    navigate('/');
  };

  // Main Route Switcher
  const renderContent = () => {
    // Dynamic Opportunity Detail Routes
    if (currentRoute.startsWith('/hackathons/')) {
      const slug = currentRoute.replace('/hackathons/', '');
      const opp = opportunities.find((o) => o.slug === slug && o.type === 'hackathon');
      return (
        <OpportunityDetailPage
          opportunity={opp}
          navigate={navigate}
          currentUser={currentUser}
          currentProfile={currentProfile}
          userApplications={userApplications}
          isSaved={opp ? savedOpportunityIds.includes(opp.id) : false}
          onToggleSave={() => opp && handleToggleSave(opp)}
          onInitiateApply={handleInitiateApply}
          onOpenReportModal={(o) => setReportModalOpp(o)}
          notify={notify}
        />
      );
    }

    if (currentRoute.startsWith('/internships/')) {
      const slug = currentRoute.replace('/internships/', '');
      const opp = opportunities.find((o) => o.slug === slug && o.type === 'internship');
      return (
        <OpportunityDetailPage
          opportunity={opp}
          navigate={navigate}
          currentUser={currentUser}
          currentProfile={currentProfile}
          userApplications={userApplications}
          isSaved={opp ? savedOpportunityIds.includes(opp.id) : false}
          onToggleSave={() => opp && handleToggleSave(opp)}
          onInitiateApply={handleInitiateApply}
          onOpenReportModal={(o) => setReportModalOpp(o)}
          notify={notify}
        />
      );
    }

    // Static Routes
    switch (currentRoute) {
      case '/':
        return (
          <HomePage
            opportunities={opportunities}
            navigate={navigate}
            savedOpportunityIds={savedOpportunityIds}
            onToggleSave={handleToggleSave}
            onInitiateApply={handleInitiateApply}
          />
        );

      case '/hackathons':
        return (
          <DiscoveryPage
            type="hackathon"
            opportunities={opportunities}
            navigate={navigate}
            savedOpportunityIds={savedOpportunityIds}
            onToggleSave={handleToggleSave}
            onInitiateApply={handleInitiateApply}
          />
        );

      case '/internships':
        return (
          <DiscoveryPage
            type="internship"
            opportunities={opportunities}
            navigate={navigate}
            savedOpportunityIds={savedOpportunityIds}
            onToggleSave={handleToggleSave}
            onInitiateApply={handleInitiateApply}
          />
        );

      case '/dashboard':
      case '/dashboard/applications':
      case '/dashboard/saved':
      case '/dashboard/profile': {
        if (!currentUser) {
          return (
            <AuthPage
              initialMode="login"
              navigate={navigate}
              onLogin={handleLogin}
              onSignup={handleSignup}
              accounts={accounts}
              notify={notify}
            />
          );
        }
        const initialTab = currentRoute.includes('applications')
          ? 'applications'
          : currentRoute.includes('saved')
          ? 'saved'
          : currentRoute.includes('profile')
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
            onWithdrawApplication={handleWithdrawApplication}
            onToggleSave={handleToggleSave}
            onInitiateApply={handleInitiateApply}
            onRequestDataDeletion={handleRequestDataDeletion}
            notify={notify}
          />
        );
      }

      case '/organizer':
        if (!currentUser) {
          return (
            <AuthPage
              initialMode="login"
              navigate={navigate}
              onLogin={handleLogin}
              onSignup={handleSignup}
              accounts={accounts}
              notify={notify}
            />
          );
        }
        return (
          <OrganizerPortal
            currentUser={currentUser}
            organizations={organizations}
            opportunities={opportunities}
            applications={applications}
            navigate={navigate}
            onSaveOpportunity={handleSaveOpportunity}
            onDeleteOpportunity={handleDeleteOpportunity}
            onUpdateApplicationStatus={handleUpdateApplicationStatus}
            notify={notify}
          />
        );

      case '/admin':
        if (!currentUser || currentRole !== 'admin') {
          return (
            <div className="max-w-md mx-auto py-24 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto shadow-xs">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <h2 className="text-2xl font-black text-slate-900">403 — Unauthorized Access</h2>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  This administrative console is restricted to verified platform administrators. Administrative privileges cannot be self-assigned.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
              >
                Return to Home
              </button>
            </div>
          );
        }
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
            onApproveOpportunity={handleApproveOpportunity}
            onRejectOpportunity={handleRejectOpportunity}
            onToggleFeatureOpportunity={handleToggleFeatureOpportunity}
            onVerifyOrganization={handleVerifyOrganization}
            onResolveReport={handleResolveReport}
            onProcessDeletionRequest={handleProcessDeletionRequest}
            notify={notify}
            onOpenSqlModal={() => setSqlModalOpen(true)}
          />
        );

      case '/resources':
        return <ResourcesPage />;

      case '/organizations':
        return (
          <OrganizationsPage
            onSubmitInquiry={(data) => {
              const inq: PartnershipInquiry = {
                id: `inq-${Date.now()}`,
                ...data,
                status: 'new',
                createdAt: new Date().toISOString(),
              };
              setPartnershipInquiries((prev) => [inq, ...prev]);
            }}
            notify={notify}
          />
        );

      case '/about':
        return <AboutPage />;

      case '/contact':
        return (
          <ContactPage
            onSubmitMessage={(data) => {
              const msg: ContactMessage = {
                id: `msg-${Date.now()}`,
                ...data,
                status: 'new',
                createdAt: new Date().toISOString(),
              };
              setContactMessages((prev) => [msg, ...prev]);
            }}
            notify={notify}
          />
        );

      case '/login':
        return (
          <AuthPage
            initialMode="login"
            navigate={navigate}
            onLogin={handleLogin}
            onSignup={handleSignup}
            accounts={accounts}
            notify={notify}
          />
        );

      case '/signup':
        return (
          <AuthPage
            initialMode="signup"
            navigate={navigate}
            onLogin={handleLogin}
            onSignup={handleSignup}
            accounts={accounts}
            notify={notify}
          />
        );

      case '/privacy':
        return <PolicyPage type="privacy" />;

      case '/terms':
        return <PolicyPage type="terms" />;

      default:
        return (
          <div className="max-w-md mx-auto py-20 text-center space-y-4">
            <h2 className="text-2xl font-black text-slate-800">404 - Page Not Found</h2>
            <p className="text-xs text-slate-500">The requested route does not exist.</p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-5 py-2.5 bg-blue-600 text-white font-bold text-xs rounded-xl"
            >
              Back to Home
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* 1. Main Navigation Bar */}
      <Navbar
        currentRoute={currentRoute}
        navigate={navigate}
        currentUser={currentUser}
        currentRole={currentRole}
        savedCount={savedOpportunityIds.length}
        appliedCount={userApplications.length}
        onLogout={handleLogout}
      />

      {/* 3. Main Dynamic Content View */}
      <main className="flex-1">{renderContent()}</main>

      {/* 4. Global Footer */}
      <Footer navigate={navigate} onOpenSqlModal={() => setSqlModalOpen(true)} />

      {/* 5. Interactive Modals */}
      {applyModalOpp && currentUser && (
        <InternalApplicationModal
          opportunity={applyModalOpp}
          currentUser={currentUser}
          currentProfile={currentProfile}
          onClose={() => setApplyModalOpp(null)}
          onSubmit={handleSubmitInternalApplication}
        />
      )}

      {externalRedirectOpp && (
        <ExternalRedirectModal
          opportunity={externalRedirectOpp}
          onClose={() => setExternalRedirectOpp(null)}
          onConfirm={() => {
            if (externalRedirectOpp.externalApplicationUrl) {
              window.open(externalRedirectOpp.externalApplicationUrl, '_blank', 'noopener,noreferrer');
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
          onSubmitReport={handleSubmitReport}
        />
      )}

      {sqlModalOpen && <SqlMigrationModal onClose={() => setSqlModalOpen(false)} />}

      {/* 6. Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

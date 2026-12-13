import React, { useMemo } from 'react';
import { Briefcase, ArrowRight, CheckCircle2, Circle, FileText, IndianRupee, Users, FolderKanban, Inbox } from 'lucide-react';
import { EcosystemData, PROJECT_STAGES, UserAccount } from '../types';
import { PROJECT_LIFECYCLE } from '../config/branding';
import { formatDateIN, formatMoney, safeExternalHref } from '../utils/storage';

interface ClientDashboardProps {
  currentUser: UserAccount;
  ecosystem: EcosystemData;
  navigate: (path: string) => void;
  notify: (msg: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
}

const STAGE_LABEL: Record<string, string> = {
  inquiry: 'Inquiry',
  requirement_analysis: 'Requirement Analysis',
  quotation: 'Quotation',
  agreement: 'Agreement',
  team_assignment: 'Team Assignment',
  development: 'Development',
  review: 'Review',
  testing: 'Testing',
  deployment: 'Deployment',
  handover: 'Handover',
  on_hold: 'On Hold',
  cancelled: 'Cancelled',
};

export const ClientDashboard: React.FC<ClientDashboardProps> = ({ currentUser, ecosystem, navigate }) => {
  const myProjects = useMemo(
    () =>
      ecosystem.clientProjects.filter(
        (p) => p.clientUserId === currentUser.id || p.contactEmail.toLowerCase() === currentUser.email.toLowerCase()
      ),
    [ecosystem.clientProjects, currentUser]
  );
  const myInquiriesCount = ecosystem.businessInquiries.filter((i) => i.email.toLowerCase() === currentUser.email.toLowerCase()).length;

  return (
    <div className="bg-[#080713] text-[#F8FAFC]">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A78BFA]">Youth Forge · Client</p>
            <h1 className="font-display mt-2 text-3xl font-bold">Your projects, stage by stage</h1>
            <p className="mt-1 text-sm text-slate-400">Signed in as {currentUser.email}. Only your own projects are visible here.</p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/services#inquiry')}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#7c3aed] px-5 py-2.5 text-xs font-bold text-white transition hover:brightness-110"
          >
            <Briefcase className="h-4 w-4" /> New project inquiry
          </button>
        </div>

        {myProjects.length === 0 ? (
          <div className="forge-glass rounded-3xl p-10 text-center" role="status">
            <Inbox className="mx-auto h-10 w-10 text-[#A78BFA]" />
            <h2 className="font-display mt-4 text-xl font-bold">No projects yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              {myInquiriesCount > 0
                ? `You have ${myInquiriesCount} inquiry${myInquiriesCount > 1 ? 'ies' : 'y'} with Youth Forge. Once an inquiry is converted into a project, it will be tracked here.`
                : 'Submit a project inquiry and Youth Forge will convert it into a tracked project after requirement analysis and quotation.'}
            </p>
            <button type="button" onClick={() => navigate('/services#inquiry')} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#8B5CF6] px-6 py-3 text-sm font-bold text-white hover:bg-[#7c3aed]">
              Start an inquiry <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          myProjects.map((project) => {
            const milestones = ecosystem.milestones.filter((m) => m.projectId === project.id);
            const members = ecosystem.projectMembers.filter((m) => m.projectId === project.id);
            const deliverables = ecosystem.deliverables.filter((d) => d.projectId === project.id);
            const agreements = ecosystem.agreements.filter((a) => a.projectId === project.id);
            const invoices = ecosystem.invoices.filter((i) => i.projectId === project.id);
            const paidCents = ecosystem.paymentRecords
              .filter((pr) => invoices.some((i) => i.id === pr.invoiceId))
              .reduce((sum, pr) => sum + pr.amountCents, 0);
            const stageIdx = PROJECT_STAGES.indexOf(project.stage);
            const activeStage = Math.max(0, Math.min(stageIdx, PROJECT_LIFECYCLE.length - 1));

            return (
              <article key={project.id} className="forge-glass overflow-hidden rounded-3xl">
                <div className="border-b border-white/8 p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl font-bold">{project.businessName}</h2>
                      <p className="text-xs text-slate-400">
                        {project.category} · {project.contactName} · started {formatDateIN(project.createdAt)}
                        {project.timeline ? ` · target: ${project.timeline}` : ''}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#8B5CF6]/20 px-3.5 py-1.5 text-[11px] font-bold text-[#A78BFA]">
                      {STAGE_LABEL[project.stage] || project.stage}
                    </span>
                  </div>
                  <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300">{project.description}</p>
                  {project.budgetRange && <p className="mt-2 text-xs text-slate-400">Agreed budget range: <strong className="text-slate-200">{project.budgetRange}</strong></p>}

                  {/* Lifecycle progress */}
                  <ol className="mt-6 flex flex-wrap gap-1.5" aria-label="Project lifecycle">
                    {PROJECT_LIFECYCLE.map((stage, i) => (
                      <li
                        key={stage}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                          i < activeStage
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : i === activeStage
                            ? 'bg-[#22D3EE]/15 text-[#22D3EE] ring-1 ring-[#22D3EE]/40'
                            : 'bg-white/[0.04] text-slate-500'
                        }`}
                        aria-current={i === activeStage ? 'step' : undefined}
                      >
                        {i < activeStage ? <CheckCircle2 className="h-3 w-3" /> : <Circle className="h-3 w-3" />}
                        {stage}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="grid gap-0 md:grid-cols-2 xl:grid-cols-4">
                  {/* Milestones */}
                  <section className="border-b border-white/8 p-6 md:border-r xl:border-b-0" aria-label="Milestones">
                    <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A78BFA]"><FolderKanban className="h-4 w-4" /> Milestones</h3>
                    {milestones.length ? (
                      <ul className="mt-4 space-y-3">
                        {milestones.map((m) => (
                          <li key={m.id} className="text-sm">
                            <p className="font-semibold text-slate-100">{m.title}</p>
                            <p className="text-[11px] text-slate-500">
                              {m.status.replace('_', ' ')}{m.dueDate ? ` · due ${formatDateIN(m.dueDate)}` : ''}
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="mt-3 text-[13px] text-slate-500">Milestones are added after agreement.</p>}
                  </section>

                  {/* Team */}
                  <section className="border-b border-white/8 p-6 xl:border-b-0 xl:border-r" aria-label="Assigned team">
                    <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A78BFA]"><Users className="h-4 w-4" /> Assigned team</h3>
                    {project.mentorName && <p className="mt-4 text-sm"><span className="text-slate-400">Mentor:</span> <strong className="text-slate-100">{project.mentorName}</strong></p>}
                    {members.length ? (
                      <ul className="mt-3 space-y-2.5">
                        {members.map((m) => (
                          <li key={m.userId} className="text-sm">
                            <span className="font-semibold text-slate-100">{m.memberName || 'Team member'}</span>{' '}
                            <span className="text-[11px] capitalize text-[#22D3EE]">{m.teamRole.replace('_', ' ')}</span>
                            {m.skills.length > 0 && <span className="block text-[11px] text-slate-500">{m.skills.join(', ')}</span>}
                          </li>
                        ))}
                      </ul>
                    ) : <p className="mt-3 text-[13px] text-slate-500">Team revealed at the Team Assignment stage.</p>}
                  </section>

                  {/* Deliverables & agreements */}
                  <section className="border-b border-white/8 p-6 md:border-r md:border-b-0" aria-label="Deliverables and documents">
                    <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A78BFA]"><FileText className="h-4 w-4" /> Deliverables & documents</h3>
                    {deliverables.length || agreements.length ? (
                      <ul className="mt-4 space-y-2.5 text-sm">
                        {agreements.map((a) => (
                          <li key={a.id}>
                            {safeExternalHref(a.documentUrl) ? (
                              <a href={safeExternalHref(a.documentUrl)} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#22D3EE] hover:underline">{a.title}</a>
                            ) : <span className="font-semibold text-slate-100">{a.title}</span>}{' '}
                            <span className="text-[11px] text-slate-500">({a.status})</span>
                          </li>
                        ))}
                        {deliverables.map((d) => (
                          <li key={d.id}>
                            {safeExternalHref(d.url) ? (
                              <a href={safeExternalHref(d.url)} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#22D3EE] hover:underline">{d.title}</a>
                            ) : <span className="font-semibold text-slate-100">{d.title}</span>}{' '}
                            <span className="text-[11px] text-slate-500">({d.status})</span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="mt-3 text-[13px] text-slate-500">Agreements and deliverables appear here as the project progresses.</p>}
                  </section>

                  {/* Payments */}
                  <section className="p-6" aria-label="Payments">
                    <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A78BFA]"><IndianRupee className="h-4 w-4" /> Invoices & payments</h3>
                    {invoices.length ? (
                      <ul className="mt-4 space-y-2.5 text-sm">
                        {invoices.map((inv) => (
                          <li key={inv.id} className="flex items-center justify-between gap-3">
                            <span className="text-slate-200">{formatMoney(inv.amountCents, inv.currency)}{inv.reference ? <span className="block text-[11px] text-slate-500">{inv.reference}</span> : null}</span>
                            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${inv.status === 'paid' ? 'bg-emerald-500/15 text-emerald-300' : inv.status === 'overdue' ? 'bg-rose-500/15 text-rose-300' : 'bg-white/[0.06] text-slate-300'}`}>
                              {inv.status}
                            </span>
                          </li>
                        ))}
                        <li className="border-t border-white/8 pt-2.5 text-[12px] text-slate-400">
                          Recorded payments: <strong className="text-slate-100">{formatMoney(paidCents)}</strong>
                        </li>
                      </ul>
                    ) : <p className="mt-3 text-[13px] text-slate-500">Invoices are issued as milestones are agreed — payment terms are in your quotation.</p>}
                    <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
                      Payments are confirmed by Youth Forge after receipt and recorded here manually; this dashboard never takes money itself.
                    </p>
                  </section>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};

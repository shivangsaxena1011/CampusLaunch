import React, { useMemo, useState } from 'react';
import { FolderKanban, ArrowRight, CheckCircle2, Clock, Send, GitBranch, ExternalLink, Award, UserCheck, Plus, Trash2 } from 'lucide-react';
import { EcosystemData, ProjectStage, UserAccount, UserRole } from '../types';
import { formatDateIN, safeExternalHref } from '../utils/storage';
import { createProjectMilestone, createProjectTask, addProjectMember } from '../lib/repository';

interface ProjectWorkspaceProps {
  currentUser: UserAccount;
  currentRole: UserRole | null;
  ecosystem: EcosystemData;
  onCompleteTask: (taskId: string, status: 'in_progress' | 'in_review' | 'completed') => Promise<void>;
  onSubmitWork: (data: { projectId: string; taskId?: string | null; githubUrl: string; demoUrl?: string; notes?: string }) => Promise<void>;
  onUpdateProjectStage: (projectId: string, stage: ProjectStage) => Promise<void>;
  navigate: (path: string) => void;
  notify: (msg: string, type?: 'success' | 'info' | 'error' | 'warning') => void;
  reload: () => Promise<void>;
}

const STATUS_CLS: Record<string, string> = {
  todo: 'bg-slate-500/15 text-slate-300',
  in_progress: 'bg-[#22D3EE]/15 text-[#22D3EE]',
  in_review: 'bg-amber-500/15 text-amber-300',
  completed: 'bg-emerald-500/15 text-emerald-300',
};

export const ProjectWorkspace: React.FC<ProjectWorkspaceProps> = ({
  currentUser,
  currentRole,
  ecosystem,
  onCompleteTask,
  onSubmitWork,
  navigate,
  notify,
  reload,
}) => {
  const isStaff = currentRole === 'admin' || currentRole === 'mentor';
  const myMemberships = ecosystem.projectMembers.filter((m) => m.userId === currentUser.id);
  const myProjects = ecosystem.clientProjects.filter(
    (p) =>
      myMemberships.some((m) => m.projectId === p.id) ||
      p.mentorId === currentUser.id ||
      (currentRole === 'admin')
  );
  const myTasks = ecosystem.projectTasks.filter((t) => t.assigneeId === currentUser.id);
  const mySubmissions = ecosystem.submissions.filter((s) => s.studentId === currentUser.id);
  const myExperience = ecosystem.experienceRecords.filter((e) => e.userId === currentUser.id);

  const [submitFor, setSubmitFor] = useState<{ projectId: string; taskId: string | null } | null>(null);
  const [githubUrl, setGithubUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);

  // Admin quick tools
  const [newMilestone, setNewMilestone] = useState<Record<string, string>>({});
  const [newTask, setNewTask] = useState<Record<string, string>>({});
  const [memberForm, setMemberForm] = useState<Record<string, string>>({});

  const pendingReviews = useMemo(
    () => (isStaff ? ecosystem.submissions.filter((s) => s.reviewStatus === 'submitted') : []),
    [ecosystem.submissions, isStaff]
  );

  const submitWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitFor) return;
    setBusy(true);
    try {
      await onSubmitWork({ projectId: submitFor.projectId, taskId: submitFor.taskId, githubUrl: githubUrl.trim(), demoUrl: demoUrl.trim() || undefined, notes: notes.trim() || undefined });
      setSubmitFor(null);
      setGithubUrl('');
      setDemoUrl('');
      setNotes('');
    } catch {
      /* toasted by App */
    } finally {
      setBusy(false);
    }
  };

  const adminCreate = async (projectId: string, kind: 'milestone' | 'task' | 'member') => {
    try {
      if (kind === 'milestone') {
        await createProjectMilestone({ projectId, title: newMilestone[projectId]?.trim() || '' });
      } else if (kind === 'task') {
        const title = newTask[projectId]?.trim();
        if (!title) throw new Error('Enter a task title.');
        await createProjectTask({ projectId, title });
      } else {
        const raw = memberForm[projectId]?.trim();
        if (!raw) throw new Error('Enter: userId, role');
        const [userId, teamRole] = raw.split(',').map((s) => s.trim());
        await addProjectMember({ projectId, userId, teamRole: teamRole || 'frontend', skills: [] });
      }
      notify('Saved.', 'success');
      setNewMilestone((s) => ({ ...s, [projectId]: '' }));
      setNewTask((s) => ({ ...s, [projectId]: '' }));
      setMemberForm((s) => ({ ...s, [projectId]: '' }));
      await reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not save.', 'error');
    }
  };

  return (
    <div className="bg-[#080713] text-[#F8FAFC]">
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#A78BFA]">Youth Forge · Workspace</p>
          <h1 className="font-display mt-2 text-3xl font-bold">Project workspace</h1>
          <p className="mt-1 text-sm text-slate-400">
            {currentRole === 'mentor'
              ? 'Projects you mentor, submissions awaiting review, and your review tools.'
              : currentRole === 'admin'
              ? 'Every client project, team and task. Privileged changes are enforced by database rules and audit-logged.'
              : 'Real client projects you have been invited to, with your responsibilities, tasks and mentor.'}
          </p>
        </div>

        {/* Experience record */}
        {myExperience.length > 0 && (
          <section className="forge-glass rounded-3xl p-6" aria-label="Experience records">
            <h2 className="flex items-center gap-2 text-sm font-bold"><Award className="h-5 w-5 text-amber-300" /> Experience records</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {myExperience.map((e) => (
                <li key={e.id} className="rounded-2xl bg-white/[0.04] p-4 text-sm">
                  <p className="font-semibold">{e.title}</p>
                  <p className="mt-0.5 text-[12px] text-slate-400">{e.organization} · {formatDateIN(e.issuedAt)}</p>
                  {e.description && <p className="mt-1.5 text-[12px] text-slate-400">{e.description}</p>}
                  {safeExternalHref(e.certificateUrl) && (
                    <a href={safeExternalHref(e.certificateUrl)} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1 text-[12px] font-bold text-[#22D3EE] hover:underline">
                      Certificate <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Mentor review queue */}
        {isStaff && pendingReviews.length > 0 && (
          <section className="forge-glass rounded-3xl p-6" aria-label="Submissions awaiting review">
            <h2 className="flex items-center gap-2 text-sm font-bold"><UserCheck className="h-5 w-5 text-[#22D3EE]" /> Submissions awaiting review ({pendingReviews.length})</h2>
            <ul className="mt-4 space-y-3">
              {pendingReviews.map((s) => {
                const project = ecosystem.clientProjects.find((p) => p.id === s.projectId);
                return (
                  <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/[0.04] p-4 text-sm">
                    <div>
                      <p className="font-semibold">{project?.businessName || 'Project'}</p>
                      <p className="text-[12px] text-slate-400">Submitted {formatDateIN(s.createdAt)}{s.notes ? ` · ${s.notes}` : ''}</p>
                    </div>
                    <span className="flex gap-2">
                      {safeExternalHref(s.githubUrl) && (
                        <a href={safeExternalHref(s.githubUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3.5 py-1.5 text-[11px] font-bold hover:bg-white/15">
                          <GitBranch className="h-3.5 w-3.5" /> GitHub
                        </a>
                      )}
                      {safeExternalHref(s.demoUrl) && (
                        <a href={safeExternalHref(s.demoUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3.5 py-1.5 text-[11px] font-bold hover:bg-white/15">
                          <ExternalLink className="h-3.5 w-3.5" /> Demo
                        </a>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[11px] text-slate-500">Approve or request changes from the Admin dashboard &gt; Projects & Teams queue (review actions are audit-logged).</p>
          </section>
        )}

        {myProjects.length === 0 ? (
          <div className="forge-glass rounded-3xl p-10 text-center" role="status">
            <FolderKanban className="mx-auto h-10 w-10 text-[#A78BFA]" />
            <h2 className="font-display mt-4 text-xl font-bold">No assigned projects yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              Youth Forge administrators invite students onto client projects from the admin console.
              Keep your CampusLaunch profile complete — skills and GitHub links are how teams are picked.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => navigate('/dashboard/profile')} className="inline-flex items-center gap-2 rounded-full bg-[#8B5CF6] px-6 py-3 text-sm font-bold text-white hover:bg-[#7c3aed]">
                Complete my profile <ArrowRight className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => navigate('/internships')} className="forge-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold hover:bg-white/10">
                Browse opportunities
              </button>
            </div>
          </div>
        ) : (
          myProjects.map((project) => {
            const membership = myMemberships.find((m) => m.projectId === project.id);
            const tasks = ecosystem.projectTasks.filter((t) => t.projectId === project.id);
            const milestones = ecosystem.milestones.filter((m) => m.projectId === project.id);
            const members = ecosystem.projectMembers.filter((m) => m.projectId === project.id);
            return (
              <article key={project.id} className="forge-glass rounded-3xl p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold">{project.businessName}</h2>
                    <p className="text-xs text-slate-400">{project.category}{membership ? ` · your role: ${membership.teamRole.replace('_', ' ')}` : ''}{project.mentorName ? ` · mentor: ${project.mentorName}` : ' · mentor: to be assigned'}</p>
                  </div>
                  <span className="rounded-full bg-[#8B5CF6]/20 px-3.5 py-1.5 text-[11px] font-bold capitalize text-[#A78BFA]">{project.stage.replace('_', ' ')}</span>
                </div>
                <p className="mt-3 max-w-3xl text-sm text-slate-300">{project.description}</p>

                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  <div>
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A78BFA]">Milestones</h3>
                    {milestones.length ? (
                      <ul className="mt-3 space-y-2 text-sm">
                        {milestones.map((m) => (
                          <li key={m.id} className="flex items-center justify-between gap-3">
                            <span className="font-medium text-slate-200">{m.title}</span>
                            <span className="text-[11px] text-slate-500">{m.status.replace('_', ' ')}{m.dueDate ? ` · ${formatDateIN(m.dueDate)}` : ''}</span>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="mt-2 text-[13px] text-slate-500">No milestones defined yet.</p>}

                    <h3 className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A78BFA]">Team</h3>
                    <ul className="mt-3 space-y-1.5 text-sm text-slate-300">
                      {members.map((m) => (
                        <li key={m.userId}>
                          <span className="font-medium text-slate-100">{m.memberName || 'Team member'}</span>{' '}
                          <span className="text-[11px] capitalize text-[#22D3EE]">{m.teamRole.replace('_', ' ')}</span>
                          {m.skills.length > 0 && <span className="text-[11px] text-slate-500"> · {m.skills.join(', ')}</span>}
                        </li>
                      ))}
                      {members.length === 0 && <li className="text-[13px] text-slate-500">Team not yet assigned.</li>}
                    </ul>
                    {safeExternalHref(project.repositoryUrl) && (
                      <a href={safeExternalHref(project.repositoryUrl)} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-bold text-[#22D3EE] hover:underline">
                        <GitBranch className="h-4 w-4" /> Project repository
                      </a>
                    )}
                  </div>

                  <div>
                    <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A78BFA]">Tasks</h3>
                    {tasks.length ? (
                      <ul className="mt-3 space-y-2.5">
                        {tasks.map((t) => {
                          const mine = t.assigneeId === currentUser.id;
                          const mySubs = mySubmissions.filter((s) => s.taskId === t.id);
                          return (
                            <li key={t.id} className="rounded-2xl bg-white/[0.04] p-3.5 text-sm">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="font-semibold">{t.title}</p>
                                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_CLS[t.status] || ''}`}>{t.status.replace('_', ' ')}</span>
                              </div>
                              {t.description && <p className="mt-1 text-[12px] text-slate-400">{t.description}</p>}
                              <p className="mt-1 text-[11px] text-slate-500">
                                {t.assigneeName ? `Assigned: ${t.assigneeName}` : 'Unassigned'}
                                {t.dueDate ? ` · due ${formatDateIN(t.dueDate)}` : ''}
                              </p>
                              {mySubs.length > 0 && (
                                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-300">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                  Submitted · {mySubs[0].reviewStatus.replace('_', ' ')}
                                  {mySubs[0].mentorFeedback ? ` — “${mySubs[0].mentorFeedback}”` : ''}
                                </p>
                              )}
                              {mine && t.status !== 'completed' && (
                                <div className="mt-2.5 flex flex-wrap gap-2">
                                  {t.status === 'todo' && (
                                    <button type="button" onClick={() => void onCompleteTask(t.id, 'in_progress')} className="rounded-full bg-[#22D3EE]/15 px-3.5 py-1.5 text-[11px] font-bold text-[#22D3EE] hover:bg-[#22D3EE]/25">
                                      Start task
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setSubmitFor({ projectId: project.id, taskId: t.id })}
                                    className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[#7c3aed]"
                                  >
                                    <Send className="h-3 w-3" /> Submit GitHub work
                                  </button>
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : <p className="mt-2 text-[13px] text-slate-500">No tasks yet.</p>}
                  </div>
                </div>

                {currentRole === 'admin' && (
                  <div className="mt-8 border-t border-white/8 pt-5">
                    <h3 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#A78BFA]"><Plus className="h-4 w-4" /> Admin quick tools</h3>
                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      <form onSubmit={(e) => { e.preventDefault(); void adminCreate(project.id, 'milestone'); }} className="flex gap-2">
                        <input value={newMilestone[project.id] || ''} onChange={(e) => setNewMilestone((s) => ({ ...s, [project.id]: e.target.value }))} placeholder="New milestone title" className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-[12px] text-white placeholder-slate-500 outline-none focus:border-[#22D3EE]" aria-label="New milestone title" />
                        <button type="submit" className="shrink-0 rounded-xl bg-[#8B5CF6] px-3 text-[11px] font-bold text-white">Add</button>
                      </form>
                      <form onSubmit={(e) => { e.preventDefault(); void adminCreate(project.id, 'task'); }} className="flex gap-2">
                        <input value={newTask[project.id] || ''} onChange={(e) => setNewTask((s) => ({ ...s, [project.id]: e.target.value }))} placeholder="New task title" className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-[12px] text-white placeholder-slate-500 outline-none focus:border-[#22D3EE]" aria-label="New task title" />
                        <button type="submit" className="shrink-0 rounded-xl bg-[#8B5CF6] px-3 text-[11px] font-bold text-white">Add</button>
                      </form>
                      <form onSubmit={(e) => { e.preventDefault(); void adminCreate(project.id, 'member'); }} className="flex gap-2">
                        <input value={memberForm[project.id] || ''} onChange={(e) => setMemberForm((s) => ({ ...s, [project.id]: e.target.value }))} placeholder="userId, frontend" className="w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 text-[12px] text-white placeholder-slate-500 outline-none focus:border-[#22D3EE]" aria-label="User ID and team role, comma separated" />
                        <button type="submit" className="shrink-0 rounded-xl bg-[#8B5CF6] px-3 text-[11px] font-bold text-white">Invite</button>
                      </form>
                    </div>
                    <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500"><Clock className="h-3 w-3" /> Member invites use the student&apos;s account UUID (from Admin → Students data). Stage changes live in Admin → Client Projects.</p>
                  </div>
                )}

                {isStaff && myTasks.length > 0 && <span className="hidden" />}
              </article>
            );
          })
        )}

        {/* Submission history */}
        {mySubmissions.length > 0 && (
          <section className="forge-glass rounded-3xl p-6" aria-label="Submission history">
            <h2 className="flex items-center gap-2 text-sm font-bold"><Send className="h-5 w-5 text-[#22D3EE]" /> Your submission history</h2>
            <ul className="mt-4 space-y-2.5">
              {mySubmissions.map((s) => (
                <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/[0.04] px-4 py-3 text-sm">
                  <span>
                    {safeExternalHref(s.githubUrl) && (
                      <a href={safeExternalHref(s.githubUrl)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-[#22D3EE] hover:underline">
                        <GitBranch className="h-4 w-4" /> Repository
                      </a>
                    )}
                    <span className="ml-2 text-[11px] text-slate-500">{formatDateIN(s.createdAt)}</span>
                    {s.mentorFeedback && <span className="block text-[12px] text-slate-400">Mentor: {s.mentorFeedback}</span>}
                  </span>
                  <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[10px] font-bold uppercase text-slate-300">{s.reviewStatus.replace('_', ' ')}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500"><Trash2 className="h-3 w-3" /> Submissions cannot be deleted by students — ask your mentor if you submitted the wrong link.</p>
          </section>
        )}

        {/* Submission modal */}
        {submitFor && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Submit work">
            <form onSubmit={submitWork} className="w-full max-w-md rounded-3xl bg-[#120D24] p-6 ring-1 ring-white/12">
              <h3 className="font-display text-lg font-bold">Submit your work</h3>
              <p className="mt-1 text-[12px] text-slate-400">Your mentor reviews every submission before it counts toward a milestone.</p>
              <label htmlFor="sub-gh" className="mt-4 block text-[12px] font-bold text-slate-300">GitHub repository URL *</label>
              <input id="sub-gh" required type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/you/repo" className="mt-1 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#22D3EE]" />
              <label htmlFor="sub-demo" className="mt-3 block text-[12px] font-bold text-slate-300">Live demo URL (optional)</label>
              <input id="sub-demo" type="url" value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)} placeholder="https://…" className="mt-1 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#22D3EE]" />
              <label htmlFor="sub-notes" className="mt-3 block text-[12px] font-bold text-slate-300">Notes for your mentor (optional)</label>
              <textarea id="sub-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What is done, what is still rough, anything to check…" className="mt-1 w-full resize-none rounded-xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-[#22D3EE]" />
              <div className="mt-5 flex justify-end gap-2">
                <button type="button" onClick={() => setSubmitFor(null)} className="rounded-full bg-white/[0.06] px-5 py-2.5 text-xs font-bold text-slate-200 hover:bg-white/12">Cancel</button>
                <button type="submit" disabled={busy} className="rounded-full bg-[#8B5CF6] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#7c3aed] disabled:opacity-60">{busy ? 'Submitting…' : 'Submit for review'}</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

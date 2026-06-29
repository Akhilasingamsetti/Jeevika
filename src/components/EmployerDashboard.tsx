import { useState } from 'react';
import { Job, Application, User } from '../types';
import { 
  LayoutDashboard, Users, CheckCircle, Clock, Trash2, MapPin, 
  Phone, MessageSquare, Briefcase, FileText, Check, AlertCircle, 
  Building, UserCheck, CalendarDays, ArrowUpRight, TrendingUp 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EmployerDashboardProps {
  currentUser: User;
  jobs: Job[];
  applications: Application[];
  onRefreshData: () => void;
}

export default function EmployerDashboard({
  currentUser,
  jobs,
  applications,
  onRefreshData
}: EmployerDashboardProps) {
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);
  const [isUpdatingAppId, setIsUpdatingAppId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Filter posted jobs belonging to this employer
  const myJobs = jobs.filter(j => j.employerId === currentUser.id);
  const myJobIds = myJobs.map(j => j.id);

  // Filter applications received for this employer's jobs
  const myApplications = applications.filter(app => myJobIds.includes(app.jobId));

  // Analytics Calculations
  const activePostCount = myJobs.length;
  const receivedAppCount = myApplications.length;
  const hiredCount = myApplications.filter(a => a.status === 'Hired').length;
  const pendingCount = myApplications.filter(a => a.status === 'Applied').length;

  const handleDeleteJob = async (jobId: string) => {
    if (!window.confirm('Are you sure you want to delete this job posting? All associated applications will also be archived.')) return;
    
    setIsDeletingId(jobId);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/jobs/${jobId}`, {
        method: 'DELETE'
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to delete job posting');
      }

      onRefreshData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete job. Please try again.');
    } finally {
      setIsDeletingId(null);
    }
  };

  const handleUpdateStatus = async (appId: string, newStatus: Application['status']) => {
    setIsUpdatingAppId(appId);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/applications/${appId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update candidate status');
      }

      onRefreshData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update candidate status. Please try again.');
    } finally {
      setIsUpdatingAppId(null);
    }
  };

  return (
    <div id="employer-dashboard-root" className="space-y-8 text-left">
      
      {/* Upper Welcoming Row */}
      <div className="bg-gradient-to-r from-neutral-900 to-neutral-800 text-white rounded-3xl p-6 md:p-8 shadow-md relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl pointer-events-none"></div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-[10px] font-black text-blue-300 uppercase tracking-widest border border-blue-500/30">
              <Building className="h-3 w-3" />
              {currentUser.company || 'Verified Corporate Partner'}
            </span>
          </div>
          <h2 id="recruiter-welcome" className="text-2xl font-black text-white tracking-tight sm:text-3xl">
            Welcome, {currentUser.name}
          </h2>
          <p id="recruiter-sub" className="text-xs text-neutral-400 max-w-lg leading-relaxed">
            Manage active construction site vacancies, evaluate physical trade candidates, and review digital skill passports instantly.
          </p>
        </div>

        <div className="bg-neutral-800/80 border border-neutral-700/50 p-4 rounded-2xl flex items-center gap-3 shrink-0">
          <div className="h-10 w-10 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Fulfillment Rate</p>
            <p className="text-base font-black text-white mt-0.5">84% Success</p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-800 flex items-start gap-2.5">
          <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Modern Analytics Bento Grid */}
      <div id="recruiter-stats-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Active Jobs Card */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm hover:border-neutral-300 transition-all">
          <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400">Active Job Posts</p>
          <div className="flex items-baseline justify-between mt-2">
            <h3 id="stat-active-jobs" className="text-3xl font-black text-neutral-900">{activePostCount}</h3>
            <span className="text-[10px] text-neutral-400 font-mono font-bold">Positions Live</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
            Real-time feed active
          </div>
        </div>

        {/* Total Applicants Card */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm hover:border-neutral-300 transition-all">
          <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400">Total Applicants</p>
          <div className="flex items-baseline justify-between mt-2">
            <h3 id="stat-total-apps" className="text-3xl font-black text-neutral-900">{receivedAppCount}</h3>
            <span className="text-[10px] text-neutral-400 font-mono font-bold">Resumes</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
            Skill passports shared
          </div>
        </div>

        {/* Hired Workers Card */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm hover:border-neutral-300 transition-all">
          <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400 font-medium">Hired Tradespersons</p>
          <div className="flex items-baseline justify-between mt-2">
            <h3 id="stat-hired" className="text-3xl font-black text-emerald-600">{hiredCount}</h3>
            <span className="text-[10px] text-emerald-600 font-mono font-bold">Enrolled</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
            Wage agreements ready
          </div>
        </div>

        {/* Pending Review Card */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm hover:border-neutral-300 transition-all">
          <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400">Pending Review</p>
          <div className="flex items-baseline justify-between mt-2">
            <h3 id="stat-pending" className="text-3xl font-black text-blue-600">{pendingCount}</h3>
            <span className="text-[10px] text-blue-600 font-mono font-bold">Unread</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            Needs evaluation
          </div>
        </div>

      </div>

      {/* Main Sections Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Job Listings Management (5 Columns) */}
        <div id="recruiter-jobs-panel" className="xl:col-span-5 bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5 border-b border-neutral-100 pb-3">
            <h3 className="text-base font-extrabold text-neutral-900 flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-neutral-500" />
              Active Job Postings
            </h3>
            <span className="text-xs font-bold text-neutral-400 font-mono">{myJobs.length} listed</span>
          </div>

          {myJobs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-250 bg-neutral-50 p-8 text-center">
              <Building className="mx-auto h-8 w-8 text-neutral-300 mb-3" />
              <p className="text-xs text-neutral-500 font-bold">No active job listings.</p>
              <p className="text-[11px] text-neutral-400 mt-1">Use the "Post a Job" tab to publish a live trade requirement.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
              {myJobs.map(job => (
                <div key={job.id} className="rounded-2xl border border-neutral-200 p-4.5 bg-neutral-50/50 hover:bg-neutral-50/90 transition-all flex items-start justify-between gap-4 group">
                  <div className="space-y-2">
                    <div>
                      <span className="inline-block rounded bg-white border border-neutral-200 px-2 py-0.5 text-[9px] font-black text-neutral-700 uppercase tracking-wide font-mono">
                        {job.category}
                      </span>
                      <h4 className="text-xs font-black text-neutral-900 tracking-tight mt-1.5 group-hover:text-blue-600 transition-colors">
                        {job.title}
                      </h4>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-[11px] text-neutral-500">
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span className="truncate">{job.location}</span>
                      </div>
                      <div className="text-xs text-neutral-900 font-black">
                        ₹{job.wageRate} <span className="text-[10px] text-neutral-400 font-medium">/ {job.wagePeriod}</span>
                        <span className="ml-2 inline-block rounded-full bg-neutral-200/60 px-2 py-0.2 text-[9px] font-bold text-neutral-600 uppercase font-mono tracking-wide">
                          {job.type}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteJob(job.id)}
                    disabled={isDeletingId === job.id}
                    className="p-2 rounded-xl border border-neutral-200 text-neutral-400 hover:border-red-200 hover:text-red-600 hover:bg-red-50 transition-all shrink-0 disabled:opacity-50"
                    title="Delete Job Post"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Candidate Pipeline (7 Columns) */}
        <div id="recruiter-applicants-panel" className="xl:col-span-7 bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5 border-b border-neutral-100 pb-3">
            <h3 className="text-base font-extrabold text-neutral-900 flex items-center gap-2">
              <Users className="h-5 w-5 text-neutral-500" />
              Candidate Recruitment Pipeline
            </h3>
            <span className="text-xs font-bold text-neutral-400 font-mono">{myApplications.length} applied</span>
          </div>

          {myApplications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-250 bg-neutral-50 p-12 text-center">
              <UserCheck className="mx-auto h-10 w-10 text-neutral-300 mb-3" />
              <h4 className="text-sm font-bold text-neutral-900">Pipeline empty</h4>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto mt-1 leading-relaxed">
                When workers apply to your jobs via the Trade Seeker Feed, their verified skill passports and direct phone credentials will be presented in this column.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {myApplications.map(app => (
                <div
                  key={app.id}
                  className={`rounded-2xl border p-5 transition-all relative ${
                    app.status === 'Hired' ? 'border-emerald-250 bg-emerald-50/10' :
                    app.status === 'Shortlisted' ? 'border-blue-250 bg-blue-50/10' :
                    app.status === 'Rejected' ? 'border-red-150 bg-neutral-50/40 opacity-70' :
                    'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  {/* Status Indicator Badging */}
                  <span className={`absolute top-4 right-5 rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wider font-mono ${
                    app.status === 'Hired' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200/50' :
                    app.status === 'Shortlisted' ? 'bg-blue-100 text-blue-800 border border-blue-200/50' :
                    app.status === 'Rejected' ? 'bg-red-100 text-red-800 border border-red-150' :
                    'bg-neutral-100 text-neutral-600 border border-neutral-200'
                  }`}>
                    {app.status}
                  </span>

                  {/* Candidate Primary Pass Header */}
                  <div className="flex items-start gap-4 border-b border-neutral-100 pb-4 mb-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-900 text-amber-400 font-black text-sm shadow-xs border border-neutral-800">
                      {app.workerName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-neutral-900 tracking-tight flex items-center gap-2 flex-wrap">
                        {app.workerName}
                        <span className="text-[10px] rounded-full bg-neutral-100 border border-neutral-200 px-2 py-0.2 text-neutral-600 font-bold font-mono">
                          {app.jobTitle}
                        </span>
                      </h4>
                      <div className="flex flex-wrap items-center gap-3.5 text-[11px] text-neutral-500 mt-1.5 font-semibold">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-neutral-400 shrink-0" />
                          <span>{app.workerLocation}</span>
                        </div>
                        <a 
                          href={`tel:${app.workerPhone}`}
                          className="flex items-center gap-1 text-blue-600 hover:underline"
                        >
                          <Phone className="h-3.5 w-3.5 shrink-0" />
                          <span>{app.workerPhone}</span>
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Skills tags and experience passport info */}
                  <div className="space-y-3.5 mb-4 text-xs text-neutral-700 leading-relaxed font-semibold">
                    <div>
                      <span className="text-neutral-400 font-bold block text-[10px] uppercase tracking-wider mb-0.5">Verified Trade Experience</span>
                      <p className="text-neutral-800 font-black">{app.workerExperience}</p>
                    </div>

                    {app.workerSkills && app.workerSkills.length > 0 && (
                      <div>
                        <span className="text-neutral-400 font-bold block text-[10px] uppercase tracking-wider mb-1">Listed Crafts</span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {app.workerSkills.map(sk => (
                            <span key={sk} className="rounded bg-neutral-100 px-2.5 py-0.5 text-[10px] font-bold text-neutral-700 font-mono">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {app.coverNote && (
                      <div className="rounded-xl bg-neutral-50 border border-neutral-150 p-3.5 mt-3 flex items-start gap-3">
                        <MessageSquare className="h-4.5 w-4.5 text-neutral-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-[9px] font-black text-neutral-400 uppercase tracking-wider">Candidate message</p>
                          <p className="text-xs text-neutral-600 mt-1 italic leading-relaxed">"{app.coverNote}"</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Pipeline Actions & Timestamp */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4 mt-4">
                    <span className="text-[10px] text-neutral-400 font-mono font-bold flex items-center gap-1">
                      <CalendarDays className="h-3.5 w-3.5 text-neutral-400" />
                      Applied: {new Date(app.appliedAt).toLocaleDateString()}
                    </span>

                    <div className="flex items-center gap-1.5">
                      {app.status !== 'Hired' && (
                        <button
                          id={`btn-hire-${app.id}`}
                          onClick={() => handleUpdateStatus(app.id, 'Hired')}
                          disabled={isUpdatingAppId === app.id}
                          className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white hover:bg-emerald-700 transition-colors shadow-xs"
                        >
                          Hire Candidate
                        </button>
                      )}
                      {app.status !== 'Shortlisted' && app.status !== 'Hired' && (
                        <button
                          id={`btn-shortlist-${app.id}`}
                          onClick={() => handleUpdateStatus(app.id, 'Shortlisted')}
                          disabled={isUpdatingAppId === app.id}
                          className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-black text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                          Shortlist
                        </button>
                      )}
                      {app.status !== 'Rejected' && (
                        <button
                          id={`btn-reject-${app.id}`}
                          onClick={() => handleUpdateStatus(app.id, 'Rejected')}
                          disabled={isUpdatingAppId === app.id}
                          className="rounded-xl border border-neutral-200 px-3.5 py-2 text-xs font-bold text-neutral-500 hover:bg-red-50 hover:text-red-600 hover:border-red-200 transition-colors"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

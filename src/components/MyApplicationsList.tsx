import { Application, Job } from '../types';
import { 
  Calendar, Phone, CheckCircle2, Clock, XCircle, AlertCircle, 
  MapPin, MessageSquare, Layers, Award, ShieldAlert, Sparkles, TrendingUp 
} from 'lucide-react';
import { motion } from 'motion/react';

interface MyApplicationsListProps {
  applications: Application[];
  jobs: Job[];
}

export default function MyApplicationsList({ applications, jobs }: MyApplicationsListProps) {
  // Stats Calculations
  const totalApps = applications.length;
  const hiredApps = applications.filter(a => a.status === 'Hired').length;
  const shortlistedApps = applications.filter(a => a.status === 'Shortlisted').length;
  const pendingApps = applications.filter(a => a.status === 'Applied').length;

  return (
    <div id="my-apps-list-root" className="space-y-8 text-left max-w-5xl mx-auto">
      
      {/* Upper Welcoming Dashboard Banner */}
      <div className="bg-gradient-to-r from-neutral-900 to-neutral-800 text-white rounded-3xl p-6 md:p-8 shadow-md relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl pointer-events-none"></div>
        
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-black text-amber-300 uppercase tracking-widest border border-amber-500/30">
              <Award className="h-3 w-3" />
              Trade Seeker Center
            </span>
          </div>
          <h2 id="worker-welcome" className="text-2xl font-black text-white tracking-tight sm:text-3xl">
            My Applications Dashboard
          </h2>
          <p id="worker-sub" className="text-xs text-neutral-400 max-w-lg leading-relaxed">
            Keep track of live contract offers, call verified supervisors directly, and manage active day-wage appointments near your location.
          </p>
        </div>

        <div className="bg-neutral-800/80 border border-neutral-700/50 p-4 rounded-2xl flex items-center gap-3 shrink-0">
          <div className="h-10 w-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Application Status</p>
            <p className="text-base font-black text-white mt-0.5">Live Connection</p>
          </div>
        </div>
      </div>

      {/* Modern Worker Stats Bento Grid */}
      <div id="worker-stats-grid" className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Applications Card */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm hover:border-neutral-300 transition-all">
          <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400">Total Applied</p>
          <div className="flex items-baseline justify-between mt-2">
            <h3 id="stat-worker-total" className="text-3xl font-black text-neutral-900">{totalApps}</h3>
            <span className="text-[10px] text-neutral-400 font-mono font-bold">In Progress</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-neutral-400"></span>
            Active applications
          </div>
        </div>

        {/* Hired / Offers Card */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm hover:border-neutral-300 transition-all">
          <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400">Hired Offers</p>
          <div className="flex items-baseline justify-between mt-2">
            <h3 id="stat-worker-hired" className="text-3xl font-black text-emerald-600">{hiredApps}</h3>
            <span className="text-[10px] text-emerald-600 font-mono font-bold">Successful</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Direct calling unlocked
          </div>
        </div>

        {/* Shortlisted Card */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm hover:border-neutral-300 transition-all">
          <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400">Shortlisted</p>
          <div className="flex items-baseline justify-between mt-2">
            <h3 id="stat-worker-shortlisted" className="text-3xl font-black text-blue-600">{shortlistedApps}</h3>
            <span className="text-[10px] text-blue-600 font-mono font-bold">Interview Ready</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500"></span>
            Employers reviewed pass
          </div>
        </div>

        {/* Pending Card */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm hover:border-neutral-300 transition-all">
          <p className="text-[10px] font-black uppercase tracking-wider text-neutral-400">Under Review</p>
          <div className="flex items-baseline justify-between mt-2">
            <h3 id="stat-worker-pending" className="text-3xl font-black text-amber-600">{pendingApps}</h3>
            <span className="text-[10px] text-amber-600 font-mono font-bold">Pending</span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-[11px] text-neutral-500 font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
            Awaiting builder review
          </div>
        </div>

      </div>

      {/* Main Track Applications Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Interactive Applications List (7 columns) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-4">
            <h3 className="text-base font-extrabold text-neutral-900 flex items-center gap-2">
              <Layers className="h-5 w-5 text-neutral-500" />
              Active Job Applications & Responses
            </h3>
            <span className="text-xs font-bold text-neutral-400 font-mono">{applications.length} submitted</span>
          </div>

          {applications.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-neutral-250 bg-neutral-50 p-12 text-center">
              <Calendar className="mx-auto h-10 w-10 text-neutral-300 mb-3" />
              <h4 className="text-sm font-bold text-neutral-900">No applications sent</h4>
              <p className="text-xs text-neutral-500 max-w-md mx-auto mt-1 leading-relaxed">
                You haven't applied for any jobs yet. Visit the "Find Jobs" feed to search for active construction, cooking, security, or painting vacancies near you.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map(app => {
                const correspondingJob = jobs.find(j => j.id === app.jobId);

                return (
                  <div
                    key={app.id}
                    className={`rounded-2xl border p-5 bg-white transition-all ${
                      app.status === 'Hired' ? 'border-emerald-350 bg-emerald-50/10 shadow-xs' :
                      app.status === 'Shortlisted' ? 'border-blue-250 bg-blue-50/10 shadow-xs' :
                      app.status === 'Rejected' ? 'border-neutral-200 opacity-70' :
                      'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      {/* Job Details */}
                      <div className="space-y-1.5">
                        <span className="inline-block rounded bg-neutral-100 px-2 py-0.5 text-[9px] font-black text-neutral-700 uppercase tracking-wide font-mono">
                          {correspondingJob?.category || 'General'}
                        </span>
                        <h3 className="text-sm font-black text-neutral-900 tracking-tight">{app.jobTitle}</h3>
                        <p className="text-xs font-bold text-neutral-500 flex items-center gap-1.5">
                          {app.company}
                          <span className="inline-block rounded-full bg-neutral-100 px-2 py-0.1 text-[9px] text-neutral-600 font-mono">
                            Verified Contractor
                          </span>
                        </p>

                        <div className="flex flex-wrap items-center gap-3.5 text-[11px] text-neutral-500 mt-2 font-semibold">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                            <span>{correspondingJob?.location || app.workerLocation}</span>
                          </div>
                          <div className="text-neutral-950 font-black">
                            ₹{correspondingJob?.wageRate || 'Negotiable'} <span className="text-[10px] text-neutral-400 font-medium">/ {correspondingJob?.wagePeriod || 'day'}</span>
                          </div>
                        </div>
                      </div>

                      {/* Status Badge */}
                      <div className="sm:text-right shrink-0 flex flex-col items-start sm:items-end justify-between gap-2.5">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[9px] font-black uppercase tracking-wider font-mono ${
                          app.status === 'Hired' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200/50' :
                          app.status === 'Shortlisted' ? 'bg-blue-100 text-blue-800 border border-blue-200/50' :
                          app.status === 'Rejected' ? 'bg-red-100 text-red-800 border border-red-150' :
                          'bg-neutral-100 text-neutral-600 border border-neutral-200'
                        }`}>
                          {app.status === 'Hired' && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                          {app.status === 'Shortlisted' && <Clock className="h-3.5 w-3.5 text-blue-600" />}
                          {app.status === 'Rejected' && <XCircle className="h-3.5 w-3.5 text-red-600" />}
                          {app.status === 'Applied' && <Clock className="h-3.5 w-3.5 text-neutral-500" />}
                          {app.status}
                        </span>
                        
                        <span className="text-[10px] text-neutral-400 font-mono font-bold">
                          Applied: {new Date(app.appliedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    {/* Cover Note review */}
                    {app.coverNote && (
                      <div className="mt-4 border-t border-neutral-100 pt-3 flex gap-2.5 items-start text-xs text-neutral-600 font-medium">
                        <MessageSquare className="h-4 w-4 text-neutral-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-extrabold text-neutral-400 uppercase text-[9px] block">My application note</span>
                          <p className="mt-1 italic leading-relaxed text-neutral-600">"{app.coverNote}"</p>
                        </div>
                      </div>
                    )}

                    {/* Next Steps Direct Actions based on status */}
                    {app.status === 'Hired' && (
                      <div className="mt-4 rounded-xl bg-emerald-50 border border-emerald-150 p-4 text-xs text-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-semibold">
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-black text-emerald-900">Congratulations! You are Hired.</p>
                            <p className="text-[11px] text-emerald-700 mt-0.5 leading-relaxed">Please contact the site supervisor directly on their phone to arrange your joining time, site induction, and daily wage structure.</p>
                          </div>
                        </div>
                        
                        <a
                          href={`tel:${app.workerPhone}`}
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-center text-xs font-black text-white hover:bg-emerald-700 transition-colors inline-flex items-center justify-center gap-1.5 shadow-xs whitespace-nowrap"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          Call Supervisor
                        </a>
                      </div>
                    )}

                    {app.status === 'Shortlisted' && (
                      <div className="mt-4 rounded-xl bg-blue-50 border border-blue-150 p-4 text-xs text-blue-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-semibold">
                        <div className="flex items-start gap-2.5">
                          <Clock className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                          <div>
                            <p className="font-black text-blue-900">You are Shortlisted!</p>
                            <p className="text-[11px] text-blue-700 mt-0.5 leading-relaxed">The employer liked your verified trade experience. They might call you shortly on your mobile or request a quick site test interview.</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Helpful safety & connection tips (4 columns) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm">
            <h3 className="text-sm font-extrabold text-neutral-900 mb-4 flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-amber-500" />
              Recruiter Connection Tips
            </h3>
            
            <div className="space-y-4 text-xs leading-relaxed text-neutral-600 font-medium">
              <div className="space-y-1">
                <span className="font-black text-neutral-900 block text-[11px]">1. Keep Your Phone Active</span>
                <p>Contractors review profiles online and call workers immediately. Ensure your mobile has sound turned on.</p>
              </div>

              <div className="space-y-1 border-t border-neutral-100 pt-3">
                <span className="font-black text-neutral-900 block text-[11px]">2. Bring Core Tools</span>
                <p>If you have specific tools (like a trowel, tape, or screwdriver set), mention them. Builders prefer self-equipped workers.</p>
              </div>

              <div className="space-y-1 border-t border-neutral-100 pt-3">
                <span className="font-black text-neutral-900 block text-[11px]">3. Claim Daily Welfare</span>
                <p>Verify your profile with an e-Shram card to claim free accidental safety insurance during construction projects.</p>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-amber-200 bg-amber-50/40 p-5 text-xs text-amber-900">
            <h4 className="font-extrabold flex items-center gap-1.5 mb-1.5 text-amber-800">
              <ShieldAlert className="h-4.5 w-4.5 text-amber-600 shrink-0" />
              Fair Wages Guarantee
            </h4>
            <p className="leading-relaxed text-[11px] text-amber-700 font-medium">
              EarnIndia guarantees direct matching without intermediary agents. Never pay commissions or fees to any recruiter on this platform.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}

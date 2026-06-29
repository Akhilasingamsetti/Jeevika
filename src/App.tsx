import { useState, useEffect } from 'react';
import { User, Job, Application } from './types';
import Navbar from './components/Navbar';
import JobFeed from './components/JobFeed';
import WorkerProfile from './components/WorkerProfile';
import EmployerDashboard from './components/EmployerDashboard';
import PostJobForm from './components/PostJobForm';
import MyApplicationsList from './components/MyApplicationsList';
import LoginScreen from './components/LoginScreen';

// Livelihood Portals Imports
import JeevikaWallet from './components/JeevikaWallet';
import FarmerPortal from './components/FarmerPortal';
import WomenPortal from './components/WomenPortal';
import BusinessPortal from './components/BusinessPortal';
import SkillLearning from './components/SkillLearning';
import IncomeTracker from './components/IncomeTracker';
import GovernmentSchemes from './components/GovernmentSchemes';
import AIAssistant from './components/AIAssistant';
import AIJobMatching from './components/AIJobMatching';
import AICareerRoadmap from './components/AICareerRoadmap';
import CommunityForum from './components/CommunityForum';
import EmergencyAssistance from './components/EmergencyAssistance';

import { 
  Info, HelpCircle, Briefcase, RefreshCw, Layers, Grid, 
  PiggyBank, Sprout, Heart, Building2, Award, Receipt, Landmark, Bot, Sparkles,
  ShieldCheck, ArrowRight, Compass, MessageSquare, ShieldAlert
} from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [activeTab, setActiveTab] = useState<string>('portals');
  const [activePortal, setActivePortal] = useState<string | null>(null);
  
  // Loading states
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSwitching, setIsSwitching] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    initializeData();
  }, []);

  const initializeData = async () => {
    setIsInitializing(true);
    setErrorMsg(null);
    try {
      // 1. Get current logged in mock user
      const userRes = await fetch('/api/auth/me');
      if (!userRes.ok) throw new Error('Failed to fetch profile session');
      const userData: User | null = await userRes.json();
      setCurrentUser(userData);
      if (userData) {
        setActiveTab(userData.role === 'worker' ? 'portals' : 'dashboard');
      }

      // 2. Get all available mock users for recruiter/worker switching
      const allUsersRes = await fetch('/api/auth/users');
      if (allUsersRes.ok) {
        const usersData = await allUsersRes.json();
        setAllUsers(usersData);
      }

      // 3. Fetch general jobs list
      const jobsRes = await fetch('/api/jobs');
      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        setJobs(jobsData);
      }

      // 4. Fetch general applications list
      const appsRes = await fetch('/api/applications');
      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setApplications(appsData);
      }

    } catch (err: any) {
      setErrorMsg(err.message || 'Error connecting to the Express full-stack backend. Please check your dev server.');
    } finally {
      setIsInitializing(false);
    }
  };

  const refreshData = async () => {
    try {
      const jobsRes = await fetch('/api/jobs');
      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        setJobs(jobsData);
      }

      const appsRes = await fetch('/api/applications');
      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setApplications(appsData);
      }

      // Also refresh active user profile info in case it was edited
      const userRes = await fetch('/api/auth/me');
      if (userRes.ok) {
        const userData = await userRes.json();
        setCurrentUser(userData);
      }
    } catch (e) {
      console.error('Failed to refresh list states', e);
    }
  };

  const handleUserSwitch = async (userId: string) => {
    setIsSwitching(true);
    try {
      const res = await fetch('/api/auth/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      if (!res.ok) throw new Error('Failed to switch profile');
      const data = await res.json();
      
      setCurrentUser(data.user);
      // Change active tab to the default tab of that role
      setActiveTab(data.user.role === 'worker' ? 'portals' : 'dashboard');
      
      // Refresh list feeds
      await refreshData();
    } catch (err: any) {
      alert(err.message || 'Error switching profile.');
    } finally {
      setIsSwitching(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setCurrentUser(null);
    } catch (e) {
      console.error('Failed to log out cleanly', e);
      setCurrentUser(null);
    }
  };

  const handleProfileUpdate = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    refreshData();
  };

  const handlePostJobSuccess = (newJob: Job) => {
    setJobs([newJob, ...jobs]);
    setActiveTab('dashboard');
    refreshData();
  };

  if (isInitializing) {
    return (
      <div id="loading-screen" className="flex h-screen w-screen flex-col items-center justify-center bg-neutral-50 p-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-950 text-white font-sans font-black shadow-md shadow-blue-500/10 mb-4 animate-bounce">
          J
        </div>
        <h3 className="text-base font-bold text-neutral-900">Jeevika</h3>
        <p className="text-xs text-neutral-500 mt-1 flex items-center gap-1.5">
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-blue-500" />
          Setting up full-stack environment...
        </p>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div id="error-screen" className="flex h-screen w-screen flex-col items-center justify-center bg-neutral-50 p-6 text-center">
        <div className="max-w-md rounded-2xl border border-red-200 bg-red-50 p-6 shadow-sm">
          <h3 className="text-base font-bold text-red-800">Connection Failure</h3>
          <p className="text-xs text-red-600 mt-2">{errorMsg}</p>
          <button
            onClick={initializeData}
            className="mt-4 rounded-xl bg-neutral-900 px-4 py-2 text-xs font-bold text-white hover:bg-neutral-800"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <LoginScreen
        allUsers={allUsers}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setActiveTab(user.role === 'worker' ? 'portals' : 'dashboard');
          refreshData();
        }}
      />
    );
  }

  const PORTALS = [
    { id: 'wallet', name: 'Digital Wallet', icon: <PiggyBank className="h-5 w-5 text-blue-600" />, desc: 'Biometric UPI, micro-transfers & QR codes', bg: 'bg-blue-50/50 hover:border-blue-300' },
    { id: 'jobs', name: 'AI Job Matcher', icon: <Briefcase className="h-5 w-5 text-emerald-600" />, desc: 'Resume parsing, missing skills & wage forecasts', bg: 'bg-emerald-50/50 hover:border-emerald-300' },
    { id: 'learning', name: 'Skill Academy', icon: <Award className="h-5 w-5 text-violet-600" />, desc: 'NSDC verified micro-courses & certificates', bg: 'bg-violet-50/50 hover:border-violet-300' },
    { id: 'roadmap', name: 'AI Career Roadmap', icon: <Compass className="h-5 w-5 text-sky-600" />, desc: 'Personalized skill development & career path ladder', bg: 'bg-sky-50/50 hover:border-sky-300' },
    { id: 'forum', name: 'Community Forum', icon: <MessageSquare className="h-5 w-5 text-pink-600" />, desc: 'Ask trade questions & share local opportunities', bg: 'bg-pink-50/50 hover:border-pink-300' },
    { id: 'emergency', name: 'Emergency SOS', icon: <ShieldAlert className="h-5 w-5 text-red-600 animate-pulse" />, desc: 'One-tap distress help, helplines & legal contract aid', bg: 'bg-red-50/60 hover:border-red-300' },
    { id: 'tracker', name: 'Income Tracker', icon: <Receipt className="h-5 w-5 text-amber-600" />, desc: 'Log earnings, expenses & cashflow charts', bg: 'bg-amber-50/50 hover:border-amber-300' },
    { id: 'schemes', name: 'Welfare Finder', icon: <Landmark className="h-5 w-5 text-indigo-600" />, desc: 'Pension eligibility scanner & DBT tracking', bg: 'bg-indigo-50/50 hover:border-indigo-300' },
    { id: 'farmer', name: 'Farmer Portal', icon: <Sprout className="h-5 w-5 text-teal-600" />, desc: 'APMC prices, weather advisory & buyer directories', bg: 'bg-teal-50/50 hover:border-teal-300' },
    ...(currentUser.gender === 'female' ? [{ id: 'women', name: 'Women Guild', icon: <Heart className="h-5 w-5 text-rose-600" />, desc: 'Lakhpati Didi calculator, SHG guilds & bazaar', bg: 'bg-rose-50/50 hover:border-rose-300' }] : []),
    { id: 'business', name: 'Business Ledger', icon: <Building2 className="h-5 w-5 text-cyan-600" />, desc: 'Generate invoices, accept QR bills & manage stock', bg: 'bg-cyan-50/50 hover:border-cyan-300' },
    { id: 'ai', name: 'Jeevika Voice AI', icon: <Bot className="h-5 w-5 text-slate-800" />, desc: 'Hindi/Bengali voice chat advisor & helper', bg: 'bg-slate-100 hover:border-slate-400' }
  ];

  return (
    <div id="app-root" className="min-h-screen flex flex-col bg-slate-50/40">
      {/* Navigation */}
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <main id="main-content-wrapper" className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'portals' && currentUser.role === 'worker' && (
          <div className="space-y-8">
            {/* Header / Active Portal Sub-selector bar */}
            {activePortal ? (
              <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
                {/* Horizontal mini swapper */}
                <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 pr-1 scrollbar-none">
                  <button 
                    onClick={() => setActivePortal(null)}
                    className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 transition-colors shrink-0"
                  >
                    <Grid className="h-4 w-4" /> Hub Overview
                  </button>
                  <div className="h-6 w-px bg-slate-200 mx-1 shrink-0"></div>
                  {PORTALS.map(port => (
                    <button
                      key={port.id}
                      onClick={() => setActivePortal(port.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
                        activePortal === port.id 
                          ? 'bg-slate-900 text-white' 
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {port.icon}
                      <span>{port.name}</span>
                    </button>
                  ))}
                </div>

                <button 
                  onClick={() => setActivePortal(null)}
                  className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  ← Back to Bento Hub
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Hub Header Welcome */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-gradient-to-br from-slate-900 to-slate-950 p-6 rounded-3xl border border-slate-800 text-white gap-4 relative overflow-hidden text-left shadow-lg">
                  <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
                  <div className="space-y-1 z-10">
                    <h2 className="text-2xl font-black tracking-tight">Namaste, {currentUser.name}!</h2>
                    <p className="text-xs text-slate-400">
                      Welcome to your Jeevika Digital Suite. Explore your micro-pensions, digital wages, or upskill to boost earnings.
                    </p>
                  </div>
                  <div className="z-10 bg-white/5 border border-white/10 px-4 py-2.5 rounded-2xl flex items-center gap-2 shrink-0">
                    <ShieldCheck className="h-5 w-5 text-emerald-400" />
                    <div className="text-left">
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Aadhaar verified</p>
                      <p className="text-xs font-bold text-emerald-400">e-Shram Passport Live</p>
                    </div>
                  </div>
                </div>

                {/* Bento Grid layout */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
                  {PORTALS.map((port) => (
                    <div 
                      key={port.id}
                      onClick={() => setActivePortal(port.id)}
                      className={`p-6 rounded-3xl bg-white border border-slate-200/80 shadow-sm cursor-pointer transition-all duration-300 group ${port.bg}`}
                    >
                      <div className="flex justify-between items-start">
                        <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                          {port.icon}
                        </div>
                        <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                      </div>

                      <div className="mt-4 space-y-1">
                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{port.name}</h4>
                        <p className="text-xs text-slate-500 leading-relaxed">{port.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Renders Selected Portal Inline */}
            <div className="transition-all duration-300">
              {activePortal === 'wallet' && <JeevikaWallet currentUser={currentUser} onRefreshData={refreshData} />}
              {activePortal === 'farmer' && <FarmerPortal currentUser={currentUser} onRefreshData={refreshData} />}
              {activePortal === 'women' && currentUser.gender === 'female' && <WomenPortal currentUser={currentUser} onRefreshData={refreshData} />}
              {activePortal === 'business' && <BusinessPortal currentUser={currentUser} onRefreshData={refreshData} />}
              {activePortal === 'learning' && <SkillLearning currentUser={currentUser} onRefreshData={refreshData} />}
              {activePortal === 'tracker' && <IncomeTracker currentUser={currentUser} onRefreshData={refreshData} />}
              {activePortal === 'schemes' && <GovernmentSchemes currentUser={currentUser} onRefreshData={refreshData} />}
              {activePortal === 'ai' && <AIAssistant currentUser={currentUser} />}
              {activePortal === 'roadmap' && <AICareerRoadmap currentUser={currentUser} onRefreshData={refreshData} />}
              {activePortal === 'forum' && <CommunityForum currentUser={currentUser} />}
              {activePortal === 'emergency' && <EmergencyAssistance currentUser={currentUser} />}
              {activePortal === 'jobs' && (
                <AIJobMatching 
                  currentUser={currentUser} 
                  onRefreshData={refreshData} 
                  onApplySuccess={refreshData}
                />
              )}
            </div>
          </div>
        )}

        {activeTab === 'feed' && currentUser.role === 'worker' && (
          <JobFeed
            currentUser={currentUser}
            applications={applications}
            onApplySuccess={refreshData}
          />
        )}

        {activeTab === 'applications' && currentUser.role === 'worker' && (
          <MyApplicationsList
            applications={applications}
            jobs={jobs}
          />
        )}

        {activeTab === 'profile' && currentUser.role === 'worker' && (
          <WorkerProfile
            currentUser={currentUser}
            onProfileUpdate={handleProfileUpdate}
          />
        )}

        {activeTab === 'dashboard' && currentUser.role === 'employer' && (
          <EmployerDashboard
            currentUser={currentUser}
            jobs={jobs}
            applications={applications}
            onRefreshData={refreshData}
          />
        )}

        {activeTab === 'post-job' && currentUser.role === 'employer' && (
          <PostJobForm
            onPostSuccess={handlePostJobSuccess}
            onCancel={() => setActiveTab('dashboard')}
          />
        )}

        {activeTab === 'women-guild' && currentUser.role === 'employer' && currentUser.gender === 'female' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 mb-6 pb-3 border-b border-slate-100">
              <Heart className="h-5 w-5 text-pink-500" />
              Employer Women Guild Portal
            </h3>
            <WomenPortal
              currentUser={currentUser}
              onRefreshData={refreshData}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} <strong>Jeevika Livelihoods</strong>. Empanelled with National Livelihoods Mission & Skill India.
          </div>
          <div className="flex items-center gap-4">
            <span>Offline SMS Backup Active</span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Secure Blockchain Ledger
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { User, UserRole } from '../types';
import { Briefcase, User as UserIcon, PlusCircle, LayoutDashboard, RefreshCw, Layers, LogOut, Heart } from 'lucide-react';

interface NavbarProps {
  currentUser: User;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export default function Navbar({
  currentUser,
  activeTab,
  setActiveTab,
  onLogout
}: NavbarProps) {
  return (
    <header id="navbar-header" className="sticky top-0 z-40 w-full border-b border-gray-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div id="brand-logo-container" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white font-sans font-black shadow-md shadow-blue-500/10">
            J
          </div>
          <div>
            <span className="text-base font-black tracking-tight text-slate-900 leading-none">Jeevika</span>
            <span className="ml-1.5 rounded-md bg-blue-50 px-1.5 py-0.5 text-[9px] font-bold text-blue-600 uppercase tracking-wider">
              Livelihoods
            </span>
          </div>
        </div>

        {/* Navigation Tabs (Dynamic based on Role) */}
        <nav id="navbar-nav" className="hidden md:flex items-center gap-1">
          {currentUser.role === 'worker' ? (
            <>
              <button
                id="btn-tab-feed"
                onClick={() => setActiveTab('feed')}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'feed'
                    ? 'bg-neutral-100 text-neutral-900'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                }`}
              >
                <Briefcase className="h-4 w-4" />
                Find Jobs
              </button>
              <button
                id="btn-tab-portals"
                onClick={() => setActiveTab('portals')}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'portals'
                    ? 'bg-neutral-100 text-neutral-900 font-bold'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                }`}
              >
                <Layers className="h-4 w-4" />
                AI Livelihood Portals
              </button>
              <button
                id="btn-tab-applications"
                onClick={() => setActiveTab('applications')}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'applications'
                    ? 'bg-neutral-100 text-neutral-900'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                My Applications
              </button>
              <button
                id="btn-tab-profile"
                onClick={() => setActiveTab('profile')}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'profile'
                    ? 'bg-neutral-100 text-neutral-900'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                }`}
              >
                <UserIcon className="h-4 w-4" />
                AI Profile & Resume
              </button>
            </>
          ) : (
            <>
              <button
                id="btn-tab-dashboard"
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-neutral-100 text-neutral-900'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
                Employer Dashboard
              </button>
              {currentUser.gender === 'female' && (
                <button
                  id="btn-tab-women-guild"
                  onClick={() => setActiveTab('women-guild')}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    activeTab === 'women-guild'
                      ? 'bg-neutral-100 text-neutral-900 font-bold'
                      : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  }`}
                >
                  <Heart className="h-4 w-4 text-pink-500 animate-pulse" />
                  Women Guild
                </button>
              )}
              <button
                id="btn-tab-post"
                onClick={() => setActiveTab('post-job')}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  activeTab === 'post-job'
                    ? 'bg-neutral-100 text-neutral-900'
                    : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                }`}
              >
                <PlusCircle className="h-4 w-4" />
                Post a Job
              </button>
            </>
          )}
        </nav>

        {/* Active User Info & Log Out */}
        <div id="navbar-actions" className="flex items-center gap-3">
          {/* Active User Avatar & Role Badge */}
          <div id="user-avatar-container" className="flex items-center gap-2">
            <img
              id="img-user-avatar"
              src={currentUser.avatarUrl}
              alt={currentUser.name}
              className="h-9 w-9 rounded-full object-cover ring-2 ring-neutral-100"
              referrerPolicy="no-referrer"
            />
            <div className="hidden sm:block text-left mr-2">
              <div id="txt-user-name" className="text-xs font-bold text-neutral-900 leading-none">{currentUser.name}</div>
              <span id="badge-user-role" className={`inline-block mt-0.5 rounded-full px-1.5 py-0.2 text-[9px] font-bold uppercase tracking-wider ${
                currentUser.role === 'worker' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-blue-100 text-blue-800'
              }`}>
                {currentUser.role}
              </span>
            </div>
          </div>

          {/* Log Out Button */}
          <button
            id="btn-navbar-logout"
            onClick={onLogout}
            className="flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white hover:bg-red-50 hover:border-red-150 text-neutral-600 hover:text-red-600 px-3 py-1.5 text-xs font-bold shadow-xs transition-all"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Log Out</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div id="mobile-nav-bar" className="flex border-t border-neutral-100 bg-white md:hidden">
        {currentUser.role === 'worker' ? (
          <>
            <button
              id="btn-tab-feed-mobile"
              onClick={() => setActiveTab('feed')}
              className={`flex-1 py-3 text-center text-xs font-medium flex flex-col items-center gap-1 ${
                activeTab === 'feed' ? 'text-neutral-900 font-bold' : 'text-neutral-500'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Jobs
            </button>
            <button
              id="btn-tab-portals-mobile"
              onClick={() => setActiveTab('portals')}
              className={`flex-1 py-3 text-center text-xs font-medium flex flex-col items-center gap-1 ${
                activeTab === 'portals' ? 'text-neutral-900 font-bold' : 'text-neutral-500'
              }`}
            >
              <Layers className="h-4 w-4" />
              Portals
            </button>
            <button
              id="btn-tab-applications-mobile"
              onClick={() => setActiveTab('applications')}
              className={`flex-1 py-3 text-center text-xs font-medium flex flex-col items-center gap-1 ${
                activeTab === 'applications' ? 'text-neutral-900 font-bold' : 'text-neutral-500'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Apps
            </button>
            <button
              id="btn-tab-profile-mobile"
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-3 text-center text-xs font-medium flex flex-col items-center gap-1 ${
                activeTab === 'profile' ? 'text-neutral-900 font-bold' : 'text-neutral-500'
              }`}
            >
              <UserIcon className="h-4 w-4" />
              AI Resume
            </button>
          </>
        ) : (
          <>
            <button
              id="btn-tab-dashboard-mobile"
              onClick={() => setActiveTab('dashboard')}
              className={`flex-1 py-3 text-center text-xs font-medium flex flex-col items-center gap-1 ${
                activeTab === 'dashboard' ? 'text-neutral-900 font-bold' : 'text-neutral-500'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </button>
            <button
              id="btn-tab-post-mobile"
              onClick={() => setActiveTab('post-job')}
              className={`flex-1 py-3 text-center text-xs font-medium flex flex-col items-center gap-1 ${
                activeTab === 'post-job' ? 'text-neutral-900 font-bold' : 'text-neutral-500'
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              Post Job
            </button>
          </>
        )}
      </div>
    </header>
  );
}

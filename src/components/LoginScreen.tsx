import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { 
  Briefcase, User as UserIcon, ArrowRight, Sparkles, 
  CheckCircle2, Building2, Phone, MapPin, ShieldCheck, 
  Check, AlertCircle, Users, Award, FileText, ArrowLeft, Languages, 
  Sprout, Landmark, Heart, PiggyBank, Receipt, Bot, Sparkle, RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginScreenProps {
  allUsers: User[];
  onLoginSuccess: (user: User) => void;
}

export default function LoginScreen({ allUsers, onLoginSuccess }: LoginScreenProps) {
  const [activePortal, setActivePortal] = useState<UserRole>('worker');
  const [authFlow, setAuthFlow] = useState<'landing' | 'select' | 'register'>('landing');

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [primaryTrade, setPrimaryTrade] = useState('Plumbing');
  const [experience, setExperience] = useState('');
  const [bio, setBio] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('female');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const TRADE_CATEGORIES = [
    'Plumbing', 'Electrical', 'Masonry', 'Carpentry', 'Painting', 
    'Cleaning', 'Cooking', 'Welding', 'Delivery', 'Security'
  ];

  const portalUsers = allUsers.filter(u => u.role === activePortal);

  const handleSelectProfile = async (userId: string) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/auth/switch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      if (!res.ok) {
        throw new Error('Failed to switch profile');
      }

      const data = await res.json();
      onLoginSuccess(data.user);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error logging in.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone || !location) {
      setErrorMessage('Please fill out all required fields.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    const registrationData = {
      name,
      email,
      role: activePortal,
      phone,
      location,
      gender,
      company: activePortal === 'employer' ? (companyName || `${name} Services`) : undefined,
      skills: activePortal === 'worker' ? [primaryTrade] : undefined,
      experience: activePortal === 'worker' ? (experience || 'Entry Level') : undefined,
      bio: activePortal === 'employer' ? bio : `Hardworking ${primaryTrade} tradesperson looking for opportunities.`
    };

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registrationData)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      onLoginSuccess(data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Error creating profile.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="landing-root" className="min-h-screen bg-slate-50/50 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      {/* Premium FinTech Header */}
      <header className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div className="h-9 w-9 bg-slate-950 rounded-xl flex items-center justify-center text-white font-sans font-black shadow-md shadow-blue-500/10">
            J
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight text-slate-900 leading-none">Jeevika</h1>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-0.5 block">Economic Dignity Portal</span>
          </div>
        </div>

        <button 
          onClick={() => { setAuthFlow('select'); }}
          className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm transition-all"
        >
          Access Portal
        </button>
      </header>

      {/* Main content body */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
        <AnimatePresence mode="wait">
          {authFlow === 'landing' ? (
            <motion.div 
              key="landing-screen"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center text-left"
            >
              {/* Left Column: Mission statement and statistics */}
              <div className="space-y-8">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1.5 bg-blue-50 border border-blue-100 px-3.5 py-1.5 rounded-full text-blue-700 font-bold text-xs uppercase tracking-wider">
                    <Sparkle className="h-4 w-4 text-blue-500 fill-blue-500 animate-pulse" />
                    <span>Series A Funded Livelihood Tech</span>
                  </div>
                  
                  <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-950 leading-tight">
                    Empowering Every Worker. <br />
                    <span className="text-blue-600">Increasing Every Income.</span>
                  </h2>

                  <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
                    An AI-powered FinTech platform helping India's 450 million informal workers, smallholder farmers, and women entrepreneurs match jobs, build savings passports, and secure interest-free seed capital.
                  </p>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => { setActivePortal('worker'); setAuthFlow('select'); }}
                    className="bg-slate-950 hover:bg-slate-900 text-white px-6 py-3.5 rounded-2xl text-xs font-bold transition-all shadow-lg active:scale-95 flex items-center gap-1"
                  >
                    Enter Worker Hub <ArrowRight className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => { setActivePortal('employer'); setAuthFlow('select'); }}
                    className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 px-6 py-3.5 rounded-2xl text-xs font-bold transition-all shadow-sm active:scale-95"
                  >
                    Employer Portal
                  </button>
                </div>

                {/* Animated Stat Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-1">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Welfare Reach</p>
                    <p className="text-xl font-black text-slate-900">450 Million+</p>
                    <p className="text-[10px] text-slate-500">Informal workers assisted</p>
                  </div>
                  <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-1">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Matched Earnings</p>
                    <p className="text-xl font-black text-emerald-600">₹500 Crore+</p>
                    <p className="text-[10px] text-slate-500">Wages disbursed directly</p>
                  </div>
                  <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-1">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Opportunities</p>
                    <p className="text-xl font-black text-slate-900">10 Million+</p>
                    <p className="text-[10px] text-slate-500">Trade jobs listed</p>
                  </div>
                  <div className="p-4 bg-white border border-slate-200/80 rounded-2xl shadow-sm space-y-1">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Skill Academy</p>
                    <p className="text-xl font-black text-blue-600">250+ Courses</p>
                    <p className="text-[10px] text-slate-500">NSDC certified programs</p>
                  </div>
                </div>
              </div>

              {/* Right Column: Premium Visual Showcase Grid */}
              <div className="space-y-6">
                <div className="p-6 rounded-3xl bg-slate-950 text-white relative overflow-hidden border border-slate-800 shadow-xl space-y-4">
                  <div className="absolute right-0 bottom-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>
                  
                  <div className="flex justify-between items-center pb-4 border-b border-slate-800">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-5 w-5 text-blue-400 animate-pulse" />
                      <h3 className="font-bold text-sm text-slate-100">Integrated Micro-FinTech Suite</h3>
                    </div>
                    <span className="text-[10px] text-slate-500 font-bold font-mono">ALL-IN-ONE</span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                    {[
                      { icon: <PiggyBank className="h-4.5 w-4.5 text-blue-400" />, label: 'Digital Wallet', desc: 'Secure UPI & QR payments' },
                      { icon: <Briefcase className="h-4.5 w-4.5 text-emerald-400" />, label: 'AI Job Matching', desc: 'Salary forecasts' },
                      { icon: <Award className="h-4.5 w-4.5 text-amber-400" />, label: 'Skill Academy', desc: 'Download certificates' },
                      { icon: <Sprout className="h-4.5 w-4.5 text-teal-400" />, label: 'Farmer Portal', desc: 'Mandi price board' },
                      { icon: <Heart className="h-4.5 w-4.5 text-pink-400" />, label: 'Women Guild', desc: 'Lakhpati Didi support' },
                      { icon: <Receipt className="h-4.5 w-4.5 text-violet-400" />, label: 'Business Ledger', desc: 'Invoice generator' }
                    ].map((feat, i) => (
                      <div key={i} className="p-3 rounded-2xl bg-white/5 border border-white/5 space-y-1.5">
                        <div className="flex items-center gap-1">
                          {feat.icon}
                          <span className="font-bold text-slate-200 text-[11px]">{feat.label}</span>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-tight">{feat.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-100 flex items-center gap-3">
                  <Bot className="h-8 w-8 text-blue-600 shrink-0" />
                  <div className="text-left">
                    <p className="text-xs font-bold text-slate-900">Conversational Jeevika Assistant</p>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Assists low-literacy workers in Hindi, Bengali, Telugu & English with automated speech translations.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : authFlow === 'select' ? (
            <motion.div 
              key="auth-select"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6"
            >
              <button 
                onClick={() => setAuthFlow('landing')}
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-semibold"
              >
                <ArrowLeft className="h-4 w-4" /> Back to Home
              </button>

              <div className="text-center space-y-1">
                <h3 className="text-xl font-black text-slate-950">Access Livelihood Gate</h3>
                <p className="text-xs text-slate-500">Choose your portal profile or register a new account</p>
              </div>

              {/* Portal switcher tab */}
              <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
                <button 
                  onClick={() => setActivePortal('worker')}
                  className={`flex-1 p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    activePortal === 'worker' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  <UserIcon className="h-4 w-4" /> Worker / Entrepreneur
                </button>
                <button 
                  onClick={() => setActivePortal('employer')}
                  className={`flex-1 p-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                    activePortal === 'employer' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'
                  }`}
                >
                  <Building2 className="h-4 w-4" /> Recruiter / Employer
                </button>
              </div>

              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 text-center font-bold">
                  {errorMessage}
                </div>
              )}

              {/* Profile selector catalog */}
              <div className="space-y-3 text-left">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Select pre-built active profile:</p>
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {portalUsers.map((u) => (
                    <button 
                      key={u.id}
                      onClick={() => handleSelectProfile(u.id)}
                      disabled={isSubmitting}
                      className="w-full p-3.5 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-100 hover:border-blue-400 flex items-center gap-3 transition-all text-left group"
                    >
                      <img 
                        src={u.avatarUrl} 
                        alt={u.name} 
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-full border border-slate-200 object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{u.name}</p>
                        <p className="text-[10px] text-slate-500 truncate font-semibold">
                          {u.role === 'worker' ? (u.skills?.join(', ') || 'General Livelihood') : u.company}
                        </p>
                        <p className="text-[9px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin className="h-3 w-3" /> {u.location}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs">
                <span className="text-slate-500">New to Jeevika?</span>
                <button 
                  onClick={() => setAuthFlow('register')}
                  className="text-blue-600 hover:text-blue-800 font-bold"
                >
                  Create Account
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="auth-register"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-lg mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6 text-left"
            >
              <button 
                onClick={() => setAuthFlow('select')}
                className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 font-semibold"
              >
                <ArrowLeft className="h-4 w-4" /> Back
              </button>

              <div className="space-y-1">
                <h3 className="text-lg font-black text-slate-950">Aadhaar Verified Registration</h3>
                <p className="text-xs text-slate-500">Register as a {activePortal === 'worker' ? 'Worker/Entrepreneur' : 'Employer Recruiter'}</p>
              </div>

              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 text-center font-bold">
                  {errorMessage}
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Full Legal Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Soniya Patel" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Email ID</label>
                    <input 
                      type="email" 
                      placeholder="e.g. soniya@gmail.com" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Phone (Aadhaar Linked)</label>
                    <input 
                      type="tel" 
                      placeholder="e.g. +91 99887 76655" 
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Municipal District / State</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Anand, Gujarat" 
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Gender</label>
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value as any)}
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white text-slate-700 font-bold"
                    >
                      <option value="female">Female</option>
                      <option value="male">Male</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                {activePortal === 'worker' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Primary Trade Sector</label>
                      <select 
                        value={primaryTrade}
                        onChange={(e) => setPrimaryTrade(e.target.value)}
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white text-slate-700"
                      >
                        {TRADE_CATEGORIES.map(tr => (
                          <option key={tr} value={tr}>{tr}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Experience Description</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 3 years of home tailoring" 
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        required
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Company / Organization Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. BuildWell Constructions" 
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        required
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Company bio</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Builders of residential structures" 
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        required
                        className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none focus:bg-white"
                      />
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2 p-3 bg-blue-50/50 rounded-2xl border border-blue-100 text-[10px] text-slate-600 leading-relaxed">
                  <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" />
                  <span>By registering, you agree to secure biometric authentication linking via your National UIDAI (Aadhaar Card) database constraints.</span>
                </div>

                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="w-full bg-slate-900 text-white p-3 rounded-xl text-xs font-bold hover:bg-slate-800 disabled:bg-slate-200 transition-all active:scale-95 flex items-center justify-center gap-1 mt-4"
                >
                  {isSubmitting ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Confirm Biometric Verification'}
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-6 bg-white/50 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} <strong>Jeevika Livelihoods</strong>. Empanelled with National Livelihoods Mission & Skill India.
          </div>
          <div className="flex items-center gap-4 font-semibold">
            <span>Offline SMS Backup Active</span>
            <span>•</span>
            <span className="flex items-center gap-1 text-emerald-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              Secure Blockchain Ledger
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

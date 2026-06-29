import React, { useState } from 'react';
import { User, AIRecommendation } from '../types';
import { 
  User as UserIcon, Phone, MapPin, Briefcase, Award, Sparkles, Plus, X, Check, Save, 
  AlertCircle, HelpCircle, QrCode, Shield, Download, ClipboardCheck, BookOpen, 
  HeartHandshake, ChevronRight, FileText, ExternalLink, RefreshCw 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WorkerProfileProps {
  currentUser: User;
  onProfileUpdate: (updatedUser: User) => void;
}

// Curated Government Welfare Schemes for Blue-Collar Workers in India
const WELFARE_SCHEMES = [
  {
    id: 'eshram',
    title: 'e-Shram Digital Welfare Card',
    ministry: 'Ministry of Labour & Employment',
    benefit: '₹2 Lakh Accidental Insurance (PMSBY) & direct social security benefits.',
    eligibility: 'Unorganised workers aged 16-59 (Masons, Carpenters, Painters, Electricians, etc.)',
    matchingSkills: ['Plumbing', 'Electrical', 'Masonry', 'Carpentry', 'Painting', 'Welding', 'Construction'],
    link: 'https://eshram.gov.in',
    docs: 'Aadhaar Card, Mobile Number, Bank Account.'
  },
  {
    id: 'pmsym',
    title: 'PM Shram Yogi Maan-dhan (PM-SYM)',
    ministry: 'Ministry of Labour & Employment',
    benefit: 'Guaranteed pension of ₹3,000/month after attaining the age of 60 years.',
    eligibility: 'Monthly income < ₹15,000, age between 18 to 40 years.',
    matchingSkills: ['Cleaning', 'Cooking', 'Delivery', 'Security', 'Farm Worker', 'Plumbing', 'Carpentry'],
    link: 'https://maandhan.in',
    docs: 'Aadhaar Card, Savings Bank Account with IFSC.'
  },
  {
    id: 'pmsvanidhi',
    title: 'PM Street Vendor’s AtmaNirbhar Nidhi (PM-SVANidhi)',
    ministry: 'Ministry of Housing and Urban Affairs',
    benefit: 'Collateral-free working capital loan up to ₹10,000 to restart livelihood.',
    eligibility: 'Street vendors, delivery workers, home cooks, and petty craftsmen.',
    matchingSkills: ['Cooking', 'Delivery', 'Cleaning', 'Security'],
    link: 'https://pmsvanidhi.mohua.gov.in',
    docs: 'Vendor ID Card, Aadhaar Card.'
  },
  {
    id: 'ayushman',
    title: 'Ayushman Bharat Pradhan Mantri Jan Arogya Yojana',
    ministry: 'Ministry of Health and Family Welfare',
    benefit: 'Free health coverage up to ₹5 Lakh per family per year for secondary/tertiary hospitalisation.',
    eligibility: 'Families listed under Socio-Economic Caste Census (SECC) / Rural workers.',
    matchingSkills: [], // Applies to all trades
    link: 'https://pmjay.gov.in',
    docs: 'Aadhaar Card, Ration Card, e-Shram Card.'
  },
  {
    id: 'pmkvy',
    title: 'Pradhan Mantri Kaushal Vikas Yojana (PMKVY 4.0)',
    ministry: 'Ministry of Skill Development & Entrepreneurship',
    benefit: 'Free skill training, certification, and assessment reward of ₹8,000.',
    eligibility: 'Indian youth looking to verify or upgrade trade skills.',
    matchingSkills: ['Electrical', 'Carpentry', 'Plumbing', 'Welding', 'Masonry', 'Painting'],
    link: 'https://pmkvyofficial.org',
    docs: 'Aadhaar Card, Educational Certificate (optional).'
  }
];

export default function WorkerProfile({ currentUser, onProfileUpdate }: WorkerProfileProps) {
  // Navigation tabs: 'edit' | 'passport' | 'schemes'
  const [activeSubTab, setActiveSubTab] = useState<'edit' | 'passport' | 'schemes'>('edit');

  // Local Form States
  const [phone, setPhone] = useState(currentUser.phone);
  const [location, setLocation] = useState(currentUser.location);
  const [experience, setExperience] = useState(currentUser.experience || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [skills, setSkills] = useState<string[]>(currentUser.skills || []);
  const [newSkill, setNewSkill] = useState('');

  // UI States
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Passport Simulation States
  const [isDownloading, setIsDownloading] = useState(false);
  const [showPassportVerifiedModal, setShowPassportVerifiedModal] = useState(false);

  // Welfare Scheme simulation states
  const [appliedSchemes, setAppliedSchemes] = useState<string[]>([]);
  const [checkingEligibilityId, setCheckingEligibilityId] = useState<string | null>(null);
  const [eligibilityResult, setEligibilityResult] = useState<{ id: string; eligible: boolean; text: string } | null>(null);

  // AI States
  const [isAIAnalyzing, setIsAIAnalyzing] = useState(false);
  const [aiResult, setAiResult] = useState<AIRecommendation | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSkill = newSkill.trim();
    if (cleanSkill && !skills.includes(cleanSkill)) {
      setSkills([...skills, cleanSkill]);
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveMessage(null);

    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone,
          location,
          experience,
          bio,
          skills
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update profile');

      onProfileUpdate(data);
      setSaveMessage({
        type: 'success',
        text: 'Your profile has been updated and saved successfully!'
      });

      // Clear toast after 3s
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err: any) {
      setSaveMessage({
        type: 'error',
        text: err.message || 'Something went wrong.'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleBuildAIResume = async () => {
    if (skills.length === 0) {
      setAiError('Please add at least one skill to your profile before building your AI Resume.');
      return;
    }

    setIsAIAnalyzing(true);
    setAiError(null);
    setAiResult(null);

    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skills,
          experience,
          bio
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to analyze profile');

      setAiResult(data);
    } catch (err: any) {
      setAiError(err.message || 'The AI service is currently busy. Please try again.');
    } finally {
      setIsAIAnalyzing(false);
    }
  };

  const handleApplyAISummary = () => {
    if (aiResult?.resumeSummary) {
      setBio(aiResult.resumeSummary);
      setSaveMessage({
        type: 'success',
        text: 'AI Summary added into your Bio text box! Click "Save Changes" to save it permanently.'
      });
      setTimeout(() => setSaveMessage(null), 3000);
    }
  };

  const handleAddAICategory = (category: string) => {
    if (!skills.includes(category)) {
      setSkills([...skills, category]);
    }
  };

  // Simulate Digital Passport wallet download
  const handleDownloadPassport = () => {
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      setShowPassportVerifiedModal(true);
    }, 1200);
  };

  // Simulate Welfare Scheme application
  const handleCheckSchemeEligibility = (schemeId: string, schemeTitle: string) => {
    setCheckingEligibilityId(schemeId);
    setEligibilityResult(null);
    
    setTimeout(() => {
      setCheckingEligibilityId(null);
      
      // Determine eligibility based on some parameters
      const userHasSkills = skills.length > 0;
      if (userHasSkills) {
        setEligibilityResult({
          id: schemeId,
          eligible: true,
          text: `Congratulations! Based on your location (${location}) and listed trade skills, you meet all primary criteria for ${schemeTitle}.`
        });
      } else {
        setEligibilityResult({
          id: schemeId,
          eligible: false,
          text: `We need more information. Please add at least 2 trade skills to your profile so we can confirm your specific eligibility.`
        });
      }
    }, 1000);
  };

  const handleApplyScheme = (schemeId: string) => {
    if (!appliedSchemes.includes(schemeId)) {
      setAppliedSchemes([...appliedSchemes, schemeId]);
    }
  };

  // Generate a random-looking but reproducible Digital ID based on username
  const getDigitalId = () => {
    let hash = 0;
    for (let i = 0; i < currentUser.name.length; i++) {
      hash = currentUser.name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const num = Math.abs(hash % 90000) + 10000;
    return `RZG-${num}-IND`;
  };

  return (
    <div id="worker-profile-wrapper" className="space-y-6">
      
      {/* Sub-Tabs Selector Header */}
      <div id="worker-profile-tabs-header" className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-neutral-200 pb-2">
        <div>
          <h1 className="text-2xl font-black text-neutral-900 tracking-tight">Worker Workspace</h1>
          <p className="text-xs text-neutral-500 mt-1">Manage your digital passport, update skills, and view government benefits.</p>
        </div>

        <div className="flex rounded-xl bg-neutral-100 p-1 border border-neutral-200 shadow-sm shrink-0 w-full sm:w-auto">
          <button
            onClick={() => setActiveSubTab('edit')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeSubTab === 'edit'
                ? 'bg-white text-neutral-900 shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <UserIcon className="h-3.5 w-3.5" />
            Profile & AI Builder
          </button>
          <button
            onClick={() => setActiveSubTab('passport')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeSubTab === 'passport'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <QrCode className="h-3.5 w-3.5" />
            Digital Passport
            <span className="hidden md:inline-block rounded bg-amber-200/30 text-[9px] px-1 py-0.2 font-mono text-amber-100 animate-pulse">QR</span>
          </button>
          <button
            onClick={() => setActiveSubTab('schemes')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold rounded-lg transition-all ${
              activeSubTab === 'schemes'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-neutral-500 hover:text-neutral-800'
            }`}
          >
            <HeartHandshake className="h-3.5 w-3.5" />
            Govt Schemes
            {skills.length > 0 && (
              <span className="bg-emerald-800 text-emerald-100 text-[10px] h-4 w-4 rounded-full flex items-center justify-center font-bold">
                {WELFARE_SCHEMES.length}
              </span>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* SUB TAB 1: PROFILE EDITOR & AI RESUME BUILDER */}
        {activeSubTab === 'edit' && (
          <motion.div
            key="edit-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left"
          >
            {/* Left Column: Edit Profile Details Form */}
            <div id="edit-profile-form-section" className="lg:col-span-7 bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 shadow-sm">
              <h2 id="profile-heading" className="text-lg font-extrabold text-neutral-900 mb-6 flex items-center gap-2">
                <UserIcon className="h-5 w-5 text-neutral-500" />
                My Skill Passport Information
              </h2>

              <form onSubmit={handleSaveProfile} className="space-y-5">
                {/* Read Only User Credentials Header */}
                <div className="flex items-center gap-4 bg-neutral-50 rounded-xl p-4 border border-neutral-150">
                  <img
                    src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
                    alt={currentUser.name}
                    className="h-14 w-14 rounded-full object-cover border-2 border-neutral-200"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <h3 className="text-base font-bold text-neutral-900">{currentUser.name}</h3>
                    <p className="text-xs text-neutral-500 font-mono">{currentUser.email}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <span className="inline-block rounded-full bg-green-100 px-2 py-0.5 text-[9px] font-black text-green-800 uppercase tracking-wider">
                        Active Worker
                      </span>
                      <span className="inline-block rounded-full bg-neutral-100 border border-neutral-250 px-2.5 py-0.5 text-[10px] font-mono font-bold text-neutral-600">
                        {getDigitalId()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Phone */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-neutral-400" />
                      Mobile Phone (For Calls)
                    </label>
                    <input
                      id="input-phone"
                      type="text"
                      placeholder="+91 99999 99999"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
                      required
                    />
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                      Working Area / Location
                    </label>
                    <input
                      id="input-location"
                      type="text"
                      placeholder="e.g. Okhla Phase 3, New Delhi"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
                      required
                    />
                  </div>
                </div>

                {/* Trade Experience */}
                <div>
                  <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                    <Award className="h-3.5 w-3.5 text-neutral-400" />
                    Years / Type of Experience
                  </label>
                  <input
                    id="input-experience"
                    type="text"
                    placeholder="e.g. 4 years of construction sites, 1 year house carpentry"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
                  />
                </div>

                {/* My Skills Tag Creator */}
                <div>
                  <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5">
                    My Skills & Crafts Trades
                  </label>
                  
                  {/* Input tag */}
                  <div className="flex gap-2 mb-3">
                    <input
                      id="input-add-skill"
                      type="text"
                      placeholder="e.g. Wiring, Tile laying, Cooking, Security, Driving"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill(e))}
                      className="flex-1 rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
                    />
                    <button
                      id="btn-add-skill-plus"
                      type="button"
                      onClick={(e) => handleAddSkill(e)}
                      className="rounded-xl bg-neutral-950 px-4 text-xs font-bold text-white hover:bg-neutral-800 transition-colors"
                    >
                      Add
                    </button>
                  </div>

                  {/* Tags Box */}
                  <div className="flex flex-wrap gap-1.5 p-3.5 rounded-xl bg-neutral-50 border border-neutral-150 min-h-16">
                    {skills.length === 0 ? (
                      <span className="text-xs text-neutral-400 italic flex items-center gap-1.5">
                        <HelpCircle className="h-3.5 w-3.5 text-neutral-400" />
                        No skills listed yet. Add trades to matching local job recruiters.
                      </span>
                    ) : (
                      skills.map(skill => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1 rounded-lg bg-neutral-900 text-white px-2.5 py-1 text-xs font-bold"
                        >
                          {skill}
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(skill)}
                            className="rounded-full hover:bg-neutral-800 p-0.5 ml-1 transition-colors"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* Profile Bio */}
                <div>
                  <label className="block text-xs font-bold text-neutral-900 uppercase tracking-wider mb-1.5">
                    Worker Bio / Previous Site Descriptions
                  </label>
                  <textarea
                    id="input-bio"
                    rows={4}
                    placeholder="Describe your working hours availability, if you carry personal tools (like screwdriver, hammer), and high punctuality."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 p-3.5 text-sm text-neutral-900 placeholder-neutral-400 focus:border-neutral-900 focus:outline-none"
                  />
                </div>

                {/* Status Message */}
                {saveMessage && (
                  <div className={`flex items-start gap-2 rounded-xl p-4 text-xs ${
                    saveMessage.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
                  }`}>
                    {saveMessage.type === 'success' ? <Check className="h-4.5 w-4.5 text-green-600 shrink-0" /> : <AlertCircle className="h-4.5 w-4.5 text-red-600 shrink-0" />}
                    <span>{saveMessage.text}</span>
                  </div>
                )}

                {/* Save Action */}
                <div className="pt-2">
                  <button
                    id="btn-save-profile"
                    type="submit"
                    disabled={isSaving}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-neutral-900 py-3 text-sm font-bold text-white hover:bg-neutral-800 transition-colors disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" />
                    {isSaving ? 'Saving Changes...' : 'Save Profile Changes'}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Column: AI Resume Generator */}
            <div id="ai-insights-section" className="lg:col-span-5 space-y-6 text-left">
              <div className="rounded-2xl border border-neutral-200 bg-neutral-900 text-white p-6 shadow-sm overflow-hidden relative">
                <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl"></div>

                <div className="flex items-center gap-2.5 mb-4">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/20 text-blue-400">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white leading-tight">Gemini Trade Resume</h3>
                    <p className="text-[11px] text-neutral-400">AI-Powered Skill Passport Builder</p>
                  </div>
                </div>

                <p className="text-xs text-neutral-300 leading-relaxed mb-5">
                  Our professional AI will study your listed trades and experience to draft an extremely dignified, error-free resume bio. It will also outline high-demand categories where you can get immediate jobs.
                </p>

                <button
                  id="btn-trigger-ai"
                  onClick={handleBuildAIResume}
                  disabled={isAIAnalyzing || skills.length === 0}
                  className="w-full py-2.5 rounded-xl bg-white text-neutral-900 hover:bg-neutral-100 transition-colors text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-sm"
                >
                  {isAIAnalyzing ? (
                    <>
                      <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-neutral-900 border-t-transparent"></div>
                      Structuring Resume summary...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                      Build Smart AI Resume Now
                    </>
                  )}
                </button>

                {skills.length === 0 && (
                  <p className="text-[10px] text-amber-300 text-center mt-2.5 font-medium">
                    ⚠️ Please add at least 1 trade skill on the left to activate Gemini.
                  </p>
                )}

                {aiError && (
                  <div className="mt-4 rounded-xl bg-red-950/40 border border-red-900/40 p-3.5 text-xs text-red-300 flex items-start gap-2">
                    <AlertCircle className="h-4.5 w-4.5 text-red-400 shrink-0" />
                    <span>{aiError}</span>
                  </div>
                )}
              </div>

              {/* AI Analysis Loading State */}
              {isAIAnalyzing && (
                <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm space-y-4 animate-pulse">
                  <div className="h-4 bg-neutral-200 rounded w-1/3"></div>
                  <div className="space-y-2 pt-2">
                    <div className="h-3 bg-neutral-200 rounded"></div>
                    <div className="h-3 bg-neutral-200 rounded"></div>
                    <div className="h-3 bg-neutral-200 rounded w-5/6"></div>
                  </div>
                </div>
              )}

              {/* AI Results Display */}
              {aiResult && (
                <motion.div
                  id="ai-results-panel"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {/* AI Professional Summary Box */}
                  <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm relative overflow-hidden">
                    <div className="absolute top-0 right-0 h-16 w-16 rounded-bl-full bg-blue-50/50 flex items-center justify-center">
                      <Sparkles className="h-4 w-4 text-blue-500 mr-2 mb-2" />
                    </div>

                    <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-2">My Professional AI Summary</h4>
                    <p id="ai-resume-text" className="text-xs text-neutral-800 leading-relaxed font-semibold italic bg-neutral-50 p-3.5 rounded-xl border border-neutral-150">
                      "{aiResult.resumeSummary}"
                    </p>

                    <button
                      id="btn-apply-ai-summary"
                      onClick={handleApplyAISummary}
                      className="mt-4 w-full py-2.5 border border-neutral-200 hover:bg-neutral-50 rounded-xl text-xs font-bold text-neutral-700 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Apply into my Bio box
                    </button>
                  </div>

                  {/* AI Recommended Categories Box */}
                  <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                    <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">Matching High-Income Trade suggestions</h4>
                    <div id="ai-matching-tags" className="flex flex-wrap gap-2">
                      {aiResult.recommendedCategories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => handleAddAICategory(cat)}
                          className="group inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 transition-colors"
                        >
                          {cat}
                          <Plus className="h-3 w-3 text-blue-500 group-hover:scale-110" />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* AI Safety & Professional Tips Box */}
                  <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                    <h4 className="text-xs font-bold text-neutral-400 uppercase tracking-wider mb-3">Recruiter Interview Tips</h4>
                    <div id="ai-tips-list" className="space-y-2.5">
                      {aiResult.tips.map((tip, idx) => (
                        <div key={idx} className="flex gap-2.5 items-start">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-[10px] font-bold text-neutral-700 mt-0.5">
                            {idx + 1}
                          </span>
                          <p className="text-xs text-neutral-600 leading-relaxed font-medium">
                            {tip}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}

        {/* SUB TAB 2: DIGITAL SKILL PASSPORT */}
        {activeSubTab === 'passport' && (
          <motion.div
            key="passport-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="max-w-4xl mx-auto"
          >
            {/* Split layout: passport display & key highlights */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-left items-start">
              
              {/* Left explanation card */}
              <div className="md:col-span-5 space-y-5">
                <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
                  <div className="h-10 w-10 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
                    <Shield className="h-5.5 w-5.5" />
                  </div>
                  <h3 className="text-base font-extrabold text-neutral-900 leading-snug">What is a Digital Skill Passport?</h3>
                  <p className="text-xs text-neutral-500 leading-relaxed mt-2">
                    In India, millions of workers do not have a written resume. The EarnIndia Digital Passport converts your profile, skills, and phone number into a secure, printable QR code pass.
                  </p>
                  
                  <div className="space-y-3 mt-5 border-t border-neutral-100 pt-4">
                    <div className="flex gap-2.5 text-xs text-neutral-600 font-medium">
                      <Check className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Instant offline recruitment verification.</span>
                    </div>
                    <div className="flex gap-2.5 text-xs text-neutral-600 font-medium">
                      <Check className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Direct phone contacts without intermediates.</span>
                    </div>
                    <div className="flex gap-2.5 text-xs text-neutral-600 font-medium">
                      <Check className="h-4.5 w-4.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>Verified skills badging and previous employer reviews.</span>
                    </div>
                  </div>

                  <div className="mt-6">
                    <button
                      id="btn-download-pass"
                      onClick={handleDownloadPassport}
                      disabled={isDownloading}
                      className="w-full py-3 px-4 rounded-xl bg-neutral-900 text-white font-bold text-xs flex items-center justify-center gap-2 hover:bg-neutral-800 transition-colors"
                    >
                      {isDownloading ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Generating High-Res PDF...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4" />
                          Download Card (PDF)
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Verification Status info */}
                <div className="bg-amber-50/50 rounded-2xl border border-amber-200 p-5 text-amber-900 text-xs">
                  <h4 className="font-bold flex items-center gap-1.5 mb-1 text-amber-800">
                    <ClipboardCheck className="h-4 w-4" />
                    Government e-Shram Sync
                  </h4>
                  <p className="leading-relaxed text-[11px] text-amber-700">
                    Your Skill Passport can be linked with your national e-Shram ID card. This ensures you can claim government wage subsidies and accidental health insurance coverage.
                  </p>
                </div>
              </div>

              {/* Right: The actual beautiful visual ID card */}
              <div className="md:col-span-7 flex flex-col items-center">
                
                {/* ID Card Front */}
                <div 
                  id="visual-skill-card"
                  className="w-full max-w-[380px] rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-850 to-neutral-900 border border-neutral-800 p-6 text-white shadow-xl relative overflow-hidden flex flex-col justify-between aspect-[1.586/1] min-h-[480px]"
                >
                  {/* Glowing card accents */}
                  <div className="absolute top-0 right-0 h-48 w-48 rounded-full bg-amber-500/10 blur-3xl"></div>
                  <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-blue-500/5 blur-2xl"></div>

                  {/* Header */}
                  <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded-lg bg-amber-500 flex items-center justify-center text-black font-extrabold text-xs">
                        R
                      </div>
                      <div>
                        <h4 className="text-xs font-black tracking-wider uppercase text-amber-400">ROZGAAR INDIA</h4>
                        <p className="text-[8px] text-neutral-400 font-mono">SKILL PASSPORT • GOVERNMENT RECOGNIZED</p>
                      </div>
                    </div>
                    
                    <span className="rounded bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-black text-emerald-400 uppercase tracking-widest px-2 py-0.5">
                      ACTIVE VERIFIED
                    </span>
                  </div>

                  {/* Middle Area: Photo & Key Details */}
                  <div className="my-5 grid grid-cols-12 gap-4 items-center">
                    {/* Avatar Frame */}
                    <div className="col-span-4 flex flex-col items-center justify-center relative">
                      <div className="relative">
                        <img
                          src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
                          alt={currentUser.name}
                          className="h-20 w-20 rounded-2xl object-cover border-2 border-amber-500/30 shadow-md"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute -bottom-1.5 -right-1.5 h-6 w-6 rounded-full bg-emerald-500 border-2 border-neutral-900 flex items-center justify-center text-white">
                          <Check className="h-3 w-3" />
                        </div>
                      </div>
                      <p className="text-[8px] font-mono text-neutral-400 mt-2 tracking-wide uppercase">W-LEVEL-1</p>
                    </div>

                    {/* Meta Fields */}
                    <div className="col-span-8 space-y-1.5">
                      <div>
                        <span className="text-[8px] font-bold text-neutral-400 uppercase tracking-wider block">Worker Name</span>
                        <span className="text-sm font-black text-white block truncate">{currentUser.name}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        <div>
                          <span className="text-[8px] font-bold text-neutral-400 uppercase tracking-wider block">ID Code</span>
                          <span className="text-[11px] font-bold text-amber-400 font-mono">{getDigitalId()}</span>
                        </div>
                        <div>
                          <span className="text-[8px] font-bold text-neutral-400 uppercase tracking-wider block">Verified Rating</span>
                          <span className="text-[11px] font-bold text-emerald-400 font-mono">4.9 ★ (3 jobs)</span>
                        </div>
                      </div>

                      <div>
                        <span className="text-[8px] font-bold text-neutral-400 uppercase tracking-wider block">Contact Number</span>
                        <span className="text-[11px] font-bold text-neutral-100 font-mono">{currentUser.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Skills tags summary */}
                  <div className="my-1 border-t border-b border-neutral-800/60 py-2.5">
                    <span className="text-[8px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Trades Categories</span>
                    <div className="flex flex-wrap gap-1">
                      {skills.length === 0 ? (
                        <span className="text-[10px] text-neutral-500 italic">No trade skills listed</span>
                      ) : (
                        skills.slice(0, 4).map(s => (
                          <span key={s} className="bg-neutral-800 text-[9px] font-bold text-neutral-300 px-2 py-0.5 rounded-md">
                            {s}
                          </span>
                        ))
                      )}
                      {skills.length > 4 && (
                        <span className="bg-neutral-850 text-[9px] font-bold text-neutral-400 px-1.5 py-0.5 rounded-md">
                          +{skills.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>

                  {/* QR Code section & footer */}
                  <div className="flex items-end justify-between mt-3">
                    <div className="space-y-1 text-left">
                      <span className="text-[8px] font-bold text-neutral-400 uppercase tracking-wider block">Location Base</span>
                      <p className="text-[11px] font-bold text-neutral-200 flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-amber-500" />
                        {currentUser.location}
                      </p>
                    </div>

                    {/* SVG Vector QR Code */}
                    <div className="bg-white p-1.5 rounded-xl flex items-center justify-center shrink-0 border-2 border-amber-500/20 shadow-md">
                      <svg
                        className="h-14 w-14"
                        viewBox="0 0 29 29"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        shapeRendering="crispEdges"
                      >
                        <path d="M0 0h7v7H0zM22 0h7v7h-7zM0 22h7v7H0z" fill="#000" />
                        <path d="M2 2h3v3H2zM24 2h3v3h-3zM2 24h3v3H2z" fill="#000" />
                        <path d="M9 0h2v2H9zM15 0h2v1H15zM19 0h1v3h-1zM11 4h3v2h-3zM18 4h2v3h-2zM9 10h4v2H9zM16 10h5v1h-5zM12 14h2v3h-2zM15 13h4v2h-4zM24 12h3v2h-3zM22 17h5v2h-5zM9 20h2v4H9zM15 21h3v2h-3zM18 24h5v2h-5zM24 22h2v3h-2z" fill="#000" />
                        {/* Custom visual logo block in the center of QR code */}
                        <rect x="12" y="12" width="5" height="5" rx="1.5" fill="#f59e0b" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Simulated wallet helper button */}
                <span className="text-[10px] text-neutral-400 font-mono mt-3">
                  Scan QR code above with any mobile camera to view active worker verified history.
                </span>
              </div>

            </div>

            {/* Simulated success popup */}
            {showPassportVerifiedModal && (
              <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="bg-white rounded-3xl p-6 md:p-8 max-w-sm text-center border border-neutral-100 shadow-2xl space-y-4 text-left"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    <Check className="h-8 w-8" />
                  </div>
                  <div className="space-y-1.5 text-center">
                    <h3 className="text-base font-extrabold text-neutral-900">EarnIndia Digital Pass Ready!</h3>
                    <p className="text-xs text-neutral-500">
                      Your Skill Passport PDF containing verification details, trade rates, and contact codes has been successfully prepared.
                    </p>
                  </div>
                  <div className="bg-neutral-50 rounded-xl p-3 border border-neutral-150 text-[11px] font-mono text-neutral-600">
                    <p>Filename: {currentUser.name.toLowerCase().replace(/\s+/g, '_')}_passport.pdf</p>
                    <p>Download Status: Completed</p>
                  </div>
                  <button
                    onClick={() => setShowPassportVerifiedModal(false)}
                    className="w-full py-2.5 rounded-xl bg-neutral-900 text-white font-bold text-xs hover:bg-neutral-800 transition-colors"
                  >
                    Got It, Thank You
                  </button>
                </motion.div>
              </div>
            )}
          </motion.div>
        )}

        {/* SUB TAB 3: GOVERNMENT WELFARE SCHEMES PORTAL */}
        {activeSubTab === 'schemes' && (
          <motion.div
            key="schemes-tab"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="text-left max-w-4xl mx-auto"
          >
            {/* Header intro */}
            <div className="bg-emerald-50 border border-emerald-150 rounded-2xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-black text-emerald-900 flex items-center gap-1.5">
                  <Shield className="h-4.5 w-4.5 text-emerald-600" />
                  Government Livelihood Schemes & Social Security
                </h3>
                <p className="text-xs text-emerald-700 leading-relaxed">
                  We match your listed trade skills with central and state government schemes. Check your eligibility and claim benefits directly.
                </p>
              </div>
              <span className="rounded-lg bg-emerald-600 text-white font-mono text-[10px] font-bold uppercase px-3 py-1 shrink-0 self-start sm:self-auto">
                Real-Time Matching
              </span>
            </div>

            {/* List of schemes */}
            <div className="space-y-5">
              {WELFARE_SCHEMES.map(scheme => {
                const isMatched = scheme.matchingSkills.length === 0 || 
                  scheme.matchingSkills.some(skill => skills.some(s => s.toLowerCase().includes(skill.toLowerCase())));
                const hasApplied = appliedSchemes.includes(scheme.id);

                return (
                  <div
                    key={scheme.id}
                    className={`rounded-2xl border p-5 bg-white transition-all shadow-sm ${
                      isMatched ? 'border-emerald-250 ring-1 ring-emerald-50/50' : 'border-neutral-200 opacity-90'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      
                      {/* Scheme Info */}
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-block rounded-md bg-neutral-100 px-2.5 py-0.5 text-[9px] font-black text-neutral-600 uppercase tracking-wider font-mono">
                            {scheme.ministry}
                          </span>
                          
                          {isMatched && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[9px] font-black text-emerald-800 uppercase tracking-wide">
                              <Sparkles className="h-3 w-3" /> Recommended For You
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-extrabold text-neutral-900">{scheme.title}</h3>
                        <p className="text-xs font-semibold text-neutral-800 flex items-start gap-1">
                          <span className="text-emerald-600 font-bold">Benefit:</span> 
                          <span>{scheme.benefit}</span>
                        </p>
                      </div>

                      {/* Direct action */}
                      <div className="shrink-0 flex items-center sm:items-end flex-row sm:flex-col gap-2">
                        {hasApplied ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100">
                            <Check className="h-4 w-4" /> Applied
                          </span>
                        ) : (
                          <button
                            onClick={() => handleCheckSchemeEligibility(scheme.id, scheme.title)}
                            disabled={checkingEligibilityId === scheme.id}
                            className="rounded-xl border border-neutral-200 px-4 py-2 text-xs font-extrabold text-neutral-800 hover:bg-neutral-50 transition-colors flex items-center gap-1.5"
                          >
                            {checkingEligibilityId === scheme.id ? (
                              <>
                                <RefreshCw className="h-3.5 w-3.5 animate-spin text-neutral-400" />
                                Checking...
                              </>
                            ) : (
                              'Check Eligibility'
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Expandable Eligibility / Requirements Box */}
                    <div className="mt-4 pt-3.5 border-t border-neutral-100 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="font-bold text-neutral-500 block uppercase text-[10px] tracking-wider">Eligibility Criteria</span>
                        <p className="text-neutral-700 font-medium mt-1 leading-relaxed">{scheme.eligibility}</p>
                      </div>
                      <div>
                        <span className="font-bold text-neutral-500 block uppercase text-[10px] tracking-wider">Required Documents</span>
                        <p className="text-neutral-700 font-medium mt-1 leading-relaxed">{scheme.docs}</p>
                      </div>
                    </div>

                    {/* Dynamic Simulated Eligibility Result */}
                    {eligibilityResult && eligibilityResult.id === scheme.id && (
                      <div className={`mt-4 rounded-xl p-4 text-xs border ${
                        eligibilityResult.eligible 
                          ? 'bg-emerald-50 border-emerald-150 text-emerald-800' 
                          : 'bg-amber-50 border-amber-150 text-amber-800'
                      }`}>
                        <div className="flex items-start gap-2.5">
                          {eligibilityResult.eligible ? (
                            <Check className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                          )}
                          <div className="space-y-1">
                            <p className="font-extrabold">{eligibilityResult.eligible ? 'You Are Eligible!' : 'More trades needed'}</p>
                            <p className="text-[11px] leading-relaxed opacity-90">{eligibilityResult.text}</p>
                            
                            {eligibilityResult.eligible && (
                              <div className="pt-2 flex items-center gap-2">
                                <button
                                  onClick={() => handleApplyScheme(scheme.id)}
                                  className="rounded-lg bg-emerald-600 px-3.5 py-1 text-white font-bold text-[11px] hover:bg-emerald-700 transition-colors"
                                >
                                  Instantly Apply (e-Shram Sync)
                                </button>
                                <a
                                  href={scheme.link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-bold text-neutral-700 hover:text-neutral-900 text-[11px] ml-2"
                                >
                                  Official Portal
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}

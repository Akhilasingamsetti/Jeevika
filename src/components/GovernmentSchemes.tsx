import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, ShieldCheck, ClipboardList, Info, ArrowRight, HelpCircle, Check, 
  Clock, AlertCircle, RefreshCw, Landmark, HeartHandshake, Eye
} from 'lucide-react';
import { GovScheme, User } from '../types';

interface GovernmentSchemesProps {
  currentUser: User;
  onRefreshData: () => void;
}

export default function GovernmentSchemes({ currentUser, onRefreshData }: GovernmentSchemesProps) {
  const [schemes, setSchemes] = useState<GovScheme[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedScheme, setSelectedScheme] = useState<GovScheme | null>(null);

  // Checker form states
  const [age, setAge] = useState('28');
  const [gender, setGender] = useState('female');
  const [income, setIncome] = useState('85000');
  const [isShg, setIsShg] = useState('yes');
  const [eligibleSchemes, setEligibleSchemes] = useState<GovScheme[]>([]);
  const [hasChecked, setHasChecked] = useState(false);

  // Application simulator states
  const [applications, setApplications] = useState<{ [schemeId: string]: 'Applied' | 'Verified' | 'Approved' }>({});
  const [showApplySuccess, setShowApplySuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchSchemes();
  }, []);

  const fetchSchemes = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/schemes');
      if (res.ok) {
        const data = await res.json();
        setSchemes(data);
        if (data.length > 0) setSelectedScheme(data[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const checkEligibility = (e: React.FormEvent) => {
    e.preventDefault();
    const ageVal = parseInt(age);
    const incVal = parseFloat(income);

    const matches = schemes.filter(sch => {
      // Simple eligibility logic based on scheme parameters
      if (sch.id === 'sch-1') {
        // PM-SYM: age 18-40, income < 1.8 Lakhs
        return ageVal >= 18 && ageVal <= 40 && incVal <= 180000;
      }
      if (sch.id === 'sch-2') {
        // PM SVANidhi: open to street vendors/micro enterprise, income < 3 Lakhs
        return incVal <= 300000;
      }
      if (sch.id === 'sch-3') {
        // PM-Kisan: open to farmers
        return true; // general matching
      }
      if (sch.id === 'sch-4') {
        // Lakhpati Didi: female & SHG member
        return gender === 'female' && isShg === 'yes';
      }
      return false;
    });

    setEligibleSchemes(matches);
    setHasChecked(true);
  };

  const handleApplyScheme = (schemeId: string) => {
    setApplications({
      ...applications,
      [schemeId]: 'Applied'
    });
    
    setShowApplySuccess(schemeId);
    setTimeout(() => {
      setShowApplySuccess(null);
    }, 4000);

    // Simulate approval timeline steps
    setTimeout(() => {
      setApplications(prev => ({ ...prev, [schemeId]: 'Verified' }));
    }, 8000);

    setTimeout(() => {
      setApplications(prev => ({ ...prev, [schemeId]: 'Approved' }));
      
      // If approved, trigger a direct pension/subsidy credit in wallet transactions as a mock reward!
      fetch('/api/wallet/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'credit',
          amount: 2000,
          title: `Govt Disbursement: Scheme Approved Benefit`,
          category: 'Scheme'
        })
      }).then(() => onRefreshData());

    }, 18000);
  };

  return (
    <div id="schemes-portal-root" className="space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-900 rounded-3xl p-6 text-white border border-indigo-800 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden text-center md:text-left">
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <HeartHandshake className="h-5 w-5 text-indigo-400" />
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Sarkari Yojana Finder</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">Direct Benefit Welfare Scheme Matcher</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Check your eligibility for national welfare pensions, micro-loans, and Direct Benefit Transfer (DBT) subventions. Apply instantly with digitized Aadhaar verifications.
          </p>
        </div>
        <div className="px-5 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-center backdrop-blur-md z-10 shrink-0">
          <ShieldCheck className="h-5 w-5 mx-auto text-emerald-400" />
          <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">DBT Verified</p>
          <p className="text-sm font-bold mt-0.5 text-emerald-400">100% Aadhaar Linked</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left column: Dynamic Eligibility Checker Form */}
        <div className="lg:col-span-1 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4 text-left">
          <h3 className="text-base font-bold text-slate-900">Check Scheme Eligibility</h3>
          <p className="text-xs text-slate-500">Input your household profile to scan all government department benefits automatically</p>

          <form onSubmit={checkEligibility} className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs text-slate-700">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Age (Years)</label>
                <input 
                  type="number" 
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  required
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Gender</label>
                <select 
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none text-slate-700"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-slate-700">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Annual Family Income</label>
                <input 
                  type="number" 
                  value={income}
                  onChange={(e) => setIncome(e.target.value)}
                  required
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Active SHG Member?</label>
                <select 
                  value={isShg}
                  onChange={(e) => setIsShg(e.target.value)}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl bg-slate-50 outline-none text-slate-700"
                >
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </div>
            </div>

            <button type="submit" className="w-full bg-slate-900 hover:bg-slate-800 text-white p-3 rounded-xl text-xs font-bold transition-all">
              Scan Matching Schemes
            </button>
          </form>

          {hasChecked && (
            <div className="pt-4 border-t border-slate-100 text-left space-y-3">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Matching Scheme Matches ({eligibleSchemes.length})</p>
              
              {eligibleSchemes.length === 0 ? (
                <p className="text-xs text-rose-600">No matching welfare schemes found for this exact demographic.</p>
              ) : (
                <div className="space-y-2">
                  {eligibleSchemes.map((sch) => (
                    <button 
                      key={sch.id}
                      onClick={() => setSelectedScheme(sch)}
                      className="w-full p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 flex justify-between items-center text-xs text-left"
                    >
                      <div className="space-y-0.5 leading-tight">
                        <p className="font-bold text-slate-800 line-clamp-1">{sch.name}</p>
                        <p className="text-[10px] text-slate-400">Department: {sch.department.split(' ')[0]}</p>
                      </div>
                      <Eye className="h-4 w-4 text-slate-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Center/Right Pane: Scheme specifications and Application timeline */}
        <div className="lg:col-span-2 space-y-6">
          {selectedScheme && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6 text-left">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase tracking-wider">{selectedScheme.department}</span>
                <h3 className="text-lg font-bold text-slate-950 mt-2">{selectedScheme.name}</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-100 text-xs">
                {/* Benefits & Eligibility */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-indigo-600 uppercase tracking-wider">Financial Benefit</p>
                    <p className="text-slate-800 font-bold">{selectedScheme.benefit}</p>
                  </div>
                  <div className="space-y-1 pt-2.5 border-t border-slate-200/60">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Target Demographic</p>
                    <p className="text-slate-600 font-medium">{selectedScheme.eligibility}</p>
                  </div>
                </div>

                {/* Documentation checklist */}
                <div className="space-y-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Required Verification Documents</p>
                  <div className="space-y-2">
                    {selectedScheme.requiredDocs.map((doc, idx) => (
                      <div key={idx} className="flex gap-2 items-center text-[11px] text-slate-700">
                        <Check className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>{doc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action and simulation timeline */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-slate-900">Direct Livelihood DBT Integration</p>
                  <p className="text-slate-500">Apply instantly using your verified Digital Passport</p>
                </div>

                {applications[selectedScheme.id] ? (
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-indigo-600 animate-ping"></div>
                    <span className="text-xs font-bold text-indigo-700">Application Status: {applications[selectedScheme.id]}</span>
                  </div>
                ) : (
                  <button 
                    onClick={() => handleApplyScheme(selectedScheme.id)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all active:scale-95 flex items-center gap-1"
                  >
                    Apply Now Online <ArrowRight className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Status Tracker visualizer */}
              {applications[selectedScheme.id] && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-4"
                >
                  <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Live Application Milestone Tracker</p>
                  
                  {showApplySuccess === selectedScheme.id && (
                    <p className="text-xs text-emerald-800 font-medium bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                      🎉 Application successfully routed to department blocks. Verification in progress...
                    </p>
                  )}

                  <div className="grid grid-cols-3 gap-2 relative">
                    {[
                      { title: 'Aadhaar Verified', status: 'Applied', desc: 'Secure KYC done' },
                      { title: 'Block Review', status: 'Verified', desc: 'Sarkari officer check' },
                      { title: 'Benefit Disbursed', status: 'Approved', desc: 'Credited directly' }
                    ].map((step, idx) => {
                      const activeState = applications[selectedScheme.id];
                      const isDone = activeState === 'Approved' || 
                        (activeState === 'Verified' && idx <= 1) || 
                        (activeState === 'Applied' && idx === 0);

                      return (
                        <div key={idx} className="text-center space-y-2 relative z-10">
                          <div className={`h-8 w-8 rounded-full flex items-center justify-center mx-auto border transition-all duration-300 ${
                            isDone 
                              ? 'bg-indigo-600 text-white border-indigo-600' 
                              : 'bg-white text-slate-300 border-slate-200'
                          }`}>
                            {isDone ? <Check className="h-4.5 w-4.5" /> : <Clock className="h-4 w-4" />}
                          </div>
                          <div className="space-y-0.5">
                            <p className="text-[11px] font-bold text-slate-800 leading-tight">{step.title}</p>
                            <p className="text-[9px] text-slate-400">{step.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

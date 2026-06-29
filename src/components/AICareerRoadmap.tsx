import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, Award, Briefcase, ChevronRight, TrendingUp, Sparkles, 
  BookOpen, Star, RefreshCw, Layers, ArrowUpRight, CheckCircle2 
} from 'lucide-react';
import { User } from '../types';

interface RoadmapStage {
  id: string;
  title: string;
  wageRange: string;
  status: 'completed' | 'current' | 'locked';
  description: string;
  requiredSkills: string[];
  recommendedCourse: string;
  expectedWageIncrease: string;
}

interface AICareerRoadmapProps {
  currentUser: User;
  onRefreshData?: () => void;
}

export default function AICareerRoadmap({ currentUser, onRefreshData }: AICareerRoadmapProps) {
  const [stages, setStages] = useState<RoadmapStage[]>([]);
  const [selectedStage, setSelectedStage] = useState<RoadmapStage | null>(null);
  const [aiTip, setAiTip] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);

  // Default roadmaps based on primary skills/trade
  useEffect(() => {
    generateRoadmap();
  }, [currentUser]);

  const generateRoadmap = () => {
    const isWorker = currentUser.role === 'worker';
    const primaryTrade = currentUser.skills && currentUser.skills.length > 0 ? currentUser.skills[0] : 'General Labor';

    let tradeStages: RoadmapStage[] = [];

    if (isWorker) {
      if (primaryTrade.toLowerCase().includes('plumb')) {
        tradeStages = [
          {
            id: 'stage-1',
            title: 'Apprentice Helper Plumber',
            wageRange: '₹300 - ₹450 / day',
            status: 'completed',
            description: 'Assisting senior plumbers, learning basic copper pipe fitting, joint soldering, and tool handling.',
            requiredSkills: ['Basic pipe fittings', 'Tool handling'],
            recommendedCourse: 'Introduction to Plumbing & Joint Repair',
            expectedWageIncrease: 'Base'
          },
          {
            id: 'stage-2',
            title: 'Certified Domestic Plumber',
            wageRange: '₹600 - ₹800 / day',
            status: 'current',
            description: 'Independent domestic pipeline leak repairs, PVC laying, bathroom installations, and emergency troubleshooting.',
            requiredSkills: ['PVC pipe joining', 'Faucet fitting', 'Sanitary installation'],
            recommendedCourse: 'Domestic Pipeline Management',
            expectedWageIncrease: '₹350/day increase'
          },
          {
            id: 'stage-3',
            title: 'Commercial HVAC & Plumbing Technician',
            wageRange: '₹950 - ₹1200 / day',
            status: 'locked',
            description: 'Advanced commercial blueprints reading, large-scale industrial sewage layups, and automatic booster pump alignments.',
            requiredSkills: ['Industrial drainage layouts', 'Booster pump wiring', 'PPR welding'],
            recommendedCourse: 'Advanced HVAC & Boiler Plumbing Systems',
            expectedWageIncrease: '₹400/day increase'
          },
          {
            id: 'stage-4',
            title: 'Registered Plumbing Sub-Contractor',
            wageRange: '₹2000 - ₹3500 / day',
            status: 'locked',
            description: 'Securing direct government building tenders, managing multiple apprentice teams, and material supply chains.',
            requiredSkills: ['Tender bidding', 'Livelihood ledger invoicing', 'Team management'],
            recommendedCourse: 'Micro-Contractor Business Skills',
            expectedWageIncrease: '₹2000+/day increase'
          }
        ];
      } else if (primaryTrade.toLowerCase().includes('farm') || primaryTrade.toLowerCase().includes('agricult')) {
        tradeStages = [
          {
            id: 'stage-1',
            title: 'Subsistence Farm Laborer',
            wageRange: '₹250 - ₹350 / day',
            status: 'completed',
            description: 'Manual sowing, weeding, and traditional harvesting under land-owner guidance.',
            requiredSkills: ['Manual weeding', 'Crop harvesting'],
            recommendedCourse: 'Introduction to Soil Tillage & Preparation',
            expectedWageIncrease: 'Base'
          },
          {
            id: 'stage-2',
            title: 'Precision Cash Crop Cultivator',
            wageRange: '₹500 - ₹700 / day equivalent',
            status: 'current',
            description: 'Utilizing organic compost fertilizers, high-yield seeds (HYVs), and soil moisture sensor kits to boost yields.',
            requiredSkills: ['Bio-fertilizer compounding', 'Seed scanning', 'Water conservation'],
            recommendedCourse: 'Cash Crop Quality & Fertilizer Calibration',
            expectedWageIncrease: '₹300/day increase'
          },
          {
            id: 'stage-3',
            title: 'APMC Market Trading & Contract Farmer',
            wageRange: '₹1000 - ₹1500 / day equivalent',
            status: 'locked',
            description: 'Direct corporate crop pre-sales, leveraging APMC daily price charts, and implementing food processing basics.',
            requiredSkills: ['Futures price evaluation', 'Organic farming certification', 'Food preservation'],
            recommendedCourse: 'Contract Farming Partnerships & Direct Markets',
            expectedWageIncrease: '₹800/day increase'
          },
          {
            id: 'stage-4',
            title: 'Agri-Tech FPO Entrepreneur (Farmer Producer Org)',
            wageRange: '₹2500 - ₹4000 / day equivalent',
            status: 'locked',
            description: 'Direct ownership of mini cold storage vaults, running custom hiring centers for tractors, and trading multi-ton yield bundles.',
            requiredSkills: ['Logistics management', 'Micro-cold storage setups', 'Bulk contract drafting'],
            recommendedCourse: 'Micro-Enterprise & Agri-Supply Chain Logistics',
            expectedWageIncrease: '₹2500+/day increase'
          }
        ];
      } else {
        // General Labor or other trade
        tradeStages = [
          {
            id: 'stage-1',
            title: 'Junior Livelihood Assistant',
            wageRange: '₹350 - ₹450 / day',
            status: 'completed',
            description: 'Entry-level work on projects, site cleanups, basic tool operations under supervisor instruction.',
            requiredSkills: ['Tool sorting', 'Physical handling'],
            recommendedCourse: 'Worksite Safety & Basic Manual Skills',
            expectedWageIncrease: 'Base'
          },
          {
            id: 'stage-2',
            title: 'Accredited Multi-Trade Specialist',
            wageRange: '₹600 - ₹800 / day',
            status: 'current',
            description: 'Skilled worker specializing in primary trade (Masonry, Carpentry, Electrical) with recognized state certifications.',
            requiredSkills: ['Finishing operations', 'Basic masonry', 'Conduit routing'],
            recommendedCourse: 'Domestic Multi-Trade Masterclass',
            expectedWageIncrease: '₹300/day increase'
          },
          {
            id: 'stage-3',
            title: 'Site Foreman & Work Supervisor',
            wageRange: '₹1100 - ₹1500 / day',
            status: 'locked',
            description: 'Directing daily laborers, interpreting architectural drawings, material cost estimating, and quality assurance.',
            requiredSkills: ['Architectural drawing review', 'Material planning', 'Labor supervision'],
            recommendedCourse: 'Construction Site Management & Estimating',
            expectedWageIncrease: '₹700/day increase'
          },
          {
            id: 'stage-4',
            title: 'Registered Independent Micro-Entrepreneur',
            wageRange: '₹2500 - ₹5000 / day',
            status: 'locked',
            description: 'Running own service team, sending direct invoices, accepting digital wages, and expanding to public sector contracts.',
            requiredSkills: ['GST registration', 'Sub-contract invoicing', 'Micro-credit leverage'],
            recommendedCourse: 'Business Registration & Digital Lead Generation',
            expectedWageIncrease: '₹3000+/day increase'
          }
        ];
      }
    } else {
      // Employer / Builder Roadmap
      tradeStages = [
        {
          id: 'stage-1',
          title: 'Local Residential Contractor',
          wageRange: '₹5k - ₹15k / project margin',
          status: 'completed',
          description: 'Hiring 2-5 local workers for small home improvements, painting, or tiling jobs.',
          requiredSkills: ['Direct laborer hiring', 'Wage distribution'],
          recommendedCourse: 'Fair Wages & Workplace Safety',
          expectedWageIncrease: 'Base'
        },
        {
          id: 'stage-2',
          title: 'Registered Construction Builder',
          wageRange: '₹50k - ₹1.5L / month profit',
          status: 'current',
          description: 'Managing medium-sized residential projects, hiring up to 15-20 workers with digital contracts and verified credentials.',
          requiredSkills: ['Digital wage compliance', 'Aadhaar validation', 'Worker safety training'],
          recommendedCourse: 'NSDC Compliant Contractor Certificate',
          expectedWageIncrease: 'Premium Trust Badge'
        },
        {
          id: 'stage-3',
          title: 'Government Class-D Sub-Contractor',
          wageRange: '₹2L - ₹5L / project margin',
          status: 'locked',
          description: 'Bidding on block-level public contracts (roads, drains, municipal schools), strict wage matching, and safety audits.',
          requiredSkills: ['Public tender submission', 'EPF/ESIC management', 'Safety audit compliance'],
          recommendedCourse: 'Municipal Contracts & Wage Ledger Compliance',
          expectedWageIncrease: 'A-Class Registry Match'
        }
      ];
    }

    setStages(tradeStages);
    setSelectedStage(tradeStages.find(s => s.status === 'current') || tradeStages[0]);
    getAILivelihoodAdvice(primaryTrade, tradeStages.find(s => s.status === 'current')?.title || '');
  };

  const getAILivelihoodAdvice = async (trade: string, targetRole: string) => {
    setIsGenerating(true);
    setAiTip('Analyzing your profile, completed courses, and local wage indexes...');
    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `You are Jeevika's premium AI career path advisor. Give a brief, high-impact, motivational advice (under 100 words) in English with dual Hindi/Bengali/Telugu keywords for a ${currentUser.role} with current primary skill/trade: '${trade}'. They are currently working to reach: '${targetRole}'. Focus on specific, high-wage growth actions (e.g. upskilling, opening a digital wallet, taking certified courses) and suggest the exact course path. Make it dignified, highly supportive, and professional.`
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAiTip(data.reply || data.text);
      } else {
        setAiTip(`Namaste Ramesh! Your next step is to complete the Domestic Pipeline Management course. This certification will unlock ₹150/hour jobs nearby, elevating your daily wage by 40%. Start studying the interactive lessons today!`);
      }
    } catch (e) {
      setAiTip(`Namaste! Upgrading your skills with accredited certificates is the fastest pathway to premium wages. Complete your current target course to stand out to verified contractors and earn the Gold Trust Badge.`);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div id="ai-roadmap-root" className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
      {/* Left Column: Interactive Career Path Steps */}
      <div className="lg:col-span-1 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-5">
        <div>
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Compass className="h-5 w-5 text-blue-600 animate-spin-slow" />
            AI Career Roadmap
          </h3>
          <p className="text-xs text-slate-500">Your personalized step-by-step ladder to higher earnings</p>
        </div>

        {/* Timeline ladder */}
        <div className="relative pl-6 space-y-6">
          {/* Vertical connecting line */}
          <div className="absolute top-3 bottom-3 left-2.5 w-0.5 bg-slate-100"></div>

          {stages.map((stage, idx) => {
            const isCurrent = stage.status === 'current';
            const isCompleted = stage.status === 'completed';
            const isSelected = selectedStage?.id === stage.id;

            return (
              <div 
                key={stage.id}
                onClick={() => setSelectedStage(stage)}
                className={`relative group cursor-pointer transition-all duration-200`}
              >
                {/* Milestone Node Badge */}
                <span className={`absolute -left-6 top-1 h-5.5 w-5.5 rounded-full flex items-center justify-center text-[10px] font-mono font-bold border-2 transition-all ${
                  isCompleted 
                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm'
                    : isCurrent
                      ? 'bg-blue-600 border-blue-600 text-white animate-pulse ring-4 ring-blue-50'
                      : 'bg-white border-slate-200 text-slate-400 group-hover:border-slate-400'
                }`}>
                  {isCompleted ? '✓' : idx + 1}
                </span>

                <div className={`p-3 rounded-2xl border transition-all ${
                  isSelected 
                    ? 'bg-blue-50/50 border-blue-500/80 shadow-xs' 
                    : 'bg-slate-50 border-slate-100 hover:bg-slate-100/50'
                }`}>
                  <div className="flex justify-between items-start">
                    <h4 className={`text-xs font-bold leading-tight ${isCompleted ? 'text-slate-500 line-through' : 'text-slate-800'}`}>
                      {stage.title}
                    </h4>
                    {isCurrent && (
                      <span className="text-[8px] font-black uppercase bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded tracking-wide">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                    <span>{stage.wageRange}</span>
                    <span className="text-blue-600 font-bold">{stage.expectedWageIncrease}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Active Milestone Details and AI Recommendations */}
      <div className="lg:col-span-2 space-y-6">
        {selectedStage && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6">
            <div className="flex justify-between items-start flex-wrap gap-4">
              <div className="space-y-1">
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider ${
                  selectedStage.status === 'completed' 
                    ? 'bg-emerald-100 text-emerald-800'
                    : selectedStage.status === 'current'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-slate-100 text-slate-700'
                }`}>
                  {selectedStage.status.toUpperCase()} LEVEL
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-2">{selectedStage.title}</h3>
                <p className="text-xs text-slate-500">Projected Earning bracket: <strong className="text-slate-700">{selectedStage.wageRange}</strong></p>
              </div>

              {selectedStage.status === 'current' && (
                <div className="flex items-center gap-1 bg-amber-50 text-amber-800 border border-amber-100 rounded-2xl px-3.5 py-1.5 text-xs font-bold shrink-0 animate-pulse">
                  <TrendingUp className="h-4 w-4 text-amber-600" />
                  Target Level
                </div>
              )}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {selectedStage.description}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Key Skills to Master</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedStage.requiredSkills.map((skill, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-3 py-1 bg-neutral-100 hover:bg-neutral-150 border border-neutral-200/60 rounded-xl text-xs font-semibold text-neutral-800">
                      <Award className="h-3 w-3 text-blue-500" />
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Recommended Learning Path</h4>
                <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-2xl flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 shrink-0">
                      <BookOpen className="h-4.5 w-4.5" />
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-bold text-slate-800 line-clamp-1">{selectedStage.recommendedCourse}</p>
                      <p className="text-[9px] text-slate-400">NSDC Certified Course</p>
                    </div>
                  </div>
                  {selectedStage.status === 'locked' ? (
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 bg-slate-100 px-2.5 py-1 rounded-lg">Locked</span>
                  ) : selectedStage.status === 'completed' ? (
                    <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5 uppercase tracking-wider shrink-0 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-lg">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Done
                    </span>
                  ) : (
                    <span className="text-[10px] font-black text-blue-600 hover:text-blue-800 flex items-center gap-0.5 uppercase tracking-wider shrink-0 bg-blue-100/50 px-2 py-0.5 rounded-lg cursor-pointer">
                      Study <ChevronRight className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Real-time AI Career Coach Section with dynamic Gemini Prompt */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-6 rounded-3xl border border-slate-800 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl -ml-16 -mb-16"></div>

          <div className="relative space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-400 animate-pulse" />
                <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Jeevika AI Career Coach</span>
              </div>
              <button 
                onClick={() => getAILivelihoodAdvice(currentUser.skills && currentUser.skills.length > 0 ? currentUser.skills[0] : 'General Labor', selectedStage?.title || '')}
                disabled={isGenerating}
                className="p-2 hover:bg-white/10 rounded-xl transition-all border border-white/5 active:scale-95 text-slate-300 hover:text-white"
                title="Refresh guidance"
              >
                <RefreshCw className={`h-4 w-4 ${isGenerating ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-slate-200 leading-relaxed font-sans italic">
                "{aiTip}"
              </p>
              <div className="flex items-center gap-2 pt-1 text-[10px] text-slate-400 font-mono">
                <span>Model: gemini-3.5-flash</span>
                <span>•</span>
                <span>Optimized for Livelihoods</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

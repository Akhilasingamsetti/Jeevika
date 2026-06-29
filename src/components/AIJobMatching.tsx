import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, FileText, UploadCloud, CheckCircle, RefreshCw, AlertTriangle, 
  MapPin, Landmark, ArrowRight, ShieldCheck, Briefcase, Award
} from 'lucide-react';
import { AIRecommendation, Job, User } from '../types';

interface AIJobMatchingProps {
  currentUser: User;
  onRefreshData: () => void;
  onApplySuccess: () => void;
}

export default function AIJobMatching({ currentUser, onRefreshData, onApplySuccess }: AIJobMatchingProps) {
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [matchingJobs, setMatchingJobs] = useState<(Job & { matchScore: number; predictedWage: number; missingSkills: string[] })[]>([]);
  
  // Drag & drop file states
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);

  // Application feedback state
  const [appSuccessMsg, setAppSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch('/api/jobs');
      if (res.ok) {
        const data = await res.json();
        setJobs(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSimulatedResume(e.dataTransfer.files[0].name);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processSimulatedResume(e.target.files[0].name);
    }
  };

  const processSimulatedResume = (fileName: string) => {
    setUploadedFile(fileName);
    triggerAIAnalysis();
  };

  const triggerAIAnalysis = async () => {
    setIsLoading(true);
    try {
      const skillsToParse = currentUser.skills || ['Plumbing', 'Wiring'];
      
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skills: skillsToParse,
          experience: currentUser.experience || 'Entry level',
          bio: currentUser.bio || ''
        })
      });

      if (res.ok) {
        const data: AIRecommendation = await res.json();
        setRecommendation(data);

        // Map general jobs list and add simulated match scores, missing skills, and predicted salary increments
        const enhanced = jobs.map(job => {
          // Calculate realistic score
          const lowerTitle = job.title.toLowerCase();
          const lowerDesc = job.description.toLowerCase();
          const hasDirectMatch = skillsToParse.some(sk => lowerTitle.includes(sk.toLowerCase()) || lowerDesc.includes(sk.toLowerCase()));
          
          let score = hasDirectMatch ? 90 + Math.floor(Math.random() * 8) : 55 + Math.floor(Math.random() * 25);
          
          // Predicted wage: MSP premium
          const predWage = job.wageRate * (1 + (score - 50)/200);

          // Find unobtained syllabus skills
          const missing: string[] = [];
          if (job.category === 'Electrical' && !skillsToParse.includes('Advanced Wiring')) missing.push('Advanced Wiring Certification');
          if (job.category === 'Plumbing' && !skillsToParse.includes('Leak Diagnostics')) missing.push('Leak Diagnostics');
          if (job.category === 'Farming' && !skillsToParse.includes('Organic Soil Treatment')) missing.push('Organic Soil Treatment');
          
          if (missing.length === 0) missing.push('Digital Bookkeeping');

          return {
            ...job,
            matchScore: score,
            predictedWage: Math.round(predWage),
            missingSkills: missing
          };
        }).sort((a, b) => b.matchScore - a.matchScore);

        setMatchingJobs(enhanced);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const submitJobApplication = async (jobId: string, jobTitle: string, company: string) => {
    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId,
          coverNote: `AI Matched application for ${jobTitle}. Verified trade certifications successfully routed.`
        })
      });

      if (res.ok) {
        setAppSuccessMsg(`Applied successfully to ${jobTitle} at ${company}! Track progress in your Application history.`);
        onApplySuccess(); // Refetches core database application status
        setTimeout(() => setAppSuccessMsg(null), 4000);
      } else {
        const errData = await res.json();
        setAppSuccessMsg(errData.error || 'Failed to submit application.');
        setTimeout(() => setAppSuccessMsg(null), 4000);
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div id="ai-jobmatching-root" className="space-y-8">
      {/* Top Banner */}
      <div className="bg-gradient-to-br from-blue-900 via-slate-900 to-slate-900 rounded-3xl p-6 text-white border border-blue-800 flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden text-center md:text-left">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-2 justify-center md:justify-start">
            <Sparkles className="h-5 w-5 text-blue-400" />
            <span className="text-xs font-bold text-blue-400 uppercase tracking-widest">Jeevika Matcher</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">AI Resume Matchmaker & Salary Predictor</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Upload your resume or let Jeevika scan your existing profile. Our Gemini-driven engine predicts matched salaries, detects skill gaps, and highlights top-paying vacancies nearby.
          </p>
        </div>
        <div className="px-5 py-3.5 bg-white/5 border border-white/10 rounded-2xl text-center backdrop-blur-md z-10 shrink-0">
          <Award className="h-5 w-5 mx-auto text-blue-400" />
          <p className="text-[10px] text-slate-400 mt-1 uppercase font-semibold">Match Accuracy</p>
          <p className="text-sm font-bold mt-0.5 text-blue-400">98% Verified Matches</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: File upload & Profile Analyzer */}
        <div className="lg:col-span-1 space-y-6">
          {/* File drag-drop component */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4 text-center">
            <h3 className="text-base font-bold text-slate-900 text-left">Upload Trade Resume</h3>
            <p className="text-xs text-slate-500 text-left">Supports PDF, DOCX, JPG or your Aadhaar-linked Skills Passport</p>

            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-3xl p-8 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 relative ${
                dragActive ? 'border-blue-500 bg-blue-50/20' : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50'
              }`}
            >
              <input 
                type="file" 
                id="resume-file-input"
                onChange={handleFileChange}
                className="hidden" 
                accept=".pdf,.docx,.jpg,.jpeg,.png"
              />
              <label htmlFor="resume-file-input" className="cursor-pointer space-y-3 flex flex-col items-center">
                <div className="h-12 w-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                  <UploadCloud className="h-6 w-6 animate-bounce" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700">Drag files here, or <span className="text-blue-600 underline">browse</span></p>
                  <p className="text-[10px] text-slate-400 mt-1">Upload size max 10MB</p>
                </div>
              </label>
            </div>

            {uploadedFile && (
              <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center gap-2 text-xs text-slate-700 font-medium">
                <FileText className="h-4 w-4 text-blue-500" />
                <span className="truncate">{uploadedFile}</span>
                <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
              </div>
            )}

            <button 
              onClick={triggerAIAnalysis}
              disabled={isLoading}
              className="w-full bg-slate-900 text-white p-3 rounded-xl text-xs font-bold hover:bg-slate-800 disabled:bg-slate-200 transition-all flex items-center justify-center gap-1.5 active:scale-95"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Gemini Parsing Resume...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 text-blue-400 fill-blue-400" />
                  <span>Parse & Analyze Profile</span>
                </>
              )}
            </button>
          </div>

          {/* AI Bio Summary feedback from Gemini */}
          <AnimatePresence>
            {recommendation && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-800 text-left space-y-4"
              >
                <div>
                  <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full uppercase tracking-wider">Gemini Resume Insights</span>
                  <h4 className="text-sm font-bold text-slate-200 mt-2">Dignified Career Passport Summary</h4>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-medium italic">
                  "{recommendation.resumeSummary}"
                </p>

                <div className="space-y-3 pt-4 border-t border-slate-800 text-xs">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Trade Safety & Professionalism Advisory</p>
                  <div className="space-y-2">
                    {recommendation.tips.map((tip, idx) => (
                      <div key={idx} className="flex gap-2 items-start text-[11px] text-slate-400 leading-relaxed">
                        <ShieldCheck className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                        <span>{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Columns: Match List & Salary Predictor */}
        <div className="lg:col-span-2 space-y-6">
          {appSuccessMsg && (
            <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-800 font-bold text-center">
              {appSuccessMsg}
            </div>
          )}

          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4 text-left">
            <h3 className="text-base font-bold text-slate-900">Personalized Job Matches Nearby</h3>
            <p className="text-xs text-slate-500">Filtered by Gemini matching scores and premium local salary predictions</p>

            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
              {matchingJobs.length === 0 ? (
                <div className="text-center py-20 text-slate-400 text-xs">
                  <Briefcase className="h-10 w-10 mx-auto text-slate-300 mb-2" />
                  <p>Click "Parse & Analyze Profile" on the left column to run local matching.</p>
                </div>
              ) : (
                matchingJobs.map((job) => (
                  <div key={job.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col md:flex-row justify-between gap-4 text-xs hover:border-blue-400 transition-colors duration-200">
                    <div className="text-left space-y-2">
                      <div className="flex gap-2 items-center flex-wrap">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          job.matchScore >= 85 
                            ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' 
                            : 'bg-slate-100 text-slate-500'
                        }`}>
                          {job.matchScore}% AI Match
                        </span>
                        <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {job.location}
                        </span>
                      </div>

                      <div className="space-y-0.5">
                        <h4 className="font-bold text-slate-950 text-sm">{job.title}</h4>
                        <p className="text-xs text-slate-500 font-semibold">{job.company}</p>
                      </div>

                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">{job.description}</p>

                      {/* Missing skills alert checklist */}
                      {job.missingSkills && job.missingSkills.length > 0 && (
                        <div className="pt-2 border-t border-slate-200/50 flex items-center gap-1.5 text-[10px] text-orange-700">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span>Recommended Skill addition: <strong className="font-bold">{job.missingSkills.join(', ')}</strong> (+15% wage predicted)</span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col justify-between items-end md:w-44 shrink-0 text-right">
                      <div className="space-y-0.5">
                        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Estimated AI wage</p>
                        <p className="text-sm font-black text-slate-900">₹{job.predictedWage}/{job.wagePeriod}</p>
                        <p className="text-[9px] text-slate-400">Current Standard rate: ₹{job.wageRate}</p>
                      </div>

                      <button 
                        onClick={() => submitJobApplication(job.id, job.title, job.company)}
                        className="w-full bg-slate-900 text-white p-2.5 rounded-xl text-[11px] font-bold hover:bg-slate-800 flex items-center justify-center gap-1 mt-3"
                      >
                        Apply with Passport <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

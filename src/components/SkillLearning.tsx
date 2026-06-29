import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, Play, CheckCircle2, RefreshCw, Trophy, Flame, 
  ChevronRight, BookOpen, Download, HelpCircle, HeartPulse
} from 'lucide-react';
import { Course, User } from '../types';

interface SkillLearningProps {
  currentUser: User;
  onRefreshData: () => void;
}

export default function SkillLearning({ currentUser, onRefreshData }: SkillLearningProps) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  
  // Lesson Player
  const [isPlaying, setIsPlaying] = useState(false);
  const [simulatedProgress, setSimulatedProgress] = useState(0);

  // Streak State
  const [streak, setStreak] = useState(4); // 4 days streak mock

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/learning/courses');
      if (res.ok) {
        const data = await res.json();
        setCourses(data);
        if (data.length > 0) setSelectedCourse(data[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const startSimulatedLesson = () => {
    if (!selectedCourse) return;
    setIsPlaying(true);
    setSimulatedProgress(0);

    const interval = setInterval(() => {
      setSimulatedProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          completeCourse();
          return 100;
        }
        return prev + 10;
      });
    }, 400); // quick simulation
  };

  const completeCourse = () => {
    if (!selectedCourse) return;
    
    // Update courses list locally
    setCourses(courses.map(c => 
      c.id === selectedCourse.id 
        ? { ...c, progress: 100, completed: true, certificateUrl: 'https://images.unsplash.com/photo-1589330694653-ded6df03f754?w=600&h=400&fit=crop' } 
        : c
    ));

    setSelectedCourse({
      ...selectedCourse,
      progress: 100,
      completed: true,
      certificateUrl: 'https://images.unsplash.com/photo-1589330694653-ded6df03f754?w=600&h=400&fit=crop'
    });

    setIsPlaying(false);
    setStreak(streak + 1); // bump daily learning streak!

    // Auto-update user skills on backend if it corresponds to a course
    // e.g. "Digital Bookkeeping" -> add to user skills
    let skillToAdd = '';
    if (selectedCourse.title.includes('Bookkeeping')) skillToAdd = 'Digital Bookkeeping';
    if (selectedCourse.title.includes('Wiring')) skillToAdd = 'Advanced Wiring';
    if (selectedCourse.title.includes('Fertilizer')) skillToAdd = 'Organic Farming';

    if (skillToAdd && !currentUser.skills?.includes(skillToAdd)) {
      fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skills: [...(currentUser.skills || []), skillToAdd]
        })
      }).then(() => onRefreshData());
    }
  };

  return (
    <div id="learning-portal-root" className="space-y-8">
      {/* Top Streak Block */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 p-6 rounded-3xl border border-slate-800 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-xl relative overflow-hidden text-center md:text-left">
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl"></div>
        <div className="space-y-2 z-10">
          <div className="flex items-center gap-1.5 justify-center md:justify-start">
            <Trophy className="h-5 w-5 text-amber-400" />
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Jeevika Skill Academy</span>
          </div>
          <h2 className="text-2xl font-black tracking-tight">Learn Skills. Claim Certified Livelihoods.</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Upgrade your skills for free, claim accredited certificates from NSDC & Skill India, and automatically unlock higher wage opportunities and fast-tracked employer hiring.
          </p>
        </div>

        {/* Learning Streak Counter */}
        <div className="flex items-center gap-4 bg-white/5 border border-white/10 px-6 py-4 rounded-3xl backdrop-blur-md z-10 shrink-0">
          <div className="h-12 w-12 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center animate-bounce">
            <Flame className="h-7 w-7 fill-orange-500 text-orange-500" />
          </div>
          <div className="text-left">
            <p className="text-sm font-black text-white">{streak} Days Streak!</p>
            <p className="text-[10px] text-slate-400">Keep learning daily to earn 5% bonus wage matching!</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Course Catalog */}
        <div className="lg:col-span-1 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-4 text-left">
          <h3 className="text-base font-bold text-slate-900">Your Livelihood Courses</h3>
          
          <div className="space-y-3">
            {courses.map((course) => (
              <button 
                key={course.id}
                onClick={() => { setSelectedCourse(course); setIsPlaying(false); }}
                className={`w-full p-4 rounded-2xl border text-left space-y-2.5 transition-all ${
                  selectedCourse?.id === course.id 
                    ? 'bg-blue-50/50 border-blue-500 shadow-sm' 
                    : 'bg-slate-50 border-slate-100 hover:bg-slate-100/60'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-bold px-1.5 py-0.5 bg-slate-200/60 text-slate-500 rounded uppercase tracking-wide">{course.category}</span>
                    <span className="text-[9px] font-semibold text-slate-400">{course.duration}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{course.title}</h4>
                  <p className="text-[9px] text-slate-400">Accredited by: {course.provider}</p>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] text-slate-500">
                    <span>Progress</span>
                    <strong>{course.progress}%</strong>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${course.progress}%` }}></div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Active Course Player and Details */}
        <div className="lg:col-span-2">
          {selectedCourse && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm space-y-6 text-left">
              <div className="flex justify-between items-start gap-4 flex-wrap">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wider">Skill Certification</span>
                  <h3 className="text-lg font-bold text-slate-950 mt-2">{selectedCourse.title}</h3>
                  <p className="text-xs text-slate-500">Provided by: <strong className="text-slate-700">{selectedCourse.provider}</strong> • Rated {selectedCourse.rating}/5.0</p>
                </div>

                {selectedCourse.completed && (
                  <button 
                    onClick={() => alert(`Certificate successfully generated for ${currentUser.name}! Simulated PDF download active.`)}
                    className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 shadow-md"
                  >
                    <Download className="h-4 w-4" /> Download Skill Certificate
                  </button>
                )}
              </div>

              {/* Player Simulator */}
              {selectedCourse.completed ? (
                <div className="p-8 bg-emerald-50 border border-emerald-100 rounded-3xl text-center space-y-3 flex flex-col items-center justify-center">
                  <div className="h-14 w-14 rounded-full bg-emerald-500 text-white flex items-center justify-center animate-bounce">
                    <Award className="h-8 w-8" />
                  </div>
                  <h4 className="text-base font-black text-slate-900">Course Complete & Accredited!</h4>
                  <p className="text-xs text-slate-600 max-w-sm">
                    Amazing job! You have fully completed the certification lessons. This credential has been automatically written to your <strong>Jeevika Digital Passport</strong>.
                  </p>
                </div>
              ) : isPlaying ? (
                <div className="p-8 bg-slate-900 text-white rounded-3xl text-center space-y-4 flex flex-col items-center justify-center relative overflow-hidden border border-slate-800">
                  <div className="absolute inset-0 bg-blue-600/10 blur-3xl rounded-full"></div>
                  
                  <div className="h-12 w-12 rounded-full border-4 border-t-blue-500 border-slate-700 animate-spin flex items-center justify-center z-10">
                    <BookOpen className="h-5 w-5 text-blue-400 animate-pulse" />
                  </div>
                  <div className="space-y-1 z-10">
                    <h4 className="text-sm font-bold text-slate-100">Simulating Interactive Lesson Stream...</h4>
                    <p className="text-xs text-slate-400">Please pay close attention. An automated quiz will follow.</p>
                  </div>

                  <div className="w-full max-w-xs space-y-1 z-10">
                    <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                      <span>Buffering</span>
                      <span>{simulatedProgress}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 transition-all duration-300" style={{ width: `${simulatedProgress}%` }}></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div 
                  onClick={startSimulatedLesson}
                  className="p-12 bg-slate-50 border border-slate-100 hover:border-blue-300 rounded-3xl text-center space-y-4 flex flex-col items-center justify-center cursor-pointer group transition-all duration-200"
                >
                  <div className="h-14 w-14 rounded-full bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center group-hover:scale-115 transition-transform duration-200 shadow-md">
                    <Play className="h-6 w-6 fill-white text-white ml-0.5" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition-colors">Resume Lesson Study</h4>
                    <p className="text-[11px] text-slate-400">Click to start the interactive mobile video curriculum</p>
                  </div>
                </div>
              )}

              {/* Lesson outline */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-widest">Interactive Curriculum Syllabus</h4>
                <div className="space-y-2">
                  {[
                    { title: 'Syllabus Introduction & Occupational Safety standards', completed: true },
                    { title: 'Essential Core Equipment and Technical Layout designs', completed: selectedCourse.completed || selectedCourse.progress >= 50 },
                    { title: 'Troubleshooting common real-world on-site blockages or wire faults', completed: selectedCourse.completed },
                    { title: 'Final accredited Livelihood assessment and certificate unlock', completed: selectedCourse.completed }
                  ].map((lesson, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                      <div className="flex items-center gap-2 text-left">
                        <span className="font-mono text-[10px] text-slate-400">0{idx + 1}</span>
                        <p className={`font-medium ${lesson.completed ? 'text-slate-800' : 'text-slate-400'}`}>{lesson.title}</p>
                      </div>
                      {lesson.completed ? (
                        <CheckCircle2 className="h-4.5 w-4.5 text-emerald-500 shrink-0" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-slate-300 shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

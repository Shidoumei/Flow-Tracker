import React, { useMemo } from 'react';
import { Subject, PaperProgress, PaperStatus } from '../types';
import { calculateGrade } from '../utils/grades';

interface DashboardProps {
  subjects: Subject[];
  progress: PaperProgress[];
  onSelectSubject: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ subjects, progress, onSelectSubject }) => {
  const completed = progress.filter(p => p.status === PaperStatus.COMPLETED).length;
  const inProgress = progress.filter(p => p.status === PaperStatus.IN_PROGRESS).length;
  
  const avgScore = useMemo(() => {
    const completedPapers = progress.filter(p => p.status === PaperStatus.COMPLETED && p.score !== undefined);
    if (completedPapers.length === 0) return 0;
    const total = completedPapers.reduce((acc, curr) => acc + (curr.score || 0), 0);
    return Math.round(total / completedPapers.length);
  }, [progress]);

  const currentGrade = calculateGrade(avgScore);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Completed" value={completed} icon="fa-check-circle" color="text-emerald-500" />
        <StatCard title="In Progress" value={inProgress} icon="fa-spinner" color="text-amber-500" />
        <StatCard 
          title="Avg Score" 
          value={`${avgScore}%`} 
          icon="fa-bullseye" 
          color="text-blue-600" 
          subValue={`Grade ${currentGrade}`}
        />
        <StatCard title="Subjects" value={subjects.length} icon="fa-book" color="text-slate-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Subject Progress */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm p-10 transition-all">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">Your Curriculum</h3>
            <button className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-gold hover:underline">View All</button>
          </div>
          
          <div className="space-y-4">
            {subjects.length === 0 ? (
              <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/50 rounded-[2.5rem] border border-dashed border-slate-200 dark:border-slate-700 transition-colors">
                <p className="text-slate-400 dark:text-slate-500 font-medium italic">No subjects added yet. Visit "Manage Subjects" to begin.</p>
              </div>
            ) : (
              subjects.map(subject => {
                const subjectProgress = progress.filter(p => p.subjectId === subject.id && p.status === PaperStatus.COMPLETED).length;
                const totalPapers = subject.papers.length || 20;
                const percentage = Math.round((subjectProgress / totalPapers) * 100) || 0;
                
                return (
                  <div 
                    key={subject.id} 
                    className="p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 hover:border-blue-200 dark:hover:border-gold/30 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all cursor-pointer group relative overflow-hidden shadow-sm hover:shadow-md"
                    onClick={() => onSelectSubject(subject.id)}
                  >
                    <div className="flex justify-between items-start mb-5 relative z-10">
                      <div>
                        <h4 className="text-lg font-black text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-gold transition-colors">{subject.name}</h4>
                        <p className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1.5">{subject.code} • Target: {subject.targetGrade || 'A'}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-base font-black text-slate-800 dark:text-slate-200">{percentage}%</span>
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-tighter mt-1">{subjectProgress} Papers</p>
                      </div>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden relative z-10">
                      <div 
                        className="bg-blue-600 dark:bg-gold h-full transition-all duration-1000 ease-out rounded-full" 
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* AI Insight Sidebar - Elegant Overhaul */}
        <div className="ai-hub-premium bg-slate-900 dark:bg-transparent rounded-[3rem] shadow-2xl p-10 text-white dark:text-slate-100 relative overflow-hidden transition-all group hover:scale-[1.01] border dark:border-gold/20">
          {/* Subtle Ambient Glow */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/10 dark:bg-gold/10 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/10 dark:bg-gold/5 rounded-full blur-[80px] pointer-events-none"></div>

          <div className="relative z-10 h-full flex flex-col">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-14 h-14 rounded-2xl bg-white/5 dark:bg-gold/10 backdrop-blur-md flex items-center justify-center border border-white/10 dark:border-gold/20 shadow-lg">
                <i className="fas fa-bolt text-blue-400 dark:text-gold text-xl"></i>
              </div>
              <div>
                <h3 className="font-black text-xl tracking-tight uppercase leading-none">AI Study Hub</h3>
                <p className="text-[10px] font-black text-blue-400 dark:text-gold uppercase tracking-[0.2em] mt-1.5">v3.0 Analysis</p>
              </div>
            </div>

            <p className="text-slate-300 dark:text-slate-400 text-sm leading-relaxed mb-10 font-medium italic opacity-90">
              {completed > 0 
                ? "Your cognitive data patterns are evolving. I've detected a trend of 'Misread Questions' in your recent Physics sessions. Let's calibrate your focus."
                : "Your digital study journey begins here. Log your first paper to unlock high-fidelity performance analytics and personalized recovery paths."}
            </p>

            <div className="mt-auto">
              <button className="w-full bg-white dark:bg-gold text-slate-900 dark:text-black py-5 rounded-2xl font-black hover:bg-slate-100 dark:hover:bg-gold-light transition-all text-xs uppercase tracking-widest shadow-xl active:scale-[0.98]">
                Explore Deep Insights
              </button>
              
              <div className="mt-10 pt-10 border-t border-white/5 dark:border-gold/10">
                <p className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-6 text-center">Learning Momentum Index</p>
                <div className="flex justify-center gap-3">
                   {[1,2,3,4,5,6].map(i => (
                     <div 
                      key={i} 
                      className={`w-3 h-10 rounded-full transition-all duration-700 ${
                        i <= completed 
                        ? 'bg-blue-400 dark:bg-gold shadow-[0_0_15px_rgba(212,175,55,0.3)]' 
                        : 'bg-white/10 dark:bg-white/5'
                      }`}
                     ></div>
                   ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, subValue }: { title: string, value: string | number, icon: string, color: string, subValue?: string }) => (
  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm transition-all group hover:shadow-xl hover:-translate-y-1">
    <div className="flex items-center gap-6">
      <div className={`w-16 h-16 rounded-[1.5rem] bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-3xl ${color} shadow-inner transition-colors group-hover:scale-105`}>
        <i className={`fas ${icon}`}></i>
      </div>
      <div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest mb-1.5">{title}</p>
        <p className="text-3xl font-black text-slate-800 dark:text-slate-100 leading-none">{value}</p>
        {subValue && <p className="text-[10px] font-black text-blue-600 dark:text-gold mt-2 uppercase tracking-widest">{subValue}</p>}
      </div>
    </div>
  </div>
);

export default Dashboard;
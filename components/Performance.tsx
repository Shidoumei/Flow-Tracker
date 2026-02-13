import React, { useState, useMemo } from 'react';
import { Subject, PaperProgress, PaperStatus, TopicalProgress } from '../types';

interface PerformanceProps {
  subjects: Subject[];
  progress: PaperProgress[];
  topicalProgress: TopicalProgress[];
}

interface ComponentStat {
  scores: number[];
  times: number[];
  best: number;
  lowest: number;
}

const Performance: React.FC<PerformanceProps> = ({ subjects, progress, topicalProgress }) => {
  const [activeSubTab, setActiveSubTab] = useState<'pastpaper' | 'topical'>('pastpaper');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(subjects[0]?.id || 'All');
  const [filters, setFilters] = useState({
    paperType: 'All',
    variant: 'All',
    session: 'All',
    chapter: 'All'
  });

  const handleResetFilters = () => {
    setFilters({
      paperType: 'All',
      variant: 'All',
      session: 'All',
      chapter: 'All'
    });
  };

  // --- Past Paper Logic ---
  const componentStats = useMemo(() => {
    if (!selectedSubjectId) return {} as Record<string, ComponentStat>;

    const filtered = progress.filter(p => 
      (selectedSubjectId === 'All' || p.subjectId === selectedSubjectId) && 
      p.status === PaperStatus.COMPLETED &&
      (filters.paperType === 'All' || p.component === filters.paperType) &&
      (filters.variant === 'All' || String(p.variant) === filters.variant) &&
      (filters.session === 'All' || p.session === filters.session)
    );

    const stats: Record<string, ComponentStat> = {};
    filtered.forEach(p => {
      const pType = p.component || 'Paper';
      if (!stats[pType]) stats[pType] = { scores: [], times: [], best: 0, lowest: 100 };
      if (p.score !== undefined) {
        stats[pType].scores.push(p.score);
        stats[pType].best = Math.max(stats[pType].best, p.score);
        stats[pType].lowest = Math.min(stats[pType].lowest, p.score);
      }
      if (p.timeTaken !== undefined) stats[pType].times.push(p.timeTaken);
    });
    return stats;
  }, [progress, selectedSubjectId, filters]);

  const recentActivity = useMemo(() => {
    return progress
      .filter(p => 
        p.status === PaperStatus.COMPLETED &&
        (selectedSubjectId === 'All' || p.subjectId === selectedSubjectId) &&
        (filters.paperType === 'All' || p.component === filters.paperType) &&
        (filters.variant === 'All' || String(p.variant) === filters.variant) &&
        (filters.session === 'All' || p.session === filters.session)
      )
      .sort((a, b) => new Date(b.dateCompleted || 0).getTime() - new Date(a.dateCompleted || 0).getTime())
      .slice(0, 10);
  }, [progress, selectedSubjectId, filters]);

  // --- Topical Logic ---
  const topicalStats = useMemo(() => {
    const filtered = topicalProgress.filter(p => 
      (selectedSubjectId === 'All' || p.subjectId === selectedSubjectId) &&
      (filters.chapter === 'All' || p.chapter === filters.chapter)
    );

    const avg = filtered.length > 0 
      ? Math.round(filtered.reduce((acc, curr) => acc + (curr.score || 0), 0) / filtered.length)
      : 0;

    return {
      total: filtered.length,
      avgScore: avg,
      best: filtered.length > 0 ? Math.max(...filtered.map(p => p.score || 0)) : 0,
      recent: filtered.sort((a, b) => new Date(b.dateCompleted).getTime() - new Date(a.dateCompleted).getTime()).slice(0, 10)
    };
  }, [topicalProgress, selectedSubjectId, filters.chapter]);

  const formatTime = (secondsList: number[]) => {
    if (secondsList.length === 0) return "00:00";
    const avgSeconds = Math.round(secondsList.reduce((a, b) => a + b, 0) / secondsList.length);
    const mins = Math.floor(avgSeconds / 60);
    const secs = avgSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 90) return 'bg-emerald-50 text-emerald-500 dark:bg-emerald-900/20 dark:text-emerald-400';
    if (score >= 75) return 'bg-blue-50 text-blue-500 dark:bg-blue-900/20 dark:text-blue-400';
    if (score >= 50) return 'bg-amber-50 text-orange-500 dark:bg-orange-900/20 dark:text-orange-400';
    return 'bg-red-50 text-red-500 dark:bg-red-900/20 dark:text-red-400';
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-20">
      
      {/* Sub-navigation Toggle */}
      <div className="flex justify-center">
        <div className="bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm flex items-center gap-1">
          <button 
            onClick={() => setActiveSubTab('pastpaper')}
            className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              activeSubTab === 'pastpaper' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-none' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            Past Paper Analytics
          </button>
          <button 
            onClick={() => setActiveSubTab('topical')}
            className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              activeSubTab === 'topical' 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-none' 
                : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
            }`}
          >
            Topical Analytics
          </button>
        </div>
      </div>

      {activeSubTab === 'pastpaper' ? (
        <>
          {/* Past Paper Filter Bar */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-wrap items-end gap-6">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">SUBJECT</label>
              <div className="relative">
                <select 
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 outline-none appearance-none cursor-pointer"
                >
                  <option value="All">All Subjects</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                </select>
                <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>
              </div>
            </div>

            <div className="flex-1 min-w-[150px]">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">PAPER TYPE</label>
              <div className="relative">
                <select 
                  value={filters.paperType}
                  onChange={(e) => setFilters(f => ({ ...f, paperType: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 outline-none appearance-none cursor-pointer"
                >
                  <option value="All">All</option>
                  <option value="P1">Paper 1</option>
                  <option value="P2">Paper 2</option>
                  <option value="P3">Paper 3</option>
                  <option value="P4">Paper 4</option>
                </select>
                <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>
              </div>
            </div>

            <div className="flex-1 min-w-[120px]">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">VARIANT</label>
              <div className="relative">
                <select 
                  value={filters.variant}
                  onChange={(e) => setFilters(f => ({ ...f, variant: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 outline-none appearance-none cursor-pointer"
                >
                  <option value="All">All</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </select>
                <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>
              </div>
            </div>

            <button 
              onClick={handleResetFilters}
              className="bg-blue-50 dark:bg-blue-900/20 px-8 py-4 rounded-2xl font-black text-blue-600 dark:text-blue-400 text-xs uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all border border-blue-100 dark:border-blue-900/30 h-[56px]"
            >
              Reset
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl">
            {Object.keys(componentStats).length === 0 ? (
              <div className="col-span-full py-20 text-center bg-white dark:bg-slate-900 rounded-[3rem] border border-dashed border-slate-200 dark:border-slate-800">
                <p className="text-slate-400 dark:text-slate-500 font-medium italic">No performance data found for the current filters.</p>
              </div>
            ) : (
              (Object.entries(componentStats) as [string, ComponentStat][]).map(([component, data]) => {
                const avgScore = data.scores.length > 0 
                  ? Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length)
                  : 0;
                const circumference = 2 * Math.PI * 35;
                const offset = circumference - (avgScore / 100) * circumference;

                return (
                  <div key={component} className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 p-10 shadow-sm transition-all hover:shadow-xl relative overflow-hidden">
                    <div className="flex justify-between items-start mb-10 relative z-10">
                      <div className="flex items-center gap-5">
                        <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-500 text-xl shadow-inner">
                          <i className="fas fa-chart-line"></i>
                        </div>
                        <div>
                          <h3 className="text-2xl font-black text-[#1E293B] dark:text-slate-100">{component}</h3>
                          <p className="text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mt-1">Component Stats</p>
                        </div>
                      </div>
                      <div className="relative w-20 h-20">
                        <svg className="w-full h-full -rotate-90">
                          <circle cx="40" cy="40" r="35" fill="transparent" stroke="currentColor" strokeWidth="6" className="text-slate-100 dark:text-slate-800" />
                          <circle cx="40" cy="40" r="35" fill="transparent" strokeWidth="6" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" stroke="currentColor" className="transition-all duration-1000 text-amber-500" />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center"><span className="text-sm font-black text-slate-800 dark:text-slate-100">{avgScore}%</span></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-8 mb-8">
                       <div><p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">AVG SCORE</p><p className="text-5xl font-black text-[#1E293B] dark:text-slate-100">{avgScore}%</p></div>
                       <div><p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">AVG TIME</p><p className="text-4xl font-black text-[#1E293B] dark:text-slate-100">{formatTime(data.times)}</p></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Recent Activity Section */}
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-sm border border-slate-100 dark:border-slate-800 transition-colors overflow-hidden">
            <h3 className="text-2xl font-black text-[#1E293B] dark:text-slate-100 mb-8 tracking-tight">Recent Activity</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-50 dark:border-slate-800">
                    <th className="px-4 py-5 pb-8">PAPER TYPE</th>
                    <th className="px-4 py-5 pb-8 text-center">SESSION</th>
                    <th className="px-4 py-5 pb-8 text-center">YEAR</th>
                    <th className="px-4 py-5 pb-8 text-right">SCORE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  {recentActivity.length === 0 ? (
                    <tr><td colSpan={4} className="py-20 text-center text-slate-400 italic">No recent activity.</td></tr>
                  ) : (
                    recentActivity.map((p) => {
                      const subject = subjects.find(s => s.id === p.subjectId);
                      return (
                        <tr key={p.paperId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                          <td className="px-4 py-6">
                            <p className="font-black text-[#1E293B] dark:text-slate-100 text-sm">{p.component || 'Paper'}</p>
                            <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500">{subject?.name} ({subject?.code})</p>
                          </td>
                          <td className="px-4 py-6 text-center text-[13px] font-black text-[#1E293B] dark:text-slate-200">{p.session || '-'}</td>
                          <td className="px-4 py-6 text-center text-[13px] font-black text-[#1E293B] dark:text-slate-200">{p.year || '-'}</td>
                          <td className="px-4 py-6 text-right">
                            <div className="flex items-center justify-end gap-3">
                              <span className="text-[13px] font-black text-[#1E293B] dark:text-slate-200">{p.userMark}<span className="text-slate-300 dark:text-slate-700">/{p.totalMarks}</span></span>
                              <span className={`px-2.5 py-1 rounded-full text-[11px] font-black tracking-tight ${getScoreBadgeColor(p.score || 0)}`}>{p.score}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Topical Dashboard Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <StatCard title="Topics Logged" value={topicalStats.total} icon="fa-layer-group" color="text-blue-500" />
            <StatCard title="Avg Score" value={`${topicalStats.avgScore}%`} icon="fa-bullseye" color="text-emerald-500" />
            <StatCard title="Best Score" value={`${topicalStats.best}%`} icon="fa-trophy" color="text-amber-500" />
          </div>

          {/* Topical Filter Bar */}
          <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-wrap items-end gap-6">
            <div className="flex-1 min-w-[220px]">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">SUBJECT</label>
              <div className="relative">
                <select 
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 outline-none appearance-none cursor-pointer"
                >
                  <option value="All">All Subjects</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name} ({s.code})</option>)}
                </select>
                <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>
              </div>
            </div>
            <div className="flex-1 min-w-[200px]">
              <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-3">CHAPTER / UNIT</label>
              <div className="relative">
                <select 
                  value={filters.chapter}
                  onChange={(e) => setFilters(f => ({ ...f, chapter: e.target.value }))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-4 font-bold text-slate-700 dark:text-slate-200 outline-none appearance-none cursor-pointer"
                >
                  <option value="All">All Chapters</option>
                  {Array.from(new Set(topicalProgress.map(p => p.chapter).filter(Boolean))).map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <i className="fas fa-chevron-down absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>
              </div>
            </div>
            <button 
              onClick={handleResetFilters}
              className="bg-blue-50 dark:bg-blue-900/20 px-8 py-4 rounded-2xl font-black text-blue-600 dark:text-blue-400 text-xs uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all border border-blue-100 dark:border-blue-900/30 h-[56px]"
            >
              Reset
            </button>
          </div>

          {/* Topical Progress Ledger */}
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-10 shadow-sm border border-slate-100 dark:border-slate-800 transition-colors overflow-hidden">
            <h3 className="text-2xl font-black text-[#1E293B] dark:text-slate-100 mb-8 tracking-tight">Topical History</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[800px]">
                <thead>
                  <tr className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-50 dark:border-slate-800">
                    <th className="px-4 py-5 pb-8">TOPIC NAME</th>
                    <th className="px-4 py-5 pb-8 text-center">CHAPTER</th>
                    <th className="px-4 py-5 pb-8 text-center">DATE</th>
                    <th className="px-4 py-5 pb-8 text-center">MISTAKES</th>
                    <th className="px-4 py-5 pb-8 text-right">SCORE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  {topicalStats.recent.length === 0 ? (
                    <tr><td colSpan={5} className="py-20 text-center text-slate-400 italic">No topical revision logged.</td></tr>
                  ) : (
                    topicalStats.recent.map((p) => {
                      const subject = subjects.find(s => s.id === p.subjectId);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                          <td className="px-4 py-6">
                            <p className="font-black text-[#1E293B] dark:text-slate-100 text-sm">{p.topicName}</p>
                            <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500">{subject?.name}</p>
                          </td>
                          <td className="px-4 py-6 text-center text-[13px] font-black text-[#1E293B] dark:text-slate-200">{p.chapter || 'N/A'}</td>
                          <td className="px-4 py-6 text-center text-[13px] font-black text-[#1E293B] dark:text-slate-200">{new Date(p.dateCompleted).toLocaleDateString()}</td>
                          <td className="px-4 py-6 text-center">
                            {p.mistakes && p.mistakes.length > 0 ? (
                              <span className="w-6 h-6 rounded-full bg-red-50 dark:bg-red-900/20 text-red-500 text-[10px] font-black inline-flex items-center justify-center">{p.mistakes.length}</span>
                            ) : <span className="text-slate-300">-</span>}
                          </td>
                          <td className="px-4 py-6 text-right">
                            <div className="flex items-center justify-end gap-3">
                              <span className="text-[13px] font-black text-[#1E293B] dark:text-slate-200">{p.userMark}<span className="text-slate-300 dark:text-slate-700">/{p.totalMarks}</span></span>
                              <span className={`px-2.5 py-1 rounded-full text-[11px] font-black tracking-tight ${getScoreBadgeColor(p.score || 0)}`}>{p.score}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

const StatCard = ({ title, value, icon, color }: { title: string, value: string | number, icon: string, color: string }) => (
  <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm transition-all group hover:shadow-xl hover:-translate-y-1">
    <div className="flex items-center gap-6">
      <div className={`w-16 h-16 rounded-[1.5rem] bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-3xl ${color} shadow-inner transition-colors group-hover:scale-105`}>
        <i className={`fas ${icon}`}></i>
      </div>
      <div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest mb-1.5">{title}</p>
        <p className="text-3xl font-black text-slate-800 dark:text-slate-100 leading-none">{value}</p>
      </div>
    </div>
  </div>
);

export default Performance;
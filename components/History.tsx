import React, { useState, useMemo } from 'react';
import { Subject, PaperProgress } from '../types';
import PaperDetailModal from './PaperDetailModal';
import { getGradeColor } from '../utils/grades';

interface HistoryProps {
  subjects: Subject[];
  progress: PaperProgress[];
  onDelete: (paperId: string) => void;
}

const History: React.FC<HistoryProps> = ({ subjects, progress, onDelete }) => {
  const [selectedPaper, setSelectedPaper] = useState<PaperProgress | null>(null);
  const [filters, setFilters] = useState({
    subject: 'All',
    paperType: 'All',
    variant: 'All',
    session: 'All',
    fromDate: '',
    toDate: ''
  });

  const handleReset = () => {
    setFilters({
      subject: 'All',
      paperType: 'All',
      variant: 'All',
      session: 'All',
      fromDate: '',
      toDate: ''
    });
  };

  const filteredHistory = useMemo(() => {
    return progress.filter(p => {
      const matchSubject = filters.subject === 'All' || p.subjectId === filters.subject;
      const matchType = filters.paperType === 'All' || p.component === filters.paperType;
      const matchVariant = filters.variant === 'All' || String(p.variant) === filters.variant;
      const matchSession = filters.session === 'All' || p.session === filters.session;
      
      let matchDate = true;
      if (p.dateCompleted) {
        if (filters.fromDate && p.dateCompleted < filters.fromDate) matchDate = false;
        if (filters.toDate && p.dateCompleted > filters.toDate) matchDate = false;
      }

      return matchSubject && matchType && matchVariant && matchSession && matchDate;
    }).sort((a, b) => new Date(b.dateCompleted || 0).getTime() - new Date(a.dateCompleted || 0).getTime());
  }, [progress, filters]);

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-2 duration-500">
      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FilterSelect 
            label="SUBJECT" 
            value={filters.subject} 
            options={['All', ...subjects.map(s => ({ value: s.id, label: s.name }))]}
            onChange={(val: string) => setFilters(f => ({ ...f, subject: val }))}
          />
          <FilterSelect 
            label="COMPONENT" 
            value={filters.paperType} 
            options={['All', 'P1', 'P2', 'P3', 'P4']}
            onChange={(val: string) => setFilters(f => ({ ...f, paperType: val }))}
          />
          <FilterSelect 
            label="SESSION" 
            value={filters.session} 
            options={['All', 'May/June', 'Oct/Nov', 'Feb/March']}
            onChange={(val: string) => setFilters(f => ({ ...f, session: val }))}
          />
          <div className="space-y-3">
            <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">COMPLETION DATE</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input 
                type="date" 
                value={filters.fromDate} 
                onChange={(e) => setFilters(f => ({ ...f, fromDate: e.target.value }))} 
                className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-3 py-3 text-[11px] font-bold text-slate-700 dark:text-slate-200 outline-none transition-colors" 
              />
              <input 
                type="date" 
                value={filters.toDate} 
                onChange={(e) => setFilters(f => ({ ...f, toDate: e.target.value }))} 
                className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-xl px-3 py-3 text-[11px] font-bold text-slate-700 dark:text-slate-200 outline-none transition-colors" 
              />
            </div>
          </div>
        </div>
        <div className="mt-6 pt-6 border-t border-slate-50 dark:border-slate-800 flex justify-end">
          <button 
            onClick={handleReset} 
            className="flex items-center gap-2 text-blue-600 dark:text-gold font-black uppercase text-[10px] tracking-widest hover:bg-blue-50 dark:hover:bg-gold/10 px-4 py-2 rounded-lg transition-all"
          >
            <i className="fas fa-rotate-left"></i>
            RESET FILTERS
          </button>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1100px]">
            <thead>
              <tr className="bg-slate-50/30 dark:bg-slate-800/20 border-b border-slate-50 dark:border-slate-800 text-[11px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">
                <th className="px-10 py-5">PAPER DETAILS</th>
                <th className="px-6 py-5">DATE</th>
                <th className="px-6 py-5">VARIANT</th>
                <th className="px-6 py-5">SESSION</th>
                <th className="px-6 py-5">YEAR</th>
                <th className="px-6 py-5">GT</th>
                <th className="px-6 py-5">SCORE</th>
                <th className="px-10 py-5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {filteredHistory.length === 0 ? (
                <tr><td colSpan={8} className="px-10 py-24 text-center text-slate-400 dark:text-slate-500 font-medium italic">No past paper logs found.</td></tr>
              ) : (
                filteredHistory.map((entry) => {
                  const subject = subjects.find(s => s.id === entry.subjectId);
                  return (
                    <tr key={entry.paperId} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/30 transition-colors group">
                      <td className="px-10 py-6">
                        <p className="font-black text-[#1E293B] dark:text-slate-100 text-[15px]">{entry.component || 'Paper'}</p>
                        <p className="text-[11px] font-bold text-slate-400 dark:text-slate-500 mt-0.5">{subject?.name || 'Subject'} ({subject?.code || ''})</p>
                      </td>
                      <td className="px-6 py-6 text-[13px] font-black text-[#1E293B] dark:text-slate-200">
                        {entry.dateCompleted ? new Date(entry.dateCompleted).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : '-'}
                      </td>
                      <td className="px-6 py-6 text-[13px] font-black text-[#1E293B] dark:text-slate-200">{entry.variant || '-'}</td>
                      <td className="px-6 py-6 text-[13px] font-black text-[#1E293B] dark:text-slate-200">{entry.session || '-'}</td>
                      <td className="px-6 py-6 text-[13px] font-black text-[#1E293B] dark:text-slate-200">{entry.year || '-'}</td>
                      <td className="px-6 py-6">
                        {entry.grade ? (
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${getGradeColor(entry.grade)}`}>
                            {entry.grade}
                          </span>
                        ) : <span className="text-slate-300">-</span>}
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-3">
                          <span className="text-[13px] font-black text-[#1E293B] dark:text-slate-200">
                            {entry.userMark}<span className="text-slate-400">/{entry.totalMarks}</span>
                          </span>
                          <span className="bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 dark:text-emerald-400 px-2.5 py-1 rounded-full text-[11px] font-black">
                            {entry.score}%
                          </span>
                        </div>
                      </td>
                      <td className="px-10 py-6 text-right">
                        <div className="flex items-center justify-end gap-5">
                          <button onClick={() => setSelectedPaper(entry)} className="text-slate-400 hover:text-blue-500 transition-colors"><i className="far fa-eye text-lg"></i></button>
                          <button onClick={() => onDelete(entry.paperId)} className="text-slate-400 hover:text-red-500 transition-colors"><i className="far fa-trash-alt text-lg"></i></button>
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
      <PaperDetailModal isOpen={!!selectedPaper} onClose={() => setSelectedPaper(null)} paper={selectedPaper} subject={subjects.find(s => s.id === selectedPaper?.subjectId)} />
    </div>
  );
};

const FilterSelect = ({ label, value, options, onChange }: any) => (
  <div className="space-y-3">
    <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{label}</label>
    <div className="relative">
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border-none text-slate-700 dark:text-slate-200 font-bold rounded-xl px-5 py-3.5 appearance-none focus:ring-4 focus:ring-blue-500/5 cursor-pointer outline-none text-xs">
        {options.map((opt: any) => {
          const val = typeof opt === 'string' ? opt : opt.value;
          const lab = typeof opt === 'string' ? opt : opt.label;
          return <option key={val} value={val}>{lab}</option>;
        })}
      </select>
      <i className="fas fa-chevron-down absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]"></i>
    </div>
  </div>
);

export default History;
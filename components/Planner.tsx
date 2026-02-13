import React, { useState, useMemo } from 'react';
import { Subject } from '../types';
import { DailyTaskMap } from '../App';

interface PlannerProps {
  subjects: Subject[];
  dailyTasks: DailyTaskMap;
  onToggleTask: (date: string, subjectId: string) => void;
}

const Planner: React.FC<PlannerProps> = ({ subjects, dailyTasks, onToggleTask }) => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const tasksForDay = dailyTasks[selectedDate] || {};
  const completedCount = Object.values(tasksForDay).filter(v => v).length;
  const totalCount = subjects.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const streak = useMemo(() => {
    if (subjects.length === 0) return 0;
    const isFinished = (dateStr: string) => {
      const dayTasks = dailyTasks[dateStr] || {};
      return subjects.every(s => dayTasks[s.id]);
    };

    let count = 0;
    let d = new Date();
    let dateStr = d.toISOString().split('T')[0];
    
    if (!isFinished(dateStr)) {
      d.setDate(d.getDate() - 1);
      dateStr = d.toISOString().split('T')[0];
    }

    while (isFinished(dateStr)) {
      count++;
      d.setDate(d.getDate() - 1);
      dateStr = d.toISOString().split('T')[0];
      if (count > 1000) break;
    }
    return count;
  }, [dailyTasks, subjects]);

  const last7Days = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();
  }, []);

  // Constants for the circle
  const size = 180;
  const strokeWidth = 12;
  const center = size / 2;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progressPercent / 100) * circumference;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto pb-20">
      <div className="bg-[var(--bg-surface)] p-8 md:p-12 rounded-[3.5rem] border border-[var(--border-main)] shadow-sm flex flex-col md:flex-row items-center gap-10 relative overflow-hidden transition-all">
        {/* Optimized Progress Ring Column */}
        <div className="relative flex-shrink-0" style={{ width: size, height: size }}>
          <svg 
            width={size} 
            height={size} 
            viewBox={`0 0 ${size} ${size}`} 
            className="-rotate-90"
          >
            {/* Background Track */}
            <circle 
              cx={center} 
              cy={center} 
              r={radius} 
              fill="transparent" 
              stroke="currentColor" 
              strokeWidth={strokeWidth} 
              className="text-slate-100 dark:text-slate-800" 
            />
            {/* Progress Fill */}
            <circle 
              cx={center} 
              cy={center} 
              r={radius} 
              fill="transparent" 
              stroke="currentColor" 
              strokeWidth={strokeWidth} 
              strokeDasharray={circumference} 
              strokeDashoffset={offset}
              strokeLinecap="round" 
              className="text-blue-600 dark:text-blue-500 transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-5xl font-black text-[var(--text-main)] tracking-tight">
              {progressPercent}%
            </span>
            <span className="text-[11px] font-black text-[var(--text-muted)] uppercase tracking-widest mt-1">
              DONE
            </span>
          </div>
        </div>
        
        {/* Content Column */}
        <div className="flex-1 space-y-6 text-center md:text-left">
          <div>
            <h2 className="text-3xl font-black text-[var(--text-main)] tracking-tight">Daily Streak</h2>
            <p className="text-[var(--text-muted)] font-medium text-lg mt-2 leading-relaxed">
              Complete one past paper per subject to maintain your <span className="text-orange-500 font-bold">{streak} Day Streak</span>.
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-3">
            {last7Days.map(date => {
              const dateObj = new Date(date);
              const isActive = selectedDate === date;
              const isDayFinished = subjects.length > 0 && subjects.every(s => dailyTasks[date]?.[s.id]);
              
              return (
                <button 
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`relative flex flex-col items-center justify-center w-14 h-20 rounded-[1.25rem] transition-all duration-300 ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/30 scale-105 z-10' 
                      : 'bg-[var(--bg-input)] text-[var(--text-muted)] hover:bg-[var(--hover-bg)]'
                  }`}
                >
                  <span className={`text-[10px] font-black uppercase tracking-tighter mb-1 ${isActive ? 'text-white/80' : 'text-[var(--text-muted)] opacity-60'}`}>
                    {dateObj.toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <span className="text-lg font-black">{dateObj.getDate()}</span>
                  
                  {isDayFinished && !isActive && (
                    <div className="absolute bottom-2 w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="bg-[var(--bg-surface)] rounded-[2.5rem] border border-[var(--border-main)] overflow-hidden shadow-sm transition-all">
        <div className="px-10 py-6 border-b border-[var(--border-main)] flex justify-between items-center bg-[var(--bg-input)] bg-opacity-30">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600 dark:text-blue-400 text-xs">
              <i className="fas fa-list-ul"></i>
            </div>
            <h3 className="font-black text-[var(--text-muted)] uppercase tracking-widest text-[10px]">
              Task Log • {new Date(selectedDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', weekday: 'long' })}
            </h3>
          </div>
          {streak > 0 && (
            <div className="flex items-center gap-2 px-4 py-1.5 bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 rounded-full text-[10px] font-black uppercase tracking-widest">
              <span className="animate-pulse">🔥</span> {streak} Day Streak
            </div>
          )}
        </div>
        
        <div className="divide-y divide-[var(--border-main)]">
          {subjects.length === 0 ? (
            <div className="p-20 text-center space-y-4">
              <div className="w-16 h-16 bg-[var(--bg-input)] rounded-3xl flex items-center justify-center text-[var(--text-muted)] opacity-30 mx-auto text-2xl">
                <i className="fas fa-book-open"></i>
              </div>
              <p className="text-[var(--text-muted)] font-medium italic">No subjects added. Visit "Manage Subjects" to begin your streak.</p>
            </div>
          ) : (
            subjects.map(subject => {
              const isDone = tasksForDay[subject.id] || false;
              return (
                <button 
                  key={subject.id}
                  onClick={() => onToggleTask(selectedDate, subject.id)}
                  className="w-full px-10 py-8 flex items-center justify-between group hover:bg-[var(--hover-bg)] transition-all text-left"
                >
                  <div className="flex items-center gap-6">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                      isDone 
                        ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' 
                        : 'bg-[var(--bg-input)] border border-[var(--border-main)] text-[var(--text-muted)] group-hover:border-blue-400 group-hover:text-blue-500'
                    }`}>
                      <i className={`fas ${isDone ? 'fa-check' : 'fa-graduation-cap'} text-xl`}></i>
                    </div>
                    <div>
                      <p className={`text-lg font-black transition-all ${isDone ? 'text-[var(--text-muted)] opacity-50 line-through' : 'text-[var(--text-main)]'}`}>
                        {subject.name}
                      </p>
                      <p className={`text-[10px] font-black uppercase tracking-widest mt-1 transition-colors ${isDone ? 'text-emerald-500/60' : 'text-[var(--text-muted)]'}`}>
                        {isDone ? 'Daily Requirement Met' : 'Past Paper Required Today'}
                      </p>
                    </div>
                  </div>
                  <div className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all duration-300 ${
                    isDone 
                      ? 'bg-emerald-500 border-emerald-500 text-white' 
                      : 'border-[var(--border-main)] group-hover:border-blue-500'
                  }`}>
                    {isDone && <i className="fas fa-check text-sm"></i>}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Planner;
import React, { useState, useMemo } from 'react';
import { Subject, StudyTask, TaskPriority, TaskType } from '../types';

interface StudyPlannerProps {
  subjects: Subject[];
  tasks: StudyTask[];
  onAddTask: (task: Omit<StudyTask, 'id'>) => void;
  onUpdateTask: (task: StudyTask) => void;
  onDeleteTask: (id: string) => void;
}

const StudyPlanner: React.FC<StudyPlannerProps> = ({ subjects, tasks, onAddTask, onUpdateTask, onDeleteTask }) => {
  const [viewMode, setViewMode] = useState<'Day' | 'Week' | 'Month'>('Day');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [viewingTask, setViewingTask] = useState<StudyTask | null>(null);

  const [newTask, setNewTask] = useState<Omit<StudyTask, 'id'>>({
    title: '',
    date: new Date().toISOString().split('T')[0],
    allDay: false,
    startTime: '09:00',
    endTime: '10:00',
    priority: TaskPriority.MEDIUM,
    type: TaskType.REVISION,
    subjectId: '',
    repeat: 'Does not repeat',
    notes: '',
    completed: false
  });

  const formattedDate = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const formattedFullDate = currentDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  const handlePrevDate = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'Day') newDate.setDate(newDate.getDate() - 1);
    else if (viewMode === 'Week') newDate.setDate(newDate.getDate() - 7);
    else newDate.setMonth(newDate.getMonth() - 1);
    setCurrentDate(newDate);
  };

  const handleNextDate = () => {
    const newDate = new Date(currentDate);
    if (viewMode === 'Day') newDate.setDate(newDate.getDate() + 1);
    else if (viewMode === 'Week') newDate.setDate(newDate.getDate() + 7);
    else newDate.setMonth(newDate.getMonth() + 1);
    setCurrentDate(newDate);
  };

  const handleGoToToday = () => setCurrentDate(new Date());

  const tasksToday = tasks.filter(t => t.date === currentDate.toISOString().split('T')[0]);

  const handleCreateTask = () => {
    if (!newTask.title) return alert("Task title is required");
    onAddTask(newTask);
    setIsAddingTask(false);
    setNewTask({
      ...newTask,
      title: '',
      notes: ''
    });
  };

  const hours = Array.from({ length: 24 }).map((_, i) => {
    const hourNum = i === 0 ? 12 : i > 12 ? i - 12 : i;
    const ampm = i >= 12 ? 'PM' : 'AM';
    return `${hourNum} ${ampm}`;
  });

  const getPriorityColors = (priority: TaskPriority) => {
    switch (priority) {
      case TaskPriority.HIGH:
        return 'bg-red-500 bg-opacity-10 border-red-500 text-red-500';
      case TaskPriority.MEDIUM:
        return 'bg-amber-500 bg-opacity-10 border-amber-400 text-amber-500';
      case TaskPriority.LOW:
      default:
        return 'bg-blue-500 bg-opacity-10 border-blue-400 text-blue-500';
    }
  };

  return (
    <div className="flex flex-col gap-10 animate-in fade-in duration-700 max-w-6xl mx-auto pb-24">
      
      {/* Top Header Section - Themed */}
      <div className="bg-[var(--bg-surface)] p-8 md:p-12 rounded-[3.5rem] border border-[var(--border-main)] shadow-sm flex flex-col gap-10 transition-all">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-[var(--accent)] rounded-[2rem] flex items-center justify-center text-[var(--accent-text)] text-4xl shadow-2xl">
              <i className="far fa-calendar-alt"></i>
            </div>
            <div>
              <h2 className="text-4xl md:text-5xl font-black text-[var(--text-main)] tracking-tight leading-none">{formattedDate}</h2>
              <p className="text-[var(--accent)] font-black text-sm md:text-base mt-2 uppercase tracking-tight">{formattedFullDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="bg-[var(--bg-input)] p-2 rounded-[2rem] flex items-center gap-1 shadow-inner border border-[var(--border-main)]">
              {['Day', 'Week', 'Month'].map(mode => (
                <button 
                  key={mode}
                  onClick={() => setViewMode(mode as any)}
                  className={`px-8 py-2.5 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all ${
                    viewMode === mode 
                      ? 'bg-[var(--accent)] text-[var(--accent-text)] shadow-lg' 
                      : 'text-[var(--text-muted)] hover:text-[var(--accent)]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button onClick={handlePrevDate} className="w-14 h-14 rounded-[1.5rem] bg-[var(--bg-input)] text-[var(--text-muted)] hover:text-[var(--accent)] border border-[var(--border-main)] flex items-center justify-center transition-all hover:scale-105">
                <i className="fas fa-chevron-left text-sm"></i>
              </button>
              <button onClick={handleNextDate} className="w-14 h-14 rounded-[1.5rem] bg-[var(--bg-input)] text-[var(--text-muted)] hover:text-[var(--accent)] border border-[var(--border-main)] flex items-center justify-center transition-all hover:scale-105">
                <i className="fas fa-chevron-right text-sm"></i>
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-5">
          <button onClick={handleGoToToday} className="w-full sm:w-auto px-12 py-5 bg-[var(--bg-input)] border border-[var(--border-main)] rounded-[2rem] text-sm font-black text-[var(--accent)] hover:opacity-80 transition-all active:scale-95 shadow-sm">
            Today
          </button>
          <button 
            onClick={() => setIsAddingTask(true)}
            className="flex-1 py-5 bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] rounded-[2rem] text-sm font-black shadow-2xl flex items-center justify-center gap-4 active:scale-95 transition-all"
          >
            <i className="fas fa-plus"></i> Add Task
          </button>
        </div>
      </div>

      {/* Main Calendar Card - Themed */}
      <div className="bg-[var(--bg-surface)] p-12 rounded-[4rem] shadow-sm border border-[var(--border-main)] transition-all relative group">
        <div className="flex justify-between items-center mb-12 px-2">
          <h3 className="text-3xl font-black text-[var(--text-main)]">{currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
          <div className="flex gap-4">
             <button onClick={handlePrevDate} className="w-10 h-10 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"><i className="fas fa-chevron-left text-lg"></i></button>
             <button onClick={handleNextDate} className="w-10 h-10 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"><i className="fas fa-chevron-right text-lg"></i></button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-4 text-center text-[12px] font-black uppercase text-[var(--accent)] tracking-[0.25em] mb-10">
          {['mo','tu','we','th','fr','sa','su'].map(d => <div key={d}>{d}</div>)}
        </div>

        <div className="grid grid-cols-7 gap-4 md:gap-8 mb-14">
          {Array.from({ length: 31 }).map((_, i) => (
            <div key={i} className={`h-16 md:h-20 flex items-center justify-center rounded-[2.5rem] text-xl font-black transition-all cursor-pointer ${
              i + 1 === currentDate.getDate() 
                ? 'bg-[var(--accent)] text-[var(--accent-text)] shadow-2xl scale-110 ring-4 ring-black/5' 
                : 'text-[var(--text-main)] opacity-70 hover:bg-[var(--hover-bg)] hover:opacity-100'
            }`}>
              {i + 1}
            </div>
          ))}
        </div>

        <button 
          onClick={handleGoToToday}
          className="w-full py-7 bg-[var(--bg-input)] hover:opacity-80 text-[var(--text-muted)] text-xs font-black uppercase tracking-[0.4em] rounded-[2.5rem] transition-all active:scale-[0.99] border border-[var(--border-main)]"
        >
          RESET TO CURRENT DATE
        </button>
      </div>

      {/* Schedule View */}
      <div className="bg-[var(--bg-surface)] rounded-[3.5rem] border border-[var(--border-main)] shadow-sm overflow-hidden flex flex-col transition-all">
        <div className="p-10 border-b border-[var(--border-main)] bg-[var(--bg-input)] bg-opacity-20 flex justify-between items-center">
          <h3 className="text-sm font-black text-[var(--text-muted)] uppercase tracking-[0.2em]">Day Schedule • {formattedFullDate}</h3>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse"></div>
            <span className="text-[10px] font-black text-[var(--accent)] uppercase tracking-widest">Active Schedule</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide relative min-h-[700px]">
          <div className="grid grid-cols-[100px_1fr] divide-x divide-[var(--border-main)] min-h-full">
            <div className="bg-[var(--bg-input)] bg-opacity-10 divide-y divide-[var(--border-main)]">
              {hours.map((h, i) => (
                <div key={i} className="h-24 px-4 py-6 text-right">
                  <span className="text-[11px] font-black text-[var(--text-muted)] uppercase tracking-tighter whitespace-nowrap opacity-60">{h}</span>
                </div>
              ))}
            </div>
            <div className="relative divide-y divide-[var(--border-main)]">
              {Array.from({ length: 24 }).map((_, i) => (
                <div key={i} className="h-24 relative">
                  {tasksToday.map(task => {
                    const startArr = task.startTime.split(':');
                    const endArr = task.endTime.split(':');
                    const startHour = parseInt(startArr[0]);
                    const startMin = parseInt(startArr[1]);
                    const endHour = parseInt(endArr[0]);
                    const endMin = parseInt(endArr[1]);
                    
                    if (startHour === i) {
                      const top = (startMin / 60) * 96;
                      const durationMins = (endHour * 60 + endMin) - (startHour * 60 + startMin);
                      const height = (durationMins / 60) * 96;
                      
                      return (
                        <div 
                          key={task.id}
                          style={{ top: `${top}px`, height: `${height}px` }}
                          className={`absolute left-4 right-4 rounded-[1.5rem] p-5 shadow-xl flex flex-col justify-between z-20 border-l-[8px] overflow-hidden transition-all hover:scale-[1.01] hover:shadow-2xl cursor-pointer ${getPriorityColors(task.priority)}`}
                          onClick={() => setViewingTask(task)}
                        >
                          <div className="flex justify-between items-start">
                            <div className="min-w-0">
                              <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">{task.startTime} - {task.endTime}</p>
                              <h4 className={`text-base font-black truncate ${task.completed ? 'line-through opacity-40' : ''}`}>{task.title}</h4>
                            </div>
                            {task.completed && <i className="fas fa-check-circle text-emerald-500 text-xl"></i>}
                          </div>
                          {task.notes && <p className="text-[10px] opacity-70 line-clamp-1 italic mt-1">"{task.notes}"</p>}
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modals & Overlays */}
      {viewingTask && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-[var(--bg-surface)] rounded-[3rem] w-full max-w-xl shadow-2xl overflow-hidden border border-[var(--border-main)]">
            <div className={`h-4 w-full ${getPriorityColors(viewingTask.priority).split(' ')[1]}`}></div>
            <div className="p-10">
              <div className="flex justify-between items-start mb-10">
                <div>
                  <p className="text-[11px] font-black text-[var(--accent)] uppercase tracking-[0.3em] mb-2">Study Session</p>
                  <h3 className="text-3xl font-black text-[var(--text-main)] leading-tight">{viewingTask.title}</h3>
                </div>
                <button onClick={() => setViewingTask(null)} className="w-12 h-12 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:bg-[var(--hover-bg)] transition-all">
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>
              <div className="space-y-6 mb-12">
                 <div className="flex items-center gap-6 text-lg font-black text-[var(--text-main)] bg-[var(--bg-input)] p-6 rounded-[2rem]">
                    <div className="w-12 h-12 bg-[var(--bg-surface)] rounded-2xl flex items-center justify-center shadow-sm">
                      <i className={`far fa-clock text-[var(--accent)]`}></i>
                    </div>
                    {viewingTask.startTime} - {viewingTask.endTime}
                 </div>
                 {viewingTask.notes && (
                   <div className="p-8 bg-[var(--bg-input)] bg-opacity-20 rounded-[2rem] border border-[var(--border-main)] border-dashed">
                      <p className="text-[var(--text-muted)] text-sm leading-relaxed font-medium">"{viewingTask.notes}"</p>
                   </div>
                 )}
              </div>
              <div className="flex gap-4">
                <button 
                  onClick={() => { onUpdateTask({...viewingTask, completed: !viewingTask.completed}); setViewingTask(null); }}
                  className="flex-1 py-5 bg-emerald-500 text-white rounded-[1.5rem] font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-500/20 active:scale-95 transition-all"
                >
                  {viewingTask.completed ? 'Mark Incomplete' : 'Complete Session'}
                </button>
                <button 
                  onClick={() => { onDeleteTask(viewingTask.id); setViewingTask(null); }}
                  className="px-8 py-5 rounded-[1.5rem] border border-[var(--border-main)] text-[var(--text-muted)] hover:text-red-500 font-black text-xs uppercase tracking-widest transition-all"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAddingTask && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-[var(--bg-surface)] rounded-[3rem] w-full max-w-xl shadow-2xl overflow-hidden border border-[var(--border-main)]">
            <div className="p-10 border-b border-[var(--border-main)] bg-[var(--bg-input)] bg-opacity-20 flex justify-between items-center">
              <h3 className="text-2xl font-black text-[var(--text-main)]">Add New Task</h3>
              <button onClick={() => setIsAddingTask(false)} className="text-[var(--text-muted)] hover:text-[var(--accent)]">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            <div className="p-10 space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest ml-1">Task Title</label>
                <input 
                  type="text"
                  placeholder="e.g. Solve Maths P1 Variant 2..."
                  value={newTask.title}
                  onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                  className="w-full bg-[var(--bg-input)] border border-[var(--border-main)] rounded-[1.5rem] px-8 py-5 text-[var(--text-main)] font-bold outline-none focus:ring-4 focus:ring-blue-600/10 transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest ml-1">Start Time</label>
                  <input 
                    type="time" 
                    value={newTask.startTime} 
                    onChange={(e) => setNewTask({...newTask, startTime: e.target.value})}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-main)] rounded-[1.5rem] px-8 py-5 font-black text-center outline-none"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-[var(--text-muted)] uppercase tracking-widest ml-1">End Time</label>
                  <input 
                    type="time" 
                    value={newTask.endTime} 
                    onChange={(e) => setNewTask({...newTask, endTime: e.target.value})}
                    className="w-full bg-[var(--bg-input)] border border-[var(--border-main)] rounded-[1.5rem] px-8 py-5 font-black text-center outline-none"
                  />
                </div>
              </div>
              <button 
                onClick={handleCreateTask}
                className="w-full bg-[var(--accent)] hover:opacity-90 text-[var(--accent-text)] py-6 rounded-[2rem] font-black shadow-2xl transition-all text-sm uppercase tracking-widest active:scale-95"
              >
                Schedule Task
              </button>
              <button onClick={() => setIsAddingTask(false)} className="w-full text-[11px] font-black uppercase text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors tracking-[0.2em]">Dismiss</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudyPlanner;
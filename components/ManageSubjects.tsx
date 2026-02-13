import React, { useState, useRef } from 'react';
import { Subject, ExamLevel, Grade, PaperProgress, TopicalProgress, StudyTask, StudyTopic } from '../types';
import { DailyTaskMap } from '../App';

const FormGroup = ({ label, children }: { label: string, children?: React.ReactNode }) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{label}</label>
    {children}
  </div>
);

interface ManageSubjectsProps {
  subjects: Subject[];
  progress: PaperProgress[];
  topicalProgress: TopicalProgress[];
  studyTopics: StudyTopic[];
  studyTasks: StudyTask[];
  dailyTasks: DailyTaskMap;
  onAddSubject: (subject: Subject) => void;
  onUpdateSubject: (subject: Subject) => void;
  onDeleteSubject: (id: string) => void;
  onImport: (data: { 
    subjects: Subject[], 
    progress: PaperProgress[], 
    topicalProgress: TopicalProgress[],
    studyTopics?: StudyTopic[],
    studyTasks?: StudyTask[],
    dailyTasks?: DailyTaskMap
  }) => void;
}

const ManageSubjects: React.FC<ManageSubjectsProps> = ({ 
  subjects, progress, topicalProgress, studyTopics, studyTasks, dailyTasks,
  onAddSubject, onUpdateSubject, onDeleteSubject, onImport 
}) => {
  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [currentSubject, setCurrentSubject] = useState<Partial<Subject>>({
    name: '', code: '', level: ExamLevel.IGCSE, examBoard: 'Cambridge', syllabus: '2026', targetGrade: 'A' as Grade
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpenAdd = () => {
    setCurrentSubject({ name: '', code: '', level: ExamLevel.IGCSE, examBoard: 'Cambridge', syllabus: '2026', targetGrade: 'A' });
    setModalMode('add');
  };

  const handleOpenEdit = (subject: Subject) => {
    setCurrentSubject({ ...subject });
    setModalMode('edit');
  };

  const handleSubmit = () => {
    if (!currentSubject.name || !currentSubject.code) return alert("Please fill in subject details");
    if (modalMode === 'add') {
      onAddSubject({
        id: Math.random().toString(36).substring(7),
        name: currentSubject.name || '',
        code: currentSubject.code || '',
        level: currentSubject.level || ExamLevel.IGCSE,
        examBoard: currentSubject.examBoard || 'Cambridge',
        syllabus: currentSubject.syllabus || '2026',
        targetGrade: currentSubject.targetGrade || 'A',
        papers: [] 
      });
    } else if (modalMode === 'edit' && currentSubject.id) {
      onUpdateSubject(currentSubject as Subject);
    }
    setModalMode(null);
  };

  const handleExport = () => {
    const data = { 
      subjects, 
      progress, 
      topicalProgress, 
      studyTopics, 
      studyTasks, 
      dailyTasks,
      version: "2.0",
      exportDate: new Date().toISOString() 
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `acetrack-master-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.subjects && json.progress) {
          onImport(json);
          alert("Backup successfully restored. All logs and streaks are now active!");
        } else {
          alert("Invalid backup file. Missing core data fields.");
        }
      } catch (err) {
        alert("Failed to read the backup file. Please ensure it is a valid JSON.");
      }
    };
    reader.readAsText(file);
  };

  const handleDelete = (id: string, name: string) => {
    // Explicit confirmation and isolation
    if (window.confirm(`Are you absolutely sure you want to delete "${name}"? This will remove all associated paper logs and topical data permanently.`)) {
      onDeleteSubject(id);
    }
  };

  return (
    <div className="space-y-12 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#1E293B] dark:text-slate-100">Curriculum Setup</h1>
          <p className="text-slate-400 dark:text-slate-500 font-medium">Configure your subjects and manage your global database</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={handleOpenAdd}
            className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-700 dark:bg-gold dark:text-black text-white font-black px-8 py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl transition-all active:scale-95"
          >
            <i className="fas fa-plus"></i> Add Subject
          </button>
        </div>
      </div>

      {/* Subjects Grid - Premium Redesign */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {subjects.map(subject => (
          <div key={subject.id} className="bg-white dark:bg-[#050505] rounded-[2.5rem] border border-slate-100 dark:border-[#161616] shadow-sm dark:shadow-2xl overflow-hidden hover:shadow-xl dark:hover:border-gold/20 transition-all duration-500 flex flex-col group">
            <div className="p-8 md:p-10 flex-1">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-6">
                  <div className="bg-slate-50 dark:bg-[#1A1C1E] w-20 h-20 rounded-[2rem] flex items-center justify-center text-slate-300 dark:text-gold/30 text-3xl transition-all duration-500 group-hover:bg-blue-600 dark:group-hover:bg-gold group-hover:text-white dark:group-hover:text-black shadow-inner">
                    <i className="fas fa-atom"></i>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-2xl font-black text-[#1E293B] dark:text-white group-hover:text-blue-600 dark:group-hover:text-gold transition-colors leading-tight">
                      {subject.name}
                    </h3>
                    <div className="flex flex-wrap gap-3">
                      <span className="bg-blue-50 dark:bg-[#1A1C1E] px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-blue-600 dark:text-[#EEDC82]">
                        {subject.code}
                      </span>
                      <span className="bg-emerald-50 dark:bg-[#0A2619] px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600 dark:text-[#10B981]">
                        GOAL: {subject.targetGrade || 'A'}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Isolated Delete Button */}
                <button 
                  type="button"
                  onClick={(e) => { 
                    e.preventDefault();
                    e.stopPropagation(); 
                    handleDelete(subject.id, subject.name); 
                  }}
                  className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-[#1A2332] flex items-center justify-center text-slate-300 dark:text-[#4B5563] hover:text-red-500 hover:bg-red-50 dark:hover:bg-[#2D1A1A] transition-all duration-300 shadow-sm"
                  title="Delete Subject"
                >
                  <i className="far fa-trash-alt text-xl"></i>
                </button>
              </div>
            </div>
            
            <div className="px-10 py-7 bg-slate-50 dark:bg-[#0D0D0F] border-t border-slate-50 dark:border-[#161616] flex justify-between items-center">
              <span className="text-[11px] font-black text-slate-400 dark:text-[#4B5563] uppercase tracking-[0.2em]">{subject.level}</span>
              <button 
                onClick={() => handleOpenEdit(subject)}
                className="text-blue-600 dark:text-[#D4AF37] font-black text-xs flex items-center gap-3 hover:translate-x-1 transition-transform uppercase tracking-[0.2em]"
              >
                MODIFY <i className="fas fa-chevron-right text-[10px]"></i>
              </button>
            </div>
          </div>
        ))}

        {subjects.length === 0 && (
          <div className="col-span-full py-24 text-center bg-white dark:bg-[#050505] rounded-[3rem] border border-dashed border-slate-200 dark:border-[#161616]">
            <p className="text-slate-400 dark:text-slate-600 font-medium italic">Your curriculum is empty. Begin your journey by adding a subject.</p>
          </div>
        )}
      </div>

      {/* Data Vault Section */}
      <div className="mt-12 p-10 bg-slate-50 dark:bg-[#050505] rounded-[3rem] border border-dashed border-slate-200 dark:border-[#161616] text-center">
        <div className="bg-white dark:bg-[#0A0A0B] w-16 h-16 rounded-3xl flex items-center justify-center text-slate-400 dark:text-[#D4AF37] text-2xl mx-auto mb-6 shadow-sm border dark:border-[#161616]">
          <i className="fas fa-shield-halved"></i>
        </div>
        <h2 className="text-2xl font-black text-[#1E293B] dark:text-white mb-3">Master Data Vault</h2>
        <p className="text-slate-500 dark:text-slate-500 max-w-md mx-auto mb-8 font-medium">
          Securely export your entire study ecosystem or restore them to a new device.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <button 
            onClick={handleExport}
            className="bg-white dark:bg-[#0A0A0B] hover:bg-slate-50 dark:hover:bg-[#161616] text-slate-800 dark:text-white font-bold px-8 py-4 rounded-2xl border border-slate-200 dark:border-[#161616] flex items-center gap-3 transition-all"
          >
            <i className="fas fa-download text-blue-500 dark:text-[#D4AF37]"></i> Export All Data
          </button>
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="bg-white dark:bg-[#0A0A0B] hover:bg-slate-50 dark:hover:bg-[#161616] text-slate-800 dark:text-white font-bold px-8 py-4 rounded-2xl border border-slate-200 dark:border-[#161616] flex items-center gap-3 transition-all"
          >
            <i className="fas fa-upload text-emerald-500"></i> Restore from Backup
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            className="hidden" 
            accept=".json"
          />
        </div>
      </div>

      {/* Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 dark:bg-black/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white dark:bg-[#0A0A0B] rounded-[3rem] w-full max-w-md shadow-2xl p-10 space-y-8 border border-slate-100 dark:border-[#161616]">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl font-black text-[#1E293B] dark:text-white">{modalMode === 'add' ? 'New Subject' : 'Curriculum Config'}</h3>
              <button onClick={() => setModalMode(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <i className="fas fa-times"></i>
              </button>
            </div>
            <div className="space-y-5">
              <FormGroup label="Subject Name">
                <input type="text" placeholder="e.g. Physics" value={currentSubject.name} onChange={(e) => setCurrentSubject({...currentSubject, name: e.target.value})} className="w-full bg-slate-50 dark:bg-black border border-slate-100 dark:border-[#161616] rounded-2xl px-6 py-4 text-slate-700 dark:text-white font-bold outline-none" />
              </FormGroup>
              <div className="grid grid-cols-2 gap-4">
                <FormGroup label="Code">
                  <input type="text" placeholder="9702" value={currentSubject.code} onChange={(e) => setCurrentSubject({...currentSubject, code: e.target.value})} className="w-full bg-slate-50 dark:bg-black border border-slate-100 dark:border-[#161616] rounded-2xl px-6 py-4 text-slate-700 dark:text-white font-bold outline-none" />
                </FormGroup>
                <FormGroup label="Exam Level">
                  <select value={currentSubject.level} onChange={(e) => setCurrentSubject({...currentSubject, level: e.target.value as ExamLevel})} className="w-full bg-slate-50 dark:bg-black border border-slate-100 dark:border-[#161616] rounded-2xl px-6 py-4 text-slate-700 dark:text-white font-bold outline-none">
                    {Object.values(ExamLevel).map(l => <option key={l} value={l} className="bg-white dark:bg-black">{l}</option>)}
                  </select>
                </FormGroup>
              </div>
              <FormGroup label="Target Grade">
                <select value={currentSubject.targetGrade} onChange={(e) => setCurrentSubject({...currentSubject, targetGrade: e.target.value as Grade})} className="w-full bg-slate-50 dark:bg-black border border-slate-100 dark:border-[#161616] rounded-2xl px-6 py-4 text-slate-700 dark:text-white font-bold outline-none">
                  {['A*', 'A', 'B', 'C', 'D'].map(g => <option key={g} value={g} className="bg-white dark:bg-black">{g}</option>)}
                </select>
              </FormGroup>
            </div>
            <button onClick={handleSubmit} className="w-full bg-blue-600 dark:bg-[#D4AF37] text-white dark:text-black font-black py-5 rounded-[2rem] shadow-2xl transition-all active:scale-95">
              {modalMode === 'add' ? 'Confirm Subject' : 'Save Changes'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageSubjects;
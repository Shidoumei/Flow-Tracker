import React, { useState, useEffect } from 'react';
import { Subject, PaperProgress, PaperStatus, Mistake, Grade } from '../types';
import MistakeModal from './MistakeModal';

const FormGroup = ({ label, children, optional }: { label: string, children?: React.ReactNode, optional?: boolean }) => (
  <div className="space-y-3">
    <div className="flex justify-between items-center px-1">
      <label className="text-sm font-black text-[#1E293B] dark:text-slate-200 block">{label}</label>
      {optional && <span className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest">Optional</span>}
    </div>
    {children}
  </div>
);

interface LogPaperFormProps {
  subjects: Subject[];
  onLog: (progress: PaperProgress) => void;
}

const LogPaperForm: React.FC<LogPaperFormProps> = ({ subjects, onLog }) => {
  const [formData, setFormData] = useState({
    subjectId: '',
    paperType: '',
    year: '',
    session: '',
    variant: '',
    dateCompleted: new Date().toISOString().split('T')[0],
    userMark: '',
    totalMarks: '',
    mins: '',
    secs: '',
    grade: '' as Grade | '',
    mistakes: [] as Mistake[]
  });

  const [manualMode, setManualMode] = useState({
    paperType: false,
    year: false,
    session: false,
    variant: false
  });

  const [percentage, setPercentage] = useState<number | null>(null);
  const [isMistakeModalOpen, setIsMistakeModalOpen] = useState(false);

  useEffect(() => {
    const mark = parseFloat(formData.userMark);
    const total = parseFloat(formData.totalMarks);
    if (!isNaN(mark) && !isNaN(total) && total > 0) {
      setPercentage(Math.round((mark / total) * 100));
    } else {
      setPercentage(null);
    }
  }, [formData.userMark, formData.totalMarks]);

  const handleClear = () => {
    setFormData({
      subjectId: '',
      paperType: '',
      year: '',
      session: '',
      variant: '',
      dateCompleted: new Date().toISOString().split('T')[0],
      userMark: '',
      totalMarks: '',
      mins: '',
      secs: '',
      grade: '',
      mistakes: []
    });
    setManualMode({ paperType: false, year: false, session: false, variant: false });
  };

  const handleAddMistake = (mistakeData: Omit<Mistake, 'id'>) => {
    const newMistake: Mistake = {
      ...mistakeData,
      id: Math.random().toString(36).substring(7)
    };
    setFormData(prev => ({ ...prev, mistakes: [...prev.mistakes, newMistake] }));
  };

  const handleLog = () => {
    if (!formData.subjectId) return alert("Please select a subject");
    if (!formData.userMark || !formData.totalMarks) return alert("Please enter marks");
    
    const paperId = `manual-${formData.subjectId}-${Date.now()}`;
    const timeInSeconds = (parseInt(formData.mins || '0') * 60) + parseInt(formData.secs || '0');

    onLog({
      paperId,
      subjectId: formData.subjectId,
      status: PaperStatus.COMPLETED,
      userMark: parseFloat(formData.userMark),
      totalMarks: parseFloat(formData.totalMarks),
      score: percentage || 0,
      grade: formData.grade as Grade,
      timeTaken: timeInSeconds || undefined,
      dateCompleted: formData.dateCompleted,
      mistakes: formData.mistakes,
      year: parseInt(formData.year) || undefined,
      session: formData.session || 'Log Session',
      variant: parseInt(formData.variant) || undefined,
      component: formData.paperType || 'Exam'
    });
    handleClear();
    alert("Past paper session saved to history.");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-700 pb-20">
      
      {/* Paper Details Card */}
      <div className="bg-white dark:bg-[#0A0A0B] p-10 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-[#161616] transition-all">
        <div className="flex items-center gap-4 mb-10">
          <div className="bg-[#EEF4FF] dark:bg-blue-900/20 w-12 h-12 rounded-2xl flex items-center justify-center text-[#3B82F6]">
            <i className="far fa-file-alt text-xl"></i>
          </div>
          <h3 className="text-2xl font-black text-[#1E293B] dark:text-slate-100">Paper Details</h3>
        </div>

        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <FormGroup label="Subject">
              <div className="relative">
                <select 
                  value={formData.subjectId} 
                  onChange={(e) => setFormData({...formData, subjectId: e.target.value})} 
                  className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none appearance-none cursor-pointer"
                >
                  <option value="">Select subject</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
                <i className="fas fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-sm"></i>
              </div>
            </FormGroup>

            <FormGroup label="Paper Component">
              <div className="relative">
                {manualMode.paperType ? (
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Enter component..." 
                      autoFocus
                      value={formData.paperType} 
                      onChange={(e) => setFormData({...formData, paperType: e.target.value})} 
                      className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none"
                    />
                    <button onClick={() => setManualMode({...manualMode, paperType: false})} className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-500 text-xs font-black uppercase">Preset</button>
                  </div>
                ) : (
                  <>
                    <select 
                      value={formData.paperType} 
                      onChange={(e) => {
                        if (e.target.value === 'MANUAL') {
                          setManualMode({...manualMode, paperType: true});
                          setFormData({...formData, paperType: ''});
                        } else {
                          setFormData({...formData, paperType: e.target.value});
                        }
                      }} 
                      className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none appearance-none cursor-pointer"
                    >
                      <option value="">Select paper component</option>
                      <option value="Paper 1">Paper 1</option>
                      <option value="Paper 2">Paper 2</option>
                      <option value="Paper 3">Paper 3</option>
                      <option value="Paper 4">Paper 4</option>
                      <option value="MANUAL">Manual Entry...</option>
                    </select>
                    <i className="fas fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-sm"></i>
                  </>
                )}
              </div>
            </FormGroup>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormGroup label="Exam Year">
              <div className="relative">
                {manualMode.year ? (
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Enter year..." 
                      autoFocus
                      value={formData.year} 
                      onChange={(e) => setFormData({...formData, year: e.target.value})} 
                      className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none"
                    />
                    <button onClick={() => setManualMode({...manualMode, year: false})} className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-500 text-xs font-black uppercase">Preset</button>
                  </div>
                ) : (
                  <>
                    <select 
                      value={formData.year} 
                      onChange={(e) => {
                        if (e.target.value === 'OTHER') {
                          setManualMode({...manualMode, year: true});
                          setFormData({...formData, year: ''});
                        } else {
                          setFormData({...formData, year: e.target.value});
                        }
                      }} 
                      className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none appearance-none cursor-pointer"
                    >
                      <option value="">Select year</option>
                      {[2026, 2025, 2024, 2023, 2022, 2021, 2020].map(y => <option key={y} value={y}>{y}</option>)}
                      <option value="OTHER">Other...</option>
                    </select>
                    <i className="fas fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-sm"></i>
                  </>
                )}
              </div>
            </FormGroup>

            <FormGroup label="Exam Session">
              <div className="relative">
                {manualMode.session ? (
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Enter session..." 
                      autoFocus
                      value={formData.session} 
                      onChange={(e) => setFormData({...formData, session: e.target.value})} 
                      className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none"
                    />
                    <button onClick={() => setManualMode({...manualMode, session: false})} className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-500 text-xs font-black uppercase">Preset</button>
                  </div>
                ) : (
                  <>
                    <select 
                      value={formData.session} 
                      onChange={(e) => {
                        if (e.target.value === 'OTHER') {
                          setManualMode({...manualMode, session: true});
                          setFormData({...formData, session: ''});
                        } else {
                          setFormData({...formData, session: e.target.value});
                        }
                      }} 
                      className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none appearance-none cursor-pointer"
                    >
                      <option value="">Select session</option>
                      <option value="May/June">May/June</option>
                      <option value="Oct/Nov">Oct/Nov</option>
                      <option value="Feb/March">Feb/March</option>
                      <option value="OTHER">Other...</option>
                    </select>
                    <i className="fas fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-sm"></i>
                  </>
                )}
              </div>
            </FormGroup>

            <FormGroup label="Variant">
              <div className="relative">
                {manualMode.variant ? (
                  <div className="relative">
                    <input 
                      type="text" 
                      placeholder="Enter variant..." 
                      autoFocus
                      value={formData.variant} 
                      onChange={(e) => setFormData({...formData, variant: e.target.value})} 
                      className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none"
                    />
                    <button onClick={() => setManualMode({...manualMode, variant: false})} className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-500 text-xs font-black uppercase">Preset</button>
                  </div>
                ) : (
                  <>
                    <select 
                      value={formData.variant} 
                      onChange={(e) => {
                        if (e.target.value === 'OTHER') {
                          setManualMode({...manualMode, variant: true});
                          setFormData({...formData, variant: ''});
                        } else {
                          setFormData({...formData, variant: e.target.value});
                        }
                      }} 
                      className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none appearance-none cursor-pointer"
                    >
                      <option value="">Select variant</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3</option>
                      <option value="OTHER">Other...</option>
                    </select>
                    <i className="fas fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-sm"></i>
                  </>
                )}
              </div>
            </FormGroup>
          </div>
        </div>
      </div>

      {/* Performance & Mistakes Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-10">
          <div className="bg-white dark:bg-[#0A0A0B] p-10 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-[#161616] transition-colors">
            <div className="flex items-center gap-4 mb-10">
              <div className="bg-emerald-50 dark:bg-emerald-900/20 w-12 h-12 rounded-2xl flex items-center justify-center text-emerald-500">
                <i className="fas fa-chart-line text-xl"></i>
              </div>
              <h3 className="text-2xl font-black text-[#1E293B] dark:text-slate-100">Performance Data</h3>
            </div>

            <div className="flex flex-col md:flex-row items-center gap-10">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-8 w-full">
                <FormGroup label="Your Mark">
                  <input 
                    type="number" 
                    placeholder="e.g. 68" 
                    value={formData.userMark} 
                    onChange={(e) => setFormData({...formData, userMark: e.target.value})} 
                    className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none" 
                  />
                </FormGroup>
                <FormGroup label="Max Marks">
                  <input 
                    type="number" 
                    placeholder="e.g. 80" 
                    value={formData.totalMarks} 
                    onChange={(e) => setFormData({...formData, totalMarks: e.target.value})} 
                    className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none" 
                  />
                </FormGroup>
                <FormGroup label="GT">
                  <div className="relative">
                    <select 
                      value={formData.grade} 
                      onChange={(e) => setFormData({...formData, grade: e.target.value as Grade})} 
                      className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none appearance-none cursor-pointer"
                    >
                      <option value="">Select Grade</option>
                      {['A*', 'A', 'B', 'C', 'D', 'E', 'U'].map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                    <i className="fas fa-chevron-down absolute right-6 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs"></i>
                  </div>
                </FormGroup>
                <FormGroup label="Date Taken">
                   <input 
                    type="date" 
                    value={formData.dateCompleted} 
                    onChange={(e) => setFormData({...formData, dateCompleted: e.target.value})} 
                    className="w-full bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none" 
                  />
                </FormGroup>
                
                {/* Time Taken Field - Exactly as requested */}
                <div className="sm:col-span-2">
                  <FormGroup label="Time Taken" optional>
                    <div className="flex items-center gap-4">
                      <input 
                        type="number" 
                        placeholder="Mins" 
                        value={formData.mins}
                        onChange={(e) => setFormData({...formData, mins: e.target.value})}
                        className="flex-1 bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none text-center" 
                      />
                      <span className="text-slate-300 dark:text-slate-700 font-bold text-xl">:</span>
                      <input 
                        type="number" 
                        placeholder="Secs" 
                        value={formData.secs}
                        onChange={(e) => setFormData({...formData, secs: e.target.value})}
                        className="flex-1 bg-[#F5F8FF] dark:bg-[#111111] border-none rounded-[1.5rem] px-6 py-5 text-slate-700 dark:text-slate-200 font-bold outline-none text-center" 
                      />
                    </div>
                  </FormGroup>
                </div>
              </div>
              <div className="w-full md:w-52 h-40 bg-[#F5F8FF] dark:bg-slate-800/40 rounded-[3rem] flex flex-col items-center justify-center p-8 border border-blue-50/50 dark:border-[#161616] shadow-inner">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">PERCENTAGE</p>
                <p className="text-5xl font-black text-blue-600 tracking-tighter">{percentage !== null ? `${percentage}%` : '-'}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-8">
          <div className="bg-white dark:bg-[#0A0A0B] p-10 rounded-[2.5rem] shadow-sm border border-slate-100 dark:border-[#161616]">
            <div className="flex justify-between items-center mb-6">
                <h4 className="text-lg font-black uppercase tracking-tight text-slate-800 dark:text-slate-100">Improvement Log</h4>
                <span className="bg-blue-50 dark:bg-slate-800 px-3 py-1 rounded-full text-[10px] font-black text-blue-600 dark:text-slate-400">{formData.mistakes.length}</span>
            </div>
            
            <div className="space-y-4 mb-10 min-h-[120px]">
                {formData.mistakes.length === 0 ? (
                  <div className="py-8 text-center bg-slate-50/50 dark:bg-slate-800/20 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                    <p className="text-slate-400 text-xs font-medium italic">No blunders logged yet.</p>
                  </div>
                ) : (
                  formData.mistakes.map((m) => (
                    <div key={m.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-700 group">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-red-500/20 text-red-500 flex items-center justify-center text-[10px] font-black">Q{m.questionNumber}</div>
                        <div className="flex flex-col">
                           <p className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate max-w-[150px]">{m.description}</p>
                           {m.imageUrl && <span className="text-[8px] font-black text-blue-500 uppercase">Image Attached</span>}
                        </div>
                      </div>
                      <button onClick={() => setFormData(p => ({ ...p, mistakes: p.mistakes.filter(x => x.id !== m.id) }))} className="text-slate-300 hover:text-red-500"><i className="fas fa-times text-[10px]"></i></button>
                    </div>
                  ))
                )}
            </div>

            <button 
              onClick={() => setIsMistakeModalOpen(true)} 
              className="w-full py-5 rounded-[1.5rem] border border-slate-200 dark:border-slate-800 text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-50 dark:hover:bg-[#111111] transition-all"
            >
              <i className="fas fa-plus-circle text-blue-500"></i> RECORD MISTAKE
            </button>
          </div>

          <button 
            onClick={handleLog} 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black py-6 rounded-[2.5rem] shadow-2xl transition-all text-xl active:scale-[0.98]"
          >
            Confirm & Save Session
          </button>
        </div>
      </div>

      <MistakeModal 
        isOpen={isMistakeModalOpen} 
        onClose={() => setIsMistakeModalOpen(false)} 
        onSave={handleAddMistake} 
        paperName={subjects.find(s => s.id === formData.subjectId)?.name || 'Manual Log'} 
      />
    </div>
  );
};

export default LogPaperForm;
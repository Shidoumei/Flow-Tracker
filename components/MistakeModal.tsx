import React, { useState, useEffect, useRef } from 'react';
import { Mistake } from '../types';

interface MistakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (mistake: Omit<Mistake, 'id'>) => void;
  paperName: string;
}

const PRESET_CATEGORIES = ['Silly Error', 'Conceptual Gap', 'Time Management', 'Misread Question', 'Calculated Error'];

const MistakeModal: React.FC<MistakeModalProps> = ({ isOpen, onClose, onSave, paperName }) => {
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>('Silly Error');
  const [questionNumber, setQuestionNumber] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) {
      setDescription('');
      setQuestionNumber('');
      setImageUrl(undefined);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    if (!questionNumber.trim()) {
      setError('Question number is compulsory.');
      return;
    }
    onSave({ 
      category: category, 
      description: description.trim() || 'No specific details provided.', 
      questionNumber: questionNumber.trim(),
      imageUrl: imageUrl
    });
    onClose();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onload = (event) => {
            setImageUrl(event.target?.result as string);
          };
          reader.readAsDataURL(blob);
        }
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImageUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200" onPaste={handlePaste}>
      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
        <div className="p-8 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">Log a Mistake</h3>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{paperName}</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors"><i className="fas fa-times"></i></button>
        </div>
        
        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto scrollbar-hide">
          <div className="grid grid-cols-3 gap-4">
             <div className="col-span-1 space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Q# *</label>
                <input type="text" placeholder="e.g. 4a" value={questionNumber} onChange={(e) => setQuestionNumber(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-4 py-4 text-slate-700 dark:text-slate-200 font-bold outline-none focus:ring-4 focus:ring-blue-500/5 transition-all" />
             </div>
             <div className="col-span-2 space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">CATEGORY *</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-5 py-4 text-slate-700 dark:text-slate-200 font-bold outline-none appearance-none cursor-pointer">
                  {PRESET_CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
             </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">WHAT WENT WRONG?</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="e.g., Forgot to convert km/h to m/s" rows={3} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-6 py-4 text-slate-700 dark:text-slate-200 font-bold outline-none resize-none focus:ring-4 focus:ring-blue-500/5 transition-all" />
          </div>

          <div className="space-y-3">
             <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">IMAGE ATTACHMENT</label>
             {imageUrl ? (
               <div className="relative group rounded-[2rem] overflow-hidden border-2 border-blue-100 dark:border-blue-900/30">
                 <img src={imageUrl} alt="Mistake preview" className="w-full h-auto max-h-48 object-contain bg-slate-50 dark:bg-slate-800/50" />
                 <button 
                  onClick={() => setImageUrl(undefined)}
                  className="absolute top-4 right-4 w-10 h-10 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                 >
                   <i className="fas fa-trash"></i>
                 </button>
               </div>
             ) : (
               <div 
                onClick={() => fileInputRef.current?.click()}
                className="py-10 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] flex flex-col items-center justify-center gap-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-all text-slate-400"
               >
                 <i className="fas fa-image text-4xl"></i>
                 <div className="text-center">
                    <p className="text-sm font-bold">Paste (Ctrl+V) or click to upload</p>
                    <p className="text-[10px] uppercase font-black tracking-widest opacity-50 mt-1">Screenshot of the question</p>
                 </div>
                 <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
               </div>
             )}
          </div>
          
          {error && <p className="text-[10px] font-black text-red-500 uppercase tracking-widest text-center">{error}</p>}
        </div>

        <div className="p-8 bg-slate-50 dark:bg-slate-800/30 flex gap-4 border-t border-slate-100 dark:border-slate-800">
          <button onClick={onClose} className="flex-1 px-6 py-4 rounded-2xl border border-slate-200 dark:border-slate-700 font-black text-slate-500 uppercase tracking-widest text-xs transition-colors hover:bg-white dark:hover:bg-slate-800">Cancel</button>
          <button onClick={handleSave} className="flex-1 bg-blue-600 text-white px-6 py-4 rounded-2xl font-black hover:bg-blue-700 shadow-lg text-xs uppercase tracking-widest transition-all active:scale-95">Save Record</button>
        </div>
      </div>
    </div>
  );
};

export default MistakeModal;
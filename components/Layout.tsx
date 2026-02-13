import React, { useState, useEffect } from 'react';
import { ThemeMode } from '../App';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: 'performance' | 'subjects' | 'topical' | 'manage' | 'history' | 'planner' | 'tracker';
  setActiveTab: (tab: 'performance' | 'subjects' | 'topical' | 'manage' | 'history' | 'planner' | 'tracker') => void;
  theme: ThemeMode;
  setTheme: (val: ThemeMode) => void;
  user: { name: string; email: string };
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, theme, setTheme, user, onLogout }) => {
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [savePulse, setSavePulse] = useState(false);

  useEffect(() => {
    setSavePulse(true);
    const timer = setTimeout(() => setSavePulse(false), 1000);
    return () => clearTimeout(timer);
  }, [children]);

  const cycleTheme = () => {
    if (theme === 'light') setTheme('void');
    else if (theme === 'void') setTheme('shrine');
    else if (theme === 'shrine') setTheme('gold');
    else setTheme('light');
  };

  const getThemeIcon = () => {
    if (theme === 'light') return 'fa-sun';
    if (theme === 'void') return 'fa-moon';
    if (theme === 'shrine') return 'fa-fire-alt';
    return 'fa-crown';
  };

  const getThemeLabel = () => {
    if (theme === 'light') return 'Light';
    if (theme === 'void') return 'Void';
    if (theme === 'shrine') return 'Shrine';
    return 'Gold';
  };

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-400`}>
      {/* Sidebar */}
      <aside className="w-full md:w-72 border-r flex-shrink-0 transition-all flex flex-col z-20">
        <div className="p-8">
          <div className="flex items-center gap-4 mb-12">
            <div className="bg-blue-600 w-12 h-12 rounded-2xl flex items-center justify-center text-white text-2xl shadow-xl shadow-blue-500/10 transition-all">
              <i className="fas fa-graduation-cap"></i>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-[var(--text-main)] uppercase">Flow Tracker</h1>
              <p className="text-[9px] font-black text-blue-500 uppercase tracking-[0.3em] leading-none mt-1.5 opacity-80">by Saad Khan</p>
            </div>
          </div>
          
          <nav className="space-y-2.5">
            <NavItem icon="fa-calendar-check" label="Daily PPQ" active={activeTab === 'planner'} onClick={() => setActiveTab('planner')} />
            <NavItem icon="fa-table-cells-large" label="Performance" active={activeTab === 'performance'} onClick={() => setActiveTab('performance')} />
            <NavItem icon="fa-list-check" label="Study Tracker" active={activeTab === 'tracker'} onClick={() => setActiveTab('tracker')} />
            <NavItem icon="fa-file-lines" label="Log Past Paper" active={activeTab === 'subjects'} onClick={() => setActiveTab('subjects')} />
            <NavItem icon="fa-layer-group" label="Log Topical" active={activeTab === 'topical'} onClick={() => setActiveTab('topical')} />
            <NavItem icon="fa-clock-rotate-left" label="History" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
            <NavItem icon="fa-window-maximize" label="Manage Subjects" active={activeTab === 'manage'} onClick={() => setActiveTab('manage')} />
          </nav>
        </div>
        
        <div className="mt-auto p-8 space-y-6">
          <button 
            onClick={(e) => { e.preventDefault(); onLogout(); }} 
            className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl text-[var(--text-muted)] hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all group"
          >
            <i className="fas fa-right-from-bracket text-lg group-hover:scale-110 transition-transform"></i>
            <span className="text-sm font-black uppercase tracking-widest">Sign Out</span>
          </button>
          
          <div className="bg-[var(--bg-input)] rounded-[2rem] p-6 border border-[var(--border-main)] backdrop-blur-sm">
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-2">Study Tip</p>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed font-medium italic">Identification of recurring weaknesses is the first step to mastery.</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="backdrop-blur-md border-b px-10 py-6 sticky top-0 z-10 flex justify-between items-center transition-all bg-[var(--bg-surface)]">
          <div className="flex items-center gap-5">
            <h2 className="text-lg font-black text-[var(--text-main)] uppercase tracking-tight">
              {activeTab === 'planner' ? 'Daily PPQ' :
               activeTab === 'performance' ? 'Performance Insights' : 
               activeTab === 'tracker' ? 'Topical Todo List' :
               activeTab === 'subjects' ? 'Log Past Paper' : 
               activeTab === 'topical' ? 'Log Topical Revision' :
               activeTab === 'history' ? 'Past Paper History' :
               'Manage Subjects'}
            </h2>
            <div className={`hidden lg:flex items-center gap-2.5 px-3.5 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 rounded-full border border-emerald-100/50 dark:border-emerald-900/40 transition-all duration-700 ${savePulse ? 'scale-105 border-emerald-400' : 'opacity-80'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${savePulse ? 'bg-emerald-400' : 'bg-emerald-500'} animate-pulse`}></span>
              <span className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.2em]">
                {savePulse ? 'Saving...' : 'Synced'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-6">
            <button 
              onClick={cycleTheme}
              className="p-2.5 px-5 h-11 rounded-2xl flex items-center gap-3 transition-all border border-[var(--border-main)] bg-[var(--bg-main)] hover:bg-[var(--hover-bg)]"
              title={`Theme: ${getThemeLabel()}`}
            >
              <i className={`fas ${getThemeIcon()} text-[var(--text-main)]`}></i>
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline text-[var(--text-main)]">{getThemeLabel()}</span>
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-4 p-1.5 pr-4 rounded-2xl hover:bg-[var(--hover-bg)] transition-all group"
              >
                <div className="w-10 h-10 rounded-2xl bg-[var(--bg-main)] border border-[var(--border-main)] flex items-center justify-center text-[var(--text-main)] font-black text-sm shadow-inner transition-all group-hover:border-blue-400">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="hidden sm:block text-right">
                  <p className="text-xs font-black text-[var(--text-main)] leading-tight uppercase tracking-tight">{user.name}</p>
                  <p className="text-[10px] text-[var(--text-muted)] font-bold leading-tight mt-0.5">Account Settings</p>
                </div>
                <i className={`fas fa-chevron-down text-[10px] text-[var(--text-muted)] transition-transform ${showProfileMenu ? 'rotate-180' : ''}`}></i>
              </button>

              {showProfileMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)}></div>
                  <div className="absolute right-0 mt-4 w-60 bg-[var(--bg-surface)] rounded-[2rem] shadow-2xl border border-[var(--border-main)] py-4 z-50 animate-in fade-in zoom-in-95 duration-300 origin-top-right">
                    <div className="px-6 py-3 mb-3 border-b border-[var(--border-main)]">
                      <p className="text-xs font-black text-[var(--text-main)] uppercase">{user.name}</p>
                      <p className="text-[10px] text-[var(--text-muted)] truncate mt-0.5">{user.email}</p>
                    </div>
                    <button onClick={() => { setShowProfileMenu(false); onLogout(); }} className="w-full flex items-center gap-4 px-6 py-4 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors font-black uppercase tracking-widest text-left">
                      <i className="fas fa-right-from-bracket"></i> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>
        
        <div className="p-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active, onClick }: { icon: string, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-5 px-5 py-4 rounded-2xl transition-all duration-400 group relative ${
      active 
        ? 'bg-blue-600 text-white font-black shadow-xl shadow-blue-500/10'
        : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--hover-bg)]'
    }`}
  >
    <div className={`flex items-center justify-center w-6 h-6 transition-transform ${active ? 'scale-110' : 'group-hover:scale-110'}`}>
      <i className={`fas ${icon} text-lg ${active ? '' : 'text-[var(--text-muted)] group-hover:text-blue-500'}`}></i>
    </div>
    <span className="text-sm uppercase tracking-wider">{label}</span>
    {active && <div className="absolute right-4 w-1.5 h-1.5 rounded-full bg-white"></div>}
  </button>
);

export default Layout;
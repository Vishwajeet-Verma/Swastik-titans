import React, { useState, useEffect } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { 
  ShieldCheck, 
  Search, 
  Sparkles, 
  UserCheck, 
  GraduationCap, 
  RotateCcw, 
  Bell, 
  Menu, 
  Moon, 
  Sun, 
  Cloud,
  RefreshCw,
  ExternalLink,
  ChevronDown,
  LogOut,
  User,
  Lock,
  KeyRound
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

export const Navbar = ({ toggleSidebar }) => {
  const { 
    currentView, 
    setCurrentView, 
    userRole, 
    setUserRole, 
    stats, 
    students, 
    loggedInStudent,
    studentLogout,
    isAdminAuthenticated,
    adminLogout,
    openStudentModal, 
    resetToDefaultData,
    institutionSettings,
    cloudSyncStatus,
    syncToNetlifyCloud
  } = useFeeGuard();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);

  // Theme State
  const [isDark, setIsDark] = useState(() => {
    try {
      return localStorage.getItem('swastik_titans_theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Toggle Theme between Light and Dark mode
  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      try {
        localStorage.setItem('swastik_titans_theme', 'dark');
      } catch (e) {}
    } else {
      document.documentElement.classList.remove('dark');
      try {
        localStorage.setItem('swastik_titans_theme', 'light');
      } catch (e) {}
    }
  };

  // Only Admin can search students
  const filteredStudents = (userRole === 'admin' && isAdminAuthenticated && searchQuery.trim() !== '') ? students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 5) : [];

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          
          {/* Left: Mobile Menu + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleSidebar}
              className="lg:hidden p-2 rounded-xl text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div 
              onClick={() => setCurrentView('landing')}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-500 text-white flex items-center justify-center font-black text-lg shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform">
                ST
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1.5">
                  <span className="font-black text-base tracking-tight text-slate-900 dark:text-white">
                    Swastik Titans
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 font-mono">
                    2.0
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 font-medium tracking-wide">
                  Automated Fee Collection
                </div>
              </div>
            </div>
          </div>

          {/* Center: Search (Only visible to Authenticated Admin) */}
          {userRole === 'admin' && isAdminAuthenticated ? (
            <div className="hidden md:flex flex-1 max-w-md relative">
              <div className="relative w-full">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search students, roll no, email..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSearchResults(true);
                  }}
                  onFocus={() => setShowSearchResults(true)}
                  className="w-full pl-10 pr-4 py-2 text-xs rounded-2xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all font-medium"
                />
              </div>

              {/* Search Dropdown Popup */}
              {showSearchResults && filteredStudents.length > 0 && (
                <div className="absolute top-full mt-2 left-0 right-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-2 z-50 animate-fade-in space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1">Matching Students</div>
                  {filteredStudents.map(s => (
                    <div
                      key={s.id}
                      onClick={() => {
                        openStudentModal(s.id);
                        setShowSearchResults(false);
                        setSearchQuery('');
                      }}
                      className="p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer flex items-center justify-between transition-colors text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-800 dark:text-slate-200">{s.name}</div>
                        <div className="text-[10px] text-slate-400">{s.id} • {s.course}</div>
                      </div>
                      <div className="text-right font-mono font-bold text-slate-700 dark:text-slate-300">
                        {formatCurrency(s.pendingAmount)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-500 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Official Student & Institutional Fee Portal</span>
            </div>
          )}

          {/* Right: Actions, Role Selector & Theme Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Student Logged In Indicator */}
            {userRole === 'student' ? (
              <div className="flex items-center gap-2">
                {loggedInStudent ? (
                  <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-900 py-1 px-2.5 rounded-xl">
                    <User className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                      {loggedInStudent.name.split(' ')[0]} ({loggedInStudent.id})
                    </span>
                    <button
                      onClick={studentLogout}
                      className="text-slate-400 hover:text-rose-600 ml-1"
                      title="Log Out"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setUserRole('student');
                      setCurrentView('student-portal');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20"
                  >
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Student Login</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    setUserRole('admin');
                    setCurrentView('dashboard');
                  }}
                  className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center gap-1"
                >
                  <Lock className="w-3 h-3 text-brand-600" />
                  <span>Admin Login</span>
                </button>
              </div>
            ) : (
              /* Admin Role Controls */
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setUserRole('student');
                    setCurrentView('student-portal');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 hover:scale-105 transition-all"
                  title="Open Student Portal"
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Student Portal</span>
                  <span className="sm:hidden">Student</span>
                </button>

                {isAdminAuthenticated ? (
                  <div className="flex items-center gap-1.5 bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-900 py-1 px-2.5 rounded-xl">
                    <span className="w-2 h-2 rounded-full bg-brand-600 animate-pulse"></span>
                    <span className="text-xs font-bold text-brand-800 dark:text-brand-300 font-mono">
                      Admin: Vashu
                    </span>
                    <button
                      onClick={adminLogout}
                      className="text-slate-400 hover:text-rose-600 ml-1"
                      title="Log Out of Admin Panel"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setUserRole('admin');
                      setCurrentView('dashboard');
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/30"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Admin Login</span>
                  </button>
                )}
              </div>
            )}

            {/* 🌗 Theme Switcher Button (Dark / Light Mode) */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-amber-400 transition-all shadow-sm flex items-center justify-center"
              title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
              aria-label="Toggle Website Theme"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400 animate-spin" style={{ animationDuration: '10s' }} />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

          </div>

        </div>
      </div>
    </header>
  );
};

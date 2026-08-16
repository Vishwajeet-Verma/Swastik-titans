import React from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import {
  LayoutDashboard,
  Users,
  CreditCard,
  AlertOctagon,
  BrainCircuit,
  BellRing,
  FileSpreadsheet,
  BarChart3,
  UploadCloud,
  GraduationCap,
  Settings,
  Home,
  ShieldAlert,
  HelpCircle,
  ExternalLink,
  LogOut,
  UserCheck,
  Lock,
  QrCode,
  KeyRound
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const { 
    currentView, 
    setCurrentView, 
    stats, 
    userRole, 
    setUserRole, 
    loggedInStudent,
    studentLogout,
    isAdminAuthenticated,
    adminLogout 
  } = useFeeGuard();

  const adminNavItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
    { id: 'students', label: 'Students', icon: Users, count: stats.totalStudents },
    { id: 'payments', label: 'Payments', icon: CreditCard, badge: null },
    { id: 'defaulters', label: 'Defaulters', icon: AlertOctagon, count: stats.defaulterCount, danger: true },
    { id: 'smart-risk', label: 'Smart Risk', icon: BrainCircuit, count: stats.highRiskCount, highlight: true },
    { id: 'reminders', label: 'Reminders', icon: BellRing, badge: 'Auto' },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, badge: null },
    { id: 'csv-manager', label: 'CSV Upload', icon: UploadCloud, badge: null },
    { id: 'settings', label: 'Settings', icon: Settings, badge: null },
  ];

  const handleNavClick = (id) => {
    setCurrentView(id);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Navigation list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1.5">
          
          {/* Landing Page Link */}
          <button
            onClick={() => handleNavClick('landing')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
              currentView === 'landing'
                ? 'bg-brand-50 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 font-bold'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <Home className="w-4 h-4 text-slate-400" />
              <span>Landing Page</span>
            </div>
            <span className="text-[10px] text-slate-400">Home</span>
          </button>

          {/* ======================================================== */}
          {/* CASE 1: STUDENT ROLE -> SHOW ONLY STUDENT NAVIGATION     */}
          {/* ======================================================== */}
          {userRole === 'student' ? (
            <div className="pt-3 space-y-2">
              <div className="text-[10px] uppercase font-bold text-slate-400 px-3 pb-1 tracking-wider">
                My Student Services
              </div>

              <button
                onClick={() => handleNavClick('student-portal')}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  currentView === 'student-portal'
                    ? 'bg-emerald-600 text-white shadow-sm font-bold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-3">
                  <GraduationCap className="w-4 h-4" />
                  <span>My Fee Dashboard & UPI</span>
                </div>
                <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded font-bold">
                  Active
                </span>
              </button>

              {loggedInStudent && (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs space-y-1 mt-3">
                  <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                    <span>Logged In Student</span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white truncate">
                    {loggedInStudent.name}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    {loggedInStudent.id} • {loggedInStudent.course}
                  </div>

                  <button
                    onClick={studentLogout}
                    className="w-full mt-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => {
                    setUserRole('admin');
                    handleNavClick('dashboard');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 transition-colors"
                >
                  <Lock className="w-4 h-4 text-brand-600" />
                  <span>Admin Command Center</span>
                </button>
              </div>

            </div>
          ) : (
            /* ==================================================== */
            /* CASE 2: ADMIN ROLE -> SHOW ALL INSTITUTIONAL TOOLS  */
            /* ==================================================== */
            <>
              <div className="text-[10px] uppercase font-bold text-slate-400 px-3 pt-2 pb-1 tracking-wider">
                Admin Management
              </div>

              {/* If not authenticated yet, prompt login */}
              {!isAdminAuthenticated ? (
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs space-y-2 my-2">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-200">
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Authentication Required</span>
                  </div>
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-snug">
                    Enter Admin ID & Password to unlock institutional records.
                  </p>
                  <button
                    onClick={() => handleNavClick('dashboard')}
                    className="w-full py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <KeyRound className="w-3 h-3" />
                    <span>Login as Admin</span>
                  </button>
                </div>
              ) : null}

              {adminNavItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentView === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-sm shadow-brand-600/30 font-bold'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-white' : item.danger ? 'text-rose-500' : item.highlight ? 'text-amber-500' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.count !== undefined && item.count !== null && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : item.danger
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                            : item.highlight
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}

                    {item.badge && (
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${isActive ? 'bg-white/20 text-white' : 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300'}`}>
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Admin Session Box if Logged In */}
              {isAdminAuthenticated && (
                <div className="p-3.5 rounded-2xl bg-brand-50/70 dark:bg-brand-950/40 border border-brand-200 dark:border-brand-900 text-xs space-y-1.5 mt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-brand-900 dark:text-brand-200 text-xs">
                      Admin: Vashu 🔐
                    </span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Full Institutional Privileges
                  </div>

                  <button
                    onClick={adminLogout}
                    className="w-full mt-2 py-1.5 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Lock & Sign Out</span>
                  </button>
                </div>
              )}

              <div className="pt-4 pb-2">
                <div className="text-[10px] uppercase font-bold text-slate-400 px-3 pb-2 tracking-wider">
                  Student Portal
                </div>

                <button
                  onClick={() => {
                    setUserRole('student');
                    handleNavClick('student-portal');
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    currentView === 'student-portal'
                      ? 'bg-emerald-600 text-white shadow-sm font-bold'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <GraduationCap className="w-4 h-4 text-emerald-500" />
                    <span>Student Portal View</span>
                  </div>
                  <span className="text-[10px] px-1.5 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded font-bold">
                    UPI Pay
                  </span>
                </button>
              </div>
            </>
          )}

        </div>

        {/* Bottom Banner */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="bg-gradient-to-br from-brand-900 to-slate-900 p-3.5 rounded-xl text-white">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-brand-400" />
              <span className="text-xs font-bold">Proactive Collection</span>
            </div>
            <p className="text-[11px] text-slate-300 mt-1 leading-snug">
              Predict default risks before deadlines lapse with intelligent risk scoring.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

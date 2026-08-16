import React, { useState } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { StatusBadge } from '../common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { printStudentReceipt } from '../../utils/receiptGenerator';
import { Modal } from '../common/Modal';
import { 
  GraduationCap, 
  CreditCard, 
  QrCode, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Download, 
  Printer, 
  Bell, 
  ShieldCheck, 
  Sparkles, 
  Smartphone, 
  Wallet, 
  UserPlus, 
  LogIn, 
  LogOut,
  Edit3, 
  Save, 
  Phone, 
  Mail, 
  User, 
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  RefreshCw,
  Copy,
  Check,
  Shield
} from 'lucide-react';

export const StudentPortalView = () => {
  const { 
    loggedInStudent,
    studentLogin,
    studentLogout,
    registerStudent,
    updateStudentProfile,
    recordPayment,
    institutionSettings,
    setUserRole,
    setCurrentView,
    addToast
  } = useFeeGuard();

  // Auth Screen State (when not logged in)
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register'
  
  // Login Form State
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Registration Form State
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regForm, setRegForm] = useState({
    name: '',
    id: '',
    course: 'BCA',
    year: '1st Year',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    guardianPhone: '',
    totalFee: 60000,
    paidAmount: 0,
    dueDate: '2026-08-25'
  });

  // Payment Gateway Modal State
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [selectedPayMethod, setSelectedPayMethod] = useState('UPI'); // 'UPI' | 'CARD' | 'NETBANKING'
  const [isProcessingPay, setIsProcessingPay] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    phone: '',
    email: '',
    guardianPhone: ''
  });

  const handleStartEditProfile = () => {
    if (!loggedInStudent) return;
    setProfileForm({
      phone: loggedInStudent.phone || '',
      email: loggedInStudent.email || '',
      guardianPhone: loggedInStudent.guardianPhone || ''
    });
    setIsEditingProfile(true);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!loggedInStudent) return;
    if (profileForm.phone && profileForm.phone.length !== 10) {
      addToast('Invalid Mobile Number', 'Mobile number must be exactly 10 digits.', 'warning');
      return;
    }
    if (profileForm.guardianPhone && profileForm.guardianPhone.length !== 10) {
      addToast('Invalid Guardian Number', 'Guardian mobile number must be exactly 10 digits.', 'warning');
      return;
    }
    updateStudentProfile(loggedInStudent.id, profileForm);
    setIsEditingProfile(false);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setTimeout(() => {
      const res = studentLogin(loginIdentifier, loginPassword);
      setIsLoggingIn(false);
      if (res.success) {
        setLoginIdentifier('');
        setLoginPassword('');
      }
    }, 400);
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regForm.name.trim()) {
      addToast('Name Required', 'Please enter your full name.', 'warning');
      return;
    }
    if (!regForm.email.trim()) {
      addToast('Email Required', 'Please enter your email address.', 'warning');
      return;
    }
    if (!regForm.password || regForm.password.length < 6) {
      addToast('Password Too Short', 'Password must be at least 6 characters.', 'warning');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      addToast('Password Mismatch', 'Password and Confirm Password do not match.', 'error');
      return;
    }

    if (!regForm.phone || regForm.phone.length !== 10) {
      addToast('Invalid Mobile Number', 'Mobile number must be exactly 10 digits.', 'warning');
      return;
    }
    if (regForm.guardianPhone && regForm.guardianPhone.length !== 10) {
      addToast('Invalid Guardian Number', 'Guardian mobile number must be exactly 10 digits.', 'warning');
      return;
    }

    await registerStudent(regForm);
  };

  const handleCopyUpi = () => {
    navigator.clipboard.writeText('swastik.titans@upi');
    setCopiedUpi(true);
    addToast('UPI ID Copied', 'swastik.titans@upi copied to clipboard.', 'info');
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  const handleSimulatePayment = () => {
    if (!loggedInStudent) return;
    const amountToPay = Number(payAmount) || loggedInStudent.pendingAmount;
    if (amountToPay <= 0) return;

    setIsProcessingPay(true);
    setTimeout(() => {
      setIsProcessingPay(false);
      recordPayment(loggedInStudent.id, amountToPay, `Online ${selectedPayMethod}`);
      setIsPayModalOpen(false);
      setPayAmount('');
    }, 1200);
  };

  // ==========================================
  // CASE 1: NOT LOGGED IN -> SECURE AUTH GATE
  // ==========================================
  if (!loggedInStudent) {
    return (
      <div className="max-w-xl mx-auto py-8 px-4 pb-16">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
          
          {/* Header */}
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-400 text-white mx-auto flex items-center justify-center shadow-glow-primary">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Swastik Titans Student Portal
            </h1>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Secure private portal for fee tracking, online UPI payment, and official fee receipts.
            </p>
          </div>

          {/* Tab Switcher: Login vs Register */}
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setAuthTab('login')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                authTab === 'login'
                  ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>Student Login</span>
            </button>

            <button
              type="button"
              onClick={() => setAuthTab('register')}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                authTab === 'register'
                  ? 'bg-white dark:bg-slate-900 text-brand-700 dark:text-brand-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>New Registration</span>
            </button>
          </div>

          {/* TAB 1: LOGIN FORM */}
          {authTab === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4 pt-1">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  Registered Email or Student ID / Roll Number
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="e.g. rahul@college.edu or STU001"
                    className="w-full pl-9 pr-4 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  Account Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showLoginPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold focus:outline-none focus:border-brand-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2 hover:scale-[1.01] transition-all disabled:opacity-50"
              >
                {isLoggingIn ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <LogIn className="w-4 h-4" />
                )}
                <span>Sign In to My Student Portal</span>
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setAuthTab('register')}
                  className="text-xs text-brand-600 dark:text-brand-400 font-bold hover:underline"
                >
                  Don't have an account yet? Register here →
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: REGISTRATION FORM */}
          {authTab === 'register' && (
            <form onSubmit={handleRegisterSubmit} className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={regForm.name}
                    onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                    placeholder="e.g. Rahul Sharma"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Roll No / Student ID</label>
                  <input
                    type="text"
                    value={regForm.id}
                    onChange={(e) => setRegForm({ ...regForm, id: e.target.value })}
                    placeholder="e.g. STU001 (or auto)"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Department / Course *</label>
                  <select
                    value={regForm.course}
                    onChange={(e) => setRegForm({ ...regForm, course: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
                  >
                    <option value="BCA">BCA (Computer Applications)</option>
                    <option value="B.Tech">B.Tech (Computer Science & Eng)</option>
                    <option value="BBA">BBA (Business Administration)</option>
                    <option value="MBA">MBA (Master of Business Admin)</option>
                    <option value="MCA">MCA (Master of Computer App)</option>
                    <option value="B.Sc IT">B.Sc (Information Tech)</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Academic Year *</label>
                  <select
                    value={regForm.year}
                    onChange={(e) => setRegForm({ ...regForm, year: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Email Address (Login ID) *</label>
                  <input
                    type="email"
                    required
                    value={regForm.email}
                    onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                    placeholder="rahul@college.edu"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Create Password (min 6 chars) *</label>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={regForm.password}
                      onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full p-2.5 pr-9 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
                    >
                      {showRegPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Confirm Password *</label>
                  <input
                    type={showRegPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={regForm.confirmPassword}
                    onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                    placeholder="••••••••"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">WhatsApp / Mobile (10 Digits) *</label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={regForm.phone}
                    onChange={(e) => setRegForm({ ...regForm, phone: e.target.value.replace(/[^0-9]/g, '').slice(0, 10) })}
                    placeholder="e.g. 9876543210"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Guardian Mobile (10 Digits)</label>
                  <input
                    type="tel"
                    maxLength={10}
                    value={regForm.guardianPhone}
                    onChange={(e) => setRegForm({ ...regForm, guardianPhone: e.target.value.replace(/[^0-9]/g, '').slice(0, 10) })}
                    placeholder="e.g. 9811122334"
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block">Semester Tuition Fee (Fixed)</label>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                      🔒 Fixed ₹60,000
                    </span>
                  </div>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value="₹60,000 (Standard Semester Fee)"
                    className="w-full p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono font-bold cursor-not-allowed select-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Payment Due Date *</label>
                  <input
                    type="date"
                    required
                    value={regForm.dueDate}
                    onChange={(e) => setRegForm({ ...regForm, dueDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                  />
                </div>

              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2 hover:scale-[1.01] transition-all mt-3"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Register</span>
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className="text-xs text-brand-600 dark:text-brand-400 font-bold hover:underline"
                >
                  Already have an account? Sign in →
                </button>
              </div>
            </form>
          )}

          {/* Admin Back Link */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-center">
            <button
              onClick={() => {
                setUserRole('admin');
                setCurrentView('dashboard');
              }}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 font-semibold"
            >
              ← Switch to Institutional Admin Command Center
            </button>
          </div>

        </div>
      </div>
    );
  }

  // =========================================================================
  // CASE 2: LOGGED IN STUDENT -> STRICTLY PRIVATE PERSONAL DASHBOARD ONLY
  // =========================================================================
  return (
    <div className="space-y-8 pb-12">
      
      {/* 1. Private Student Header & Sign Out Bar (NO SWITCHER FOR OTHER STUDENTS) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-subtle">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-600 to-emerald-400 text-white flex items-center justify-center font-black text-2xl shadow-glow-primary">
            {loggedInStudent.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                {loggedInStudent.name}
              </h1>
              <span className="px-2 py-0.5 rounded-lg text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                {loggedInStudent.id}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {loggedInStudent.course} • {loggedInStudent.year} • {institutionSettings.collegeName}
            </p>
          </div>
        </div>

        {/* Private Actions: Pay + Sign Out */}
        <div className="flex items-center gap-2.5">
          {loggedInStudent.pendingAmount > 0 ? (
            <button
              onClick={() => {
                setPayAmount(String(loggedInStudent.pendingAmount));
                setIsPayModalOpen(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/30 flex items-center gap-1.5 hover:scale-105 transition-all"
            >
              <QrCode className="w-4 h-4" />
              <span>Pay Fees via UPI</span>
            </button>
          ) : (
            <span className="px-4 py-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>All Dues Paid</span>
            </span>
          )}

          <button
            onClick={studentLogout}
            className="px-3.5 py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-bold flex items-center gap-1.5 transition-colors"
            title="Log Out of your Student Portal"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* 2. Outstanding Dues Banner */}
      <div className={`p-6 sm:p-8 rounded-3xl border text-white shadow-xl ${
        loggedInStudent.pendingAmount > 0 
          ? loggedInStudent.daysOverdue > 0 
            ? 'bg-gradient-to-r from-rose-950 via-slate-900 to-slate-900 border-rose-900/60'
            : 'bg-gradient-to-r from-slate-900 to-slate-950 border-slate-800'
          : 'bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 border-emerald-900/60'
      }`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                loggedInStudent.pendingAmount > 0
                  ? loggedInStudent.daysOverdue > 0
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                    : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              }`}>
                Status: {loggedInStudent.pendingAmount > 0 ? (loggedInStudent.daysOverdue > 0 ? `🚨 ${loggedInStudent.daysOverdue} Days Overdue` : '⏰ Pending Due Soon') : '✓ Cleared'}
              </span>
              <span className="text-xs text-slate-400 font-mono">Academic Term Fall 2026</span>
            </div>

            <div>
              <span className="text-xs uppercase font-bold text-slate-400 tracking-wider">
                {loggedInStudent.fineAmount > 0 ? 'Total Payable (Tuition + Late Fine)' : 'Outstanding Balance'}
              </span>
              <div className="text-4xl sm:text-5xl font-black font-mono tracking-tight mt-1 text-white">
                {formatCurrency(loggedInStudent.totalPayableWithFine || loggedInStudent.pendingAmount)}
              </div>
              {loggedInStudent.fineAmount > 0 && (
                <div className="flex items-center gap-2 mt-1.5 text-xs text-amber-300 font-mono font-bold">
                  <span>Base Due: {formatCurrency(loggedInStudent.pendingAmount)}</span>
                  <span>+</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Late Fine: +{formatCurrency(loggedInStudent.fineAmount)}
                  </span>
                </div>
              )}
              {loggedInStudent.isFineWaived && (
                <div className="mt-1.5 text-xs text-emerald-300 font-bold flex items-center gap-1">
                  <span>🟢 Late fine has been waived by college administration (₹0).</span>
                </div>
              )}
            </div>

            <p className="text-xs text-slate-300 max-w-lg leading-relaxed">
              {loggedInStudent.pendingAmount > 0 ? (
                <span>
                  Official payment deadline was <strong>{formatDate(loggedInStudent.dueDate)}</strong>. {loggedInStudent.daysOverdue > 0 ? `${loggedInStudent.daysOverdue} days overdue.` : 'Pay on time to keep records clear.'}
                </span>
              ) : (
                <span>
                  All tuition and administrative fees for this academic semester are fully settled. You have full examination clearance.
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {loggedInStudent.pendingAmount > 0 && (
              <button
                onClick={() => {
                  setPayAmount(String(loggedInStudent.totalPayableWithFine || loggedInStudent.pendingAmount));
                  setIsPayModalOpen(true);
                }}
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-extrabold text-sm shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-2 hover:scale-105 transition-all"
              >
                <QrCode className="w-5 h-5" />
                <span>Pay ₹{(loggedInStudent.totalPayableWithFine || loggedInStudent.pendingAmount).toLocaleString('en-IN')} via UPI</span>
              </button>
            )}

            {loggedInStudent.paymentHistory?.length > 0 && (
              <button
                onClick={() => printStudentReceipt(loggedInStudent, loggedInStudent.paymentHistory[0])}
                className="px-5 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 flex items-center justify-center gap-2 transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>Print Official Receipt</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Fee Breakdown & Student Profile Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Fee Overview Cards */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
          <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
            Semester Fee Breakdown
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Total Fee</span>
              <div className="text-lg font-black text-slate-900 dark:text-white font-mono mt-1">
                {formatCurrency(loggedInStudent.totalFee)}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-emerald-600 uppercase">Paid So Far</span>
              <div className="text-lg font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">
                {formatCurrency(loggedInStudent.paidAmount)}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-rose-600 uppercase">Remaining Dues</span>
              <div className="text-lg font-black text-rose-600 dark:text-rose-400 font-mono mt-1">
                {formatCurrency(loggedInStudent.pendingAmount)}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-[11px] font-bold text-slate-400 uppercase">Due Date</span>
              <div className="text-xs font-bold text-slate-900 dark:text-white font-mono mt-2">
                {formatDate(loggedInStudent.dueDate)}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-400 font-medium">
              Academic Program Clearance:
            </span>
            <span className="font-bold text-slate-900 dark:text-white">
              {loggedInStudent.pendingAmount === 0 ? '🟢 Full Clearance Approved' : '🟡 Pending Clearance'}
            </span>
          </div>
        </div>

        {/* Student Self-Management Contact Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              My Profile Details
            </h3>
            {!isEditingProfile ? (
              <button
                onClick={handleStartEditProfile}
                className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <button
                onClick={() => setIsEditingProfile(false)}
                className="text-xs font-bold text-slate-400 hover:text-slate-600"
              >
                Cancel
              </button>
            )}
          </div>

          {!isEditingProfile ? (
            <div className="space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Email (Login ID)</span>
                <span className="font-semibold text-slate-900 dark:text-white">{loggedInStudent.email || '—'}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Phone Number (WhatsApp)</span>
                <span className="font-semibold text-slate-900 dark:text-white">{loggedInStudent.phone || '—'}</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Guardian Emergency Contact</span>
                <span className="font-semibold text-slate-900 dark:text-white">{loggedInStudent.guardianPhone || '—'}</span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Email</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Phone / WhatsApp (10 Digits)</label>
                <input
                  type="tel"
                  maxLength={10}
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value.replace(/[^0-9]/g, '').slice(0, 10) })}
                  placeholder="10-digit mobile"
                  className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Guardian Mobile (10 Digits)</label>
                <input
                  type="tel"
                  maxLength={10}
                  value={profileForm.guardianPhone}
                  onChange={(e) => setProfileForm({ ...profileForm, guardianPhone: e.target.value.replace(/[^0-9]/g, '').slice(0, 10) })}
                  placeholder="10-digit mobile"
                  className="w-full p-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </form>
          )}
        </div>

      </div>

      {/* 4. Payment History Ledger */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              My Payment Receipts & Transaction Ledger
            </h3>
            <p className="text-xs text-slate-500">
              Tax-compliant official fee receipts generated for your payments.
            </p>
          </div>
          {loggedInStudent.paymentHistory?.length > 0 && (
            <button
              onClick={() => printStudentReceipt(loggedInStudent, loggedInStudent.paymentHistory[0])}
              className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
            >
              <Printer className="w-3.5 h-3.5" /> Print Latest Receipt
            </button>
          )}
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Txn Reference</th>
                <th className="p-3">Payment Mode</th>
                <th className="p-3 text-right">Amount</th>
                <th className="p-3 text-center">Status</th>
                <th className="p-3 text-right">Official Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loggedInStudent.paymentHistory && loggedInStudent.paymentHistory.length > 0 ? (
                loggedInStudent.paymentHistory.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="p-3 font-mono text-slate-500">{formatDate(t.date)}</td>
                    <td className="p-3 font-mono font-semibold text-slate-900 dark:text-white">{t.refNo || t.id}</td>
                    <td className="p-3 text-slate-700 dark:text-slate-300">{t.mode}</td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(t.amount)}
                    </td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        {t.status || 'Success'}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => printStudentReceipt(loggedInStudent, t)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-brand-600 dark:text-brand-400 hover:bg-slate-100 dark:hover:bg-slate-800 font-semibold text-[11px] inline-flex items-center gap-1"
                      >
                        <Printer className="w-3 h-3" /> Print PDF
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-8 text-slate-400 text-xs">
                    No fee payments recorded yet. Click "Pay Fees via UPI" above to clear dues.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Simulated Payment Gateway Modal */}
      <Modal
        isOpen={isPayModalOpen}
        onClose={() => setIsPayModalOpen(false)}
        title="Swastik Titans Secure Payment Gateway"
        subtitle={`Clearing fee dues for ${loggedInStudent.name} (${loggedInStudent.id})`}
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          
          {/* Custom Amount Input */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
              Payment Amount (INR)
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
              <input
                type="number"
                min="1"
                max={loggedInStudent.pendingAmount}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                placeholder={String(loggedInStudent.pendingAmount)}
                className="w-full pl-8 pr-4 py-2.5 text-sm rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono font-bold"
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
              <span>Total Pending: {formatCurrency(loggedInStudent.pendingAmount)}</span>
              <button
                type="button"
                onClick={() => setPayAmount(String(loggedInStudent.pendingAmount))}
                className="text-brand-600 font-bold hover:underline"
              >
                Pay Full Dues
              </button>
            </div>
          </div>

          {/* Method Selector */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'UPI', label: 'UPI / QR', icon: QrCode },
              { id: 'CARD', label: 'Cards', icon: CreditCard },
              { id: 'NETBANKING', label: 'NetBanking', icon: Wallet }
            ].map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedPayMethod(m.id)}
                  className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all ${
                    selectedPayMethod === m.id
                      ? 'bg-brand-50 dark:bg-brand-950 border-brand-500 text-brand-700 dark:text-brand-300 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* UPI QR View */}
          {selectedPayMethod === 'UPI' && (
            <div className="bg-slate-50 dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 text-center space-y-3">
              <div className="w-36 h-36 bg-white p-2.5 rounded-2xl border mx-auto shadow-sm flex flex-col items-center justify-center">
                <div className="grid grid-cols-6 gap-1 w-28 h-28 bg-slate-900 p-2 rounded-xl">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div 
                      key={i} 
                      className={`${(i % 2 === 0 || i % 3 === 0) ? 'bg-white' : 'bg-slate-900'} rounded-sm`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[11px] text-slate-500 font-medium">Scan QR using GPay, PhonePe, Paytm or UPI:</span>
                <div className="flex items-center justify-center gap-1.5 mt-1 font-mono text-xs font-bold text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 py-1 px-3 rounded-lg border max-w-xs mx-auto">
                  <span>swastik.titans@upi</span>
                  <button onClick={handleCopyUpi} className="text-brand-600 hover:text-brand-700">
                    {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Card View */}
          {selectedPayMethod === 'CARD' && (
            <div className="bg-slate-50 dark:bg-slate-800/80 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Card Number</label>
                <input
                  type="text"
                  placeholder="4532 •••• •••• 8892"
                  className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Expiry</label>
                  <input
                    type="text"
                    placeholder="MM / YY"
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">CVV</label>
                  <input
                    type="password"
                    maxLength={3}
                    placeholder="•••"
                    className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* NetBanking View */}
          {selectedPayMethod === 'NETBANKING' && (
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              {['HDFC Bank', 'State Bank of India', 'ICICI Bank', 'Axis Bank'].map(b => (
                <div key={b} className="p-3 rounded-xl border bg-white dark:bg-slate-900 text-center hover:border-brand-500 cursor-pointer">
                  {b}
                </div>
              ))}
            </div>
          )}

          {/* Trigger Pay */}
          <button
            onClick={handleSimulatePayment}
            disabled={isProcessingPay}
            className="w-full py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs shadow-lg shadow-brand-600/30 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all disabled:opacity-50"
          >
            {isProcessingPay ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Processing Secure Payment...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Payment & Generate Receipt</span>
              </>
            )}
          </button>
        </div>
      </Modal>

    </div>
  );
};

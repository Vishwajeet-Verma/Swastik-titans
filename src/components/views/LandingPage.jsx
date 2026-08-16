import React, { useState } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  BellRing, 
  AlertOctagon, 
  BrainCircuit, 
  BarChart3, 
  CheckCircle, 
  ChevronRight,
  TrendingUp,
  CreditCard,
  GraduationCap,
  Users,
  Zap,
  Clock,
  QrCode,
  Shield,
  FileCheck,
  Building2
} from 'lucide-react';
import { simulateRiskScenario } from '../../utils/riskEngine';
import { RiskBadge } from '../common/Badge';
import { formatCurrency } from '../../utils/formatters';

export const LandingPage = () => {
  const { setCurrentView, setUserRole, stats } = useFeeGuard();

  // Mini Interactive Risk Teaser on landing page
  const [sliderLate, setSliderLate] = useState(2);
  const [sliderOverdue, setSliderOverdue] = useState(8);
  const [sliderPending, setSliderPending] = useState(25000);

  const teaserRisk = simulateRiskScenario({
    totalFee: 60000,
    pendingAmount: sliderPending,
    daysOverdue: sliderOverdue,
    previousLatePayments: sliderLate,
    remindersIgnored: sliderLate >= 2 ? 1 : 0
  });

  return (
    <div className="space-y-16 pb-20 animate-fade-in">
      
      {/* 1. Hero Section */}
      <section className="relative pt-12 pb-16 overflow-hidden rounded-3xl bg-gradient-to-b from-brand-50/80 via-white to-slate-50 dark:from-slate-900 dark:via-slate-900/90 dark:to-slate-950 border border-slate-200/80 dark:border-slate-800 p-8 sm:p-12 text-center">
        
        {/* Subtle Background Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-brand-400/10 dark:bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto space-y-6">
          
          {/* Tagline Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-100/80 dark:bg-brand-950/80 border border-brand-300/60 dark:border-brand-800 text-brand-800 dark:text-brand-300 text-xs font-bold shadow-sm">
            <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400 animate-spin" style={{ animationDuration: '6s' }} />
            <span>Swastik Titans • “From fee tracking to proactive collection.”</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
            Swastik Titans <br className="hidden sm:inline" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-600 via-emerald-500 to-teal-500">
              Automated Defaulter & Fee Tracker
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Institutional fee management platform providing automated multi-channel reminders, intelligent risk prediction, late fine policies, and student self-service payments.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-4">
            <button
              onClick={() => {
                setUserRole('admin');
                setCurrentView('dashboard');
              }}
              className="px-6 py-3.5 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-sm shadow-xl shadow-brand-600/30 flex items-center gap-2 hover:scale-105 transition-all"
            >
              <Building2 className="w-4 h-4" />
              <span>Launch Admin Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => {
                setUserRole('admin');
                setCurrentView('students');
              }}
              className="px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-lg flex items-center gap-2 hover:scale-105 transition-all"
            >
              <Users className="w-4 h-4 text-brand-400" />
              <span>Manage Students</span>
            </button>

            <button
              onClick={() => {
                setUserRole('student');
                setCurrentView('student-portal');
              }}
              className="px-6 py-3.5 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-bold text-sm border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-2 transition-all"
            >
              <GraduationCap className="w-4 h-4 text-emerald-500" />
              <span>Student Self-Service Portal</span>
            </button>
          </div>

          {/* Institutional Highlights Bar */}
          <div className="pt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto border-t border-slate-200/80 dark:border-slate-800 text-left">
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Enrolled Students</div>
              <div className="text-xl font-black text-slate-900 dark:text-white font-mono mt-0.5">
                {stats.totalStudents} {stats.totalStudents === 1 ? 'Student' : 'Students'}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Total Fee Pool</div>
              <div className="text-xl font-black text-slate-900 dark:text-white font-mono mt-0.5">
                {formatCurrency(stats.totalFees)}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Collection Rate</div>
              <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-0.5">
                {stats.collectionPercentage}% Realized
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500 uppercase">Defaulters Tracked</div>
              <div className="text-xl font-black text-rose-600 dark:text-rose-400 font-mono mt-0.5">
                {stats.defaulterCount} Overdue
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. 4 Key System Capabilities */}
      <section className="space-y-8">
        <div className="text-center space-y-2 max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Institutional Collection Architecture
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Eliminate manual tracking spreadsheets and transform uncollected revenues into predictable cash flows.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          
          <div 
            onClick={() => {
              setUserRole('admin');
              setCurrentView('reminders');
            }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-subtle hover:shadow-card hover:-translate-y-1 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <BellRing className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base mb-1.5">
              Automated Reminders
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Never miss a fee deadline. Dynamic multi-channel schedule (15d, 7d, 3d, due day, 3d overdue, 7d escalation).
            </p>
            <div className="mt-4 flex items-center text-xs font-bold text-brand-600 dark:text-brand-400 gap-1">
              <span>Explore Reminders</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          <div 
            onClick={() => {
              setUserRole('admin');
              setCurrentView('defaulters');
            }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-subtle hover:shadow-card hover:-translate-y-1 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base mb-1.5">
              Defaulter & Fine Engine
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Instantly track overdue accounts, aging brackets (1–30+ days), late fines calculation, and custom waivers.
            </p>
            <div className="mt-4 flex items-center text-xs font-bold text-rose-600 dark:text-rose-400 gap-1">
              <span>View Defaulter System</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          <div 
            onClick={() => {
              setUserRole('admin');
              setCurrentView('smart-risk');
            }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-subtle hover:shadow-card hover:-translate-y-1 transition-all cursor-pointer group border-amber-200/80 dark:border-amber-900/40"
          >
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base mb-1.5 flex items-center gap-1.5">
              <span>Smart Risk Analysis</span>
              <span className="px-1.5 py-0.2 rounded text-[9px] bg-amber-500 text-white font-bold">Flagship</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Identify students likely to default using a 0–100 behavioral heuristic model before the due date lapses.
            </p>
            <div className="mt-4 flex items-center text-xs font-bold text-amber-600 dark:text-amber-400 gap-1">
              <span>Predict Default Probabilities</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          <div 
            onClick={() => {
              setUserRole('admin');
              setCurrentView('analytics');
            }}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-subtle hover:shadow-card hover:-translate-y-1 transition-all cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base mb-1.5">
              Analytics Engine
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Understand live collection velocity, course-wise recovery, payment channels, and real-time realization trends.
            </p>
            <div className="mt-4 flex items-center text-xs font-bold text-blue-600 dark:text-blue-400 gap-1">
              <span>Open Analytics</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

        </div>
      </section>

      {/* 3. The Proactive Paradigm Comparison Banner */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 border border-slate-800">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-400">
              The Unique Selling Point
            </span>
            <h3 className="text-xl sm:text-2xl font-black">
              Why Swastik Titans Wins: Proactive Collection Architecture
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            
            {/* Traditional */}
            <div className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
                <AlertOctagon className="w-4 h-4" /> Traditional Reactive Method
              </div>
              <div className="text-xs text-slate-300 font-mono space-y-2">
                <div className="p-2 rounded bg-slate-900/80">1. Deadline arrives</div>
                <div className="p-2 rounded bg-slate-900/80">2. Student defaults silently</div>
                <div className="p-2 rounded bg-slate-900/80">3. Admin notices weeks later</div>
                <div className="p-2 rounded bg-slate-900/80 text-rose-400 font-bold">4. Emergency manual phone calls</div>
              </div>
              <p className="text-[11px] text-slate-400">
                ❌ High default rate, delayed audits, cashflow blockage.
              </p>
            </div>

            {/* Swastik Titans */}
            <div className="bg-brand-950/60 border border-brand-700/60 rounded-2xl p-5 space-y-3 shadow-glow-primary">
              <div className="flex items-center gap-2 text-brand-400 font-bold text-xs uppercase tracking-wider">
                <Zap className="w-4 h-4 text-brand-400" /> Swastik Titans Proactive Pipeline
              </div>
              <div className="text-xs text-slate-300 font-mono space-y-2">
                <div className="p-2 rounded bg-slate-900/80 text-brand-300">1. Heuristic engine flags risk</div>
                <div className="p-2 rounded bg-slate-900/80 text-emerald-400">2. Automated 15d, 7d, 3d reminders</div>
                <div className="p-2 rounded bg-slate-900/80 text-teal-300">3. Dynamic UPI QR instant payment</div>
                <div className="p-2 rounded bg-slate-900/80 text-emerald-300 font-bold">4. Zero manual follow-ups required</div>
              </div>
              <p className="text-[11px] text-emerald-400">
                ✅ 94% on-time fee realization, automated receipts & cloud sync.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 4. Interactive Heuristic Simulator */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 shadow-subtle">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Interactive Risk Engine Demo
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              Simulate Heuristic Risk Scores in Real-Time
            </h3>
            <p className="text-xs text-slate-500">
              Adjust parameters below to see how Swastik Titans predicts default probabilities before due dates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-4">
            
            {/* Sliders */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Previous Late Payments</span>
                  <span className="text-brand-600 font-mono">{sliderLate} occurrences</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="5"
                  value={sliderLate}
                  onChange={(e) => setSliderLate(Number(e.target.value))}
                  className="w-full accent-brand-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Days Overdue</span>
                  <span className="text-rose-600 font-mono">{sliderOverdue} days</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={sliderOverdue}
                  onChange={(e) => setSliderOverdue(Number(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  <span>Pending Fee Amount</span>
                  <span className="text-amber-600 font-mono">₹{sliderPending.toLocaleString('en-IN')}</span>
                </div>
                <input
                  type="range"
                  min="5000"
                  max="60000"
                  step="5000"
                  value={sliderPending}
                  onChange={(e) => setSliderPending(Number(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Teaser Output Card */}
            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-4 text-center">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 uppercase">Computed Risk Score</span>
                <RiskBadge score={teaserRisk.score} />
              </div>

              <div className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white font-mono">
                {teaserRisk.score}<span className="text-xl text-slate-400">/100</span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                {teaserRisk.recommendation}
              </p>

              <button
                onClick={() => {
                  setUserRole('admin');
                  setCurrentView('smart-risk');
                }}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-brand-600 dark:hover:bg-brand-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
              >
                <span>Launch Full Smart Risk Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>

        </div>
      </section>

    </div>
  );
};

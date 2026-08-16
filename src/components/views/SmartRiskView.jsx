import React, { useState, useMemo } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { RiskBadge } from '../common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { simulateRiskScenario } from '../../utils/riskEngine';
import { 
  BrainCircuit, 
  Sparkles, 
  AlertTriangle, 
  TrendingUp, 
  ShieldCheck, 
  Send, 
  Sliders, 
  ArrowRight,
  Info,
  CheckCircle2,
  Users
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';

export const SmartRiskView = () => {
  const { students, stats, openStudentModal, sendReminder } = useFeeGuard();

  // What-if simulator state
  const [simLatePayments, setSimLatePayments] = useState(3);
  const [simPending, setSimPending] = useState(20000);
  const [simDaysOverdue, setSimDaysOverdue] = useState(12);
  const [simIgnored, setSimIgnored] = useState(2);

  const simulationResult = simulateRiskScenario({
    totalFee: 60000,
    pendingAmount: simPending,
    daysOverdue: simDaysOverdue,
    previousLatePayments: simLatePayments,
    remindersIgnored: simIgnored
  });

  // Risk distribution statistics
  const lowRiskCount = students.filter(s => s.riskScore <= 30).length;
  const medRiskCount = students.filter(s => s.riskScore >= 31 && s.riskScore <= 60).length;
  const highRiskCount = students.filter(s => s.riskScore >= 61 && s.riskScore <= 80).length;
  const criticalRiskCount = students.filter(s => s.riskScore >= 81).length;

  const riskTierBarData = [
    { tier: 'Low (0-30)', count: lowRiskCount, color: '#10b981' },
    { tier: 'Medium (31-60)', count: medRiskCount, color: '#f59e0b' },
    { tier: 'High (61-80)', count: highRiskCount, color: '#f97316' },
    { tier: 'Critical (81-100)', count: criticalRiskCount, color: '#ef4444' }
  ];

  // At-risk students sorted by risk score
  const atRiskStudents = useMemo(() => {
    return students
      .filter(s => s.riskScore >= 60 && s.pendingAmount > 0)
      .sort((a, b) => b.riskScore - a.riskScore);
  }, [students]);

  return (
    <div className="space-y-8 pb-12">
      
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-slate-900 border border-amber-900/50 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-bold">
              <BrainCircuit className="w-4 h-4 text-amber-400" />
              <span>Flagship Predictive AI & Heuristic Intelligence</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight">
              Smart Risk Analysis & Default Prevention
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Instead of merely reacting to overdue debts, FeeGuard models multi-factor behavior to detect potential defaulters <strong>before</strong> deadlines lapse.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 text-center">
              <span className="text-[11px] font-bold text-amber-400 uppercase">At-Risk Watchlist</span>
              <div className="text-3xl font-black font-mono mt-1 text-white">
                {stats.highRiskCount} Students
              </div>
              <span className="text-[10px] text-slate-400">Score ≥ 61 (High/Critical)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 4 Risk Tier Categories Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-950/60 rounded-2xl p-5 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase">🟢 Low Risk</span>
            <span className="text-xs font-mono font-bold text-slate-400">0–30 Score</span>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white font-mono mt-2">
            {lowRiskCount} <span className="text-xs font-sans text-slate-400 font-normal">students</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Regular on-time payers, minimal reminders needed.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-950/60 rounded-2xl p-5 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase">🟡 Medium Risk</span>
            <span className="text-xs font-mono font-bold text-slate-400">31–60 Score</span>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white font-mono mt-2">
            {medRiskCount} <span className="text-xs font-sans text-slate-400 font-normal">students</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Minor past delays, eligible for friendly advance notices.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-orange-200 dark:border-orange-950/60 rounded-2xl p-5 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-orange-700 dark:text-orange-400 uppercase">🟠 High Risk</span>
            <span className="text-xs font-mono font-bold text-slate-400">61–80 Score</span>
          </div>
          <div className="text-3xl font-black text-slate-900 dark:text-white font-mono mt-2">
            {highRiskCount} <span className="text-xs font-sans text-slate-400 font-normal">students</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Repeated late cycles; WhatsApp urgent payment link.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-950/60 rounded-2xl p-5 shadow-subtle">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-700 dark:text-rose-400 uppercase">🔴 Critical Risk</span>
            <span className="text-xs font-mono font-bold text-slate-400">81–100 Score</span>
          </div>
          <div className="text-3xl font-black text-rose-600 dark:text-rose-400 font-mono mt-2">
            {criticalRiskCount} <span className="text-xs font-sans text-slate-400 font-normal">students</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            High default probability; flag to Dean & Guardian.
          </p>
        </div>

      </div>

      {/* 3. Interactive What-If Simulator + Flagship Rahul Sharma Case Study */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* What-if Simulator */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Interactive "What-If" Risk Simulator
              </h3>
            </div>
            <button
              onClick={() => {
                setSimLatePayments(3);
                setSimPending(20000);
                setSimDaysOverdue(12);
                setSimIgnored(2);
              }}
              className="text-xs font-bold text-brand-600 hover:text-brand-700 underline"
            >
              Reset to Rahul's Case
            </button>
          </div>

          <p className="text-xs text-slate-500">
            Slide the parameters below to witness how FeeGuard's 5-factor weighted algorithm computes real-time default probability.
          </p>

          <div className="space-y-4 pt-2">
            
            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                <span>Previous Late Payments (30% weight)</span>
                <span className="font-mono text-brand-600">{simLatePayments} semesters</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                value={simLatePayments}
                onChange={(e) => setSimLatePayments(Number(e.target.value))}
                className="w-full accent-brand-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                <span>Pending Amount (25% weight)</span>
                <span className="font-mono text-amber-600">₹{simPending.toLocaleString('en-IN')}</span>
              </div>
              <input
                type="range"
                min="0"
                max="60000"
                step="5000"
                value={simPending}
                onChange={(e) => setSimPending(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                <span>Days Overdue / Approaching Due (25% weight)</span>
                <span className="font-mono text-rose-600">{simDaysOverdue} days</span>
              </div>
              <input
                type="range"
                min="-15"
                max="30"
                value={simDaysOverdue}
                onChange={(e) => setSimDaysOverdue(Number(e.target.value))}
                className="w-full accent-rose-600 cursor-pointer"
              />
              <span className="text-[10px] text-slate-400">Negative = days remaining; Positive = days overdue</span>
            </div>

            <div>
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                <span>Reminders Ignored / Unresponsive (20% weight)</span>
                <span className="font-mono text-indigo-600">{simIgnored} notices</span>
              </div>
              <input
                type="range"
                min="0"
                max="5"
                value={simIgnored}
                onChange={(e) => setSimIgnored(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer"
              />
            </div>

          </div>

          {/* Real-time Simulator Result Card */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 space-y-3 mt-4 border border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Simulated AI Risk Score
              </span>
              <RiskBadge score={simulationResult.score} />
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black font-mono text-white">
                {simulationResult.score}
              </span>
              <span className="text-slate-400 font-mono">/100</span>
              <span className="text-xs font-bold text-rose-400 ml-2">
                ({simulationResult.tier} Risk Tier)
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed border-t border-slate-800 pt-2">
              💡 {simulationResult.recommendation}
            </p>
          </div>

        </div>

        {/* Highest Risk Student Case Spotlight */}
        {atRiskStudents.length > 0 ? (
          (() => {
            const topStudent = atRiskStudents[0];
            return (
              <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-between space-y-5">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                        Highest Risk Flag
                      </span>
                      <h3 className="font-extrabold text-lg text-white">
                        {topStudent.name} ({topStudent.id})
                      </h3>
                      <p className="text-xs text-slate-400">
                        {topStudent.course} • {topStudent.year}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="text-2xl font-black font-mono text-rose-400">{topStudent.riskScore}/100</span>
                      <div className="text-[10px] uppercase font-bold text-rose-400">{topStudent.riskTier} Risk</div>
                    </div>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Factors contributing to {topStudent.name}'s score:
                    </div>

                    <div className="space-y-2 text-xs">
                      {topStudent.riskFactors && topStudent.riskFactors.map((f, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
                          <span className="flex items-center gap-2">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                            <strong>{f.label}</strong>
                          </span>
                          <span className="font-mono font-bold text-rose-400">+{f.points} pts</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
                  <button
                    onClick={() => openStudentModal(topStudent)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 transition-colors flex-1 text-center"
                  >
                    Open Student Profile
                  </button>

                  <button
                    onClick={() => sendReminder(topStudent.id, 'admin-escalation-tier2', null, 'WhatsApp')}
                    className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white shadow-lg shadow-rose-600/30 transition-all flex items-center justify-center gap-1.5 flex-1"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Dispatch Escalation
                  </button>
                </div>
              </div>
            );
          })()
        ) : (
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-center text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 mx-auto flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">All Clear — Zero Critical Risks</h3>
              <p className="text-xs text-slate-400 mt-1">
                Currently, no enrolled students meet the threshold for high or critical default risk. The heuristic risk engine evaluates every student automatically in real-time.
              </p>
            </div>
          </div>
        )}

      </div>

      {/* 4. High-Risk Student Watchlist Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              Predictive Intervention Roster
            </h3>
            <p className="text-xs text-slate-500">
              Students prioritized for proactive fee recovery and personalized financial counseling.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-400">
            {atRiskStudents.length} Students Above Threshold
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Student</th>
                <th className="p-3.5">Course</th>
                <th className="p-3.5">Pending Amount</th>
                <th className="p-3.5">Due / Overdue</th>
                <th className="p-3.5">Risk Score</th>
                <th className="p-3.5">AI Recommended Action</th>
                <th className="p-3.5 text-right">Intervention</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {atRiskStudents.slice(0, 8).map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                  
                  <td className="p-3.5 font-semibold text-slate-900 dark:text-white">
                    <div 
                      onClick={() => openStudentModal(s)}
                      className="cursor-pointer hover:text-brand-600 transition-colors flex items-center gap-2"
                    >
                      <div className="w-7 h-7 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-bold flex items-center justify-center text-xs">
                        {s.name.charAt(0)}
                      </div>
                      <div>
                        <div>{s.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{s.id}</div>
                      </div>
                    </div>
                  </td>

                  <td className="p-3.5 text-slate-600 dark:text-slate-300 font-medium">
                    {s.course} • {s.year}
                  </td>

                  <td className="p-3.5 font-mono font-bold text-rose-600 dark:text-rose-400">
                    {formatCurrency(s.pendingAmount)}
                  </td>

                  <td className="p-3.5 font-mono text-slate-600 dark:text-slate-300">
                    {s.daysOverdue > 0 ? (
                      <span className="text-rose-600 font-bold">{s.daysOverdue}d overdue</span>
                    ) : (
                      <span className="text-amber-600 font-medium">due in {Math.abs(s.daysOverdue)}d</span>
                    )}
                  </td>

                  <td className="p-3.5">
                    <RiskBadge score={s.riskScore} />
                  </td>

                  <td className="p-3.5 text-slate-600 dark:text-slate-300 max-w-xs truncate" title={s.riskRecommendation}>
                    {s.riskRecommendation}
                  </td>

                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => sendReminder(s.id, 'defaulter-warning-tier1', null, 'WhatsApp')}
                      className="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-sm flex items-center gap-1 ml-auto"
                    >
                      <Send className="w-3 h-3" />
                      <span>Remind</span>
                    </button>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

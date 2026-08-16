import React from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { StatCard } from '../common/StatCard';
import { StatusBadge, RiskBadge } from '../common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { 
  Users, 
  Wallet, 
  CheckCircle2, 
  Clock, 
  AlertOctagon, 
  ArrowUpRight, 
  TrendingUp, 
  BrainCircuit, 
  Send, 
  Sparkles,
  Download,
  UploadCloud,
  FileSpreadsheet,
  GraduationCap,
  UserCheck,
  UserPlus
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';

export const DashboardView = () => {
  const { 
    students, 
    stats, 
    setCurrentView, 
    openStudentModal, 
    sendReminder, 
    sendBulkReminders,
    institutionSettings
  } = useFeeGuard();

  // Dynamic distribution by category
  const pieData = [
    { name: 'Collected', value: stats.collectedAmount, color: '#16a34a' },
    { name: 'Pending', value: stats.pendingAmount, color: '#f59e0b' }
  ];

  // Dynamic monthly distribution derived from real payment histories
  const monthlyAggregates = {
    'Jan': 0, 'Feb': 0, 'Mar': 0, 'Apr': 0, 'May': 0, 'Jun': 0,
    'Jul': 0, 'Aug': 0, 'Sep': 0, 'Oct': 0, 'Nov': 0, 'Dec': 0
  };

  students.forEach(s => {
    if (s.paymentHistory && Array.isArray(s.paymentHistory)) {
      s.paymentHistory.forEach(t => {
        if (t.date) {
          const monthName = new Date(t.date).toLocaleString('default', { month: 'short' });
          if (monthlyAggregates[monthName] !== undefined) {
            monthlyAggregates[monthName] += Number(t.amount) || 0;
          }
        }
      });
    }
  });

  const monthlyData = [
    { month: 'Jan', collected: monthlyAggregates['Jan'] },
    { month: 'Feb', collected: monthlyAggregates['Feb'] },
    { month: 'Mar', collected: monthlyAggregates['Mar'] },
    { month: 'Apr', collected: monthlyAggregates['Apr'] },
    { month: 'May', collected: monthlyAggregates['May'] },
    { month: 'Jun', collected: monthlyAggregates['Jun'] },
    { month: 'Jul', collected: monthlyAggregates['Jul'] },
    { month: 'Aug', collected: monthlyAggregates['Aug'] }
  ];

  // Top Defaulters for priority watchlist
  const topDefaulters = students
    .filter(s => s.status === 'Overdue' && s.pendingAmount > 0)
    .sort((a, b) => b.riskScore - a.riskScore || b.pendingAmount - a.pendingAmount)
    .slice(0, 5);

  // Self-Registered students for Admin verification
  const recentRegistrations = students
    .filter(s => s.registeredBy === 'self' || s.registeredAt)
    .sort((a, b) => new Date(b.registeredAt || 0) - new Date(a.registeredAt || 0))
    .slice(0, 5);

  const dueSoonAmount = stats.dueSoonStudents?.reduce((sum, s) => sum + s.pendingAmount, 0) || 0;
  const overdueAmount = stats.activeDefaulters?.reduce((sum, s) => sum + s.pendingAmount, 0) || 0;

  return (
    <div className="space-y-6 pb-12">
      
      {/* 0. Empty State Banner if no students yet */}
      {students.length === 0 && (
        <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="font-black text-lg text-emerald-400">
              Welcome to Swastik Titans Fee Management Platform
            </h3>
            <p className="text-xs text-slate-300">
              Ready for real production. Add students from the Admin dashboard or share the Student Self-Service Portal link to allow students to enroll!
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentView('student-portal')}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Open Student Portal</span>
            </button>

            <button
              onClick={() => setCurrentView('students')}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Student</span>
            </button>
          </div>
        </div>
      )}

      {/* 1. Top Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        <StatCard
          title="Total Students"
          value={stats.totalStudents.toLocaleString('en-IN')}
          subtitle={`${stats.selfRegisteredCount} Self-Registered`}
          icon="Users"
          color="blue"
          onClick={() => setCurrentView('students')}
        />

        <StatCard
          title="Total Fees"
          value={formatCurrency(stats.totalFees, true)}
          subtitle="Annual Fee Billed"
          icon="Wallet"
          color="indigo"
          badgeText="Term 2026"
        />

        <StatCard
          title="Collected Revenue"
          value={formatCurrency(stats.collectedAmount, true)}
          subtitle={`${stats.collectionPercentage}% Realized`}
          icon="CheckCircle2"
          color="brand"
          trend={`${stats.collectionPercentage}%`}
          trendPositive={true}
          onClick={() => setCurrentView('payments')}
        />

        <StatCard
          title="Pending Dues"
          value={formatCurrency(stats.pendingAmount, true)}
          subtitle="Uncollected Balance"
          icon="Clock"
          color="amber"
          badgeText={stats.totalFees > 0 ? `${(100 - stats.collectionPercentage).toFixed(1)}% Pending` : '₹0'}
          onClick={() => setCurrentView('students')}
        />

        <StatCard
          title="Active Defaulters"
          value={stats.defaulterCount}
          subtitle="Passed Due Date"
          icon="AlertOctagon"
          color="rose"
          badgeText={stats.defaulterCount > 0 ? 'Action Req.' : 'Clear'}
          trend={`${stats.defaulterCount} students`}
          trendPositive={stats.defaulterCount === 0}
          onClick={() => setCurrentView('defaulters')}
        />

      </div>

      {/* 2. Primary Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Collection Trend */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-subtle flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                Fee Collection Trend (2026)
              </h3>
              <p className="text-xs text-slate-500">
                Monthly revenue distribution based on student payments.
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                <span className="w-3 h-3 rounded-sm bg-brand-600"></span> Actual Collected
              </span>
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.5} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                <YAxis 
                  tick={{ fontSize: 10, fill: '#64748b' }} 
                  tickFormatter={(val) => `₹${val / 100000}L`} 
                  axisLine={false} 
                />
                <Tooltip 
                  formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Amount']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Bar dataKey="collected" fill="#16a34a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Collection Breakdown Pie */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm">
                Collection Ratio
              </h3>
              <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400">
                {stats.collectionPercentage}% Collected
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Institutional target vs uncollected pending fees.
            </p>
          </div>

          <div className="h-44 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={68}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(val) => [`₹${Number(val).toLocaleString('en-IN')}`, 'Amount']}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-lg font-black text-slate-900 dark:text-white font-mono">
                {stats.collectionPercentage}%
              </span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                Realized
              </span>
            </div>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Paid
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">{formatCurrency(stats.collectedAmount)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Due Soon
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">{formatCurrency(dueSoonAmount)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Overdue
              </span>
              <span className="font-mono font-bold text-rose-600 dark:text-rose-400">{formatCurrency(overdueAmount)}</span>
            </div>
          </div>

        </div>

      </div>

      {/* 3. New Student Registrations & Defaulters Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Self-Registered Students Stream */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <span>📋 Newly Enrolled / Self-Registered Students</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                  {stats.selfRegisteredCount} Registered Online
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Students who enrolled via the online Student Self-Service Portal.
              </p>
            </div>

            <button
              onClick={() => setCurrentView('students')}
              className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Course</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Pending Fee</th>
                  <th className="p-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentRegistrations.length > 0 ? (
                  recentRegistrations.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-semibold text-slate-900 dark:text-white">
                        <div 
                          onClick={() => openStudentModal(s)}
                          className="cursor-pointer hover:text-brand-600 transition-colors flex items-center gap-2"
                        >
                          <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center text-xs">
                            {s.name.charAt(0)}
                          </div>
                          <div>
                            <div>{s.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{s.id}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3 text-slate-600 dark:text-slate-300 font-medium">
                        {s.course} • {s.year}
                      </td>

                      <td className="p-3 text-slate-500 font-mono text-[11px]">
                        {s.phone || '—'}
                      </td>

                      <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">
                        {formatCurrency(s.pendingAmount)}
                      </td>

                      <td className="p-3 text-right">
                        <button
                          onClick={() => openStudentModal(s)}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 text-[11px] font-semibold"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-400 text-xs">
                      No self-registered students yet. Share the Student Portal link to allow students to enroll!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* High-Priority Defaulters Watchlist */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm flex items-center gap-2">
                <span>⚠️ Defaulters Watchlist</span>
                <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                  {stats.defaulterCount} Overdue
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Students past due date sorted by pending balance and risk.
              </p>
            </div>

            <button
              onClick={() => setCurrentView('defaulters')}
              className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-3">Student Name</th>
                  <th className="p-3">Course</th>
                  <th className="p-3">Pending Dues</th>
                  <th className="p-3">Days Overdue</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {topDefaulters.length > 0 ? (
                  topDefaulters.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="p-3 font-semibold text-slate-900 dark:text-white">
                        <div 
                          onClick={() => openStudentModal(s)}
                          className="cursor-pointer hover:text-brand-600 transition-colors flex items-center gap-2"
                        >
                          <div className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-bold flex items-center justify-center text-xs">
                            {s.name.charAt(0)}
                          </div>
                          <div>
                            <div>{s.name}</div>
                            <div className="text-[10px] text-slate-400 font-mono">{s.id}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3 text-slate-600 dark:text-slate-300">
                        {s.course} • {s.year}
                      </td>

                      <td className="p-3 font-mono font-bold text-rose-600 dark:text-rose-400">
                        {formatCurrency(s.pendingAmount)}
                      </td>

                      <td className="p-3">
                        <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">
                          {s.daysOverdue}d late
                        </span>
                      </td>

                      <td className="p-3 text-right">
                        <button
                          onClick={() => sendReminder(s.id, 'rule-overdue-3d', null, 'WhatsApp')}
                          className="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 font-bold text-[11px] transition-colors"
                        >
                          Remind
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="p-6 text-center text-slate-400 text-xs">
                      No overdue defaulters! All active fees are up to date.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};

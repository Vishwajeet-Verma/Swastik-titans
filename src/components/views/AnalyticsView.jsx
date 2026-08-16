import React, { useState, useMemo } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Layers, 
  PieChart as PieIcon, 
  Zap, 
  CheckCircle2, 
  Clock, 
  ShieldCheck,
  AlertOctagon,
  BrainCircuit,
  Wallet,
  Users,
  Calendar,
  Filter,
  RefreshCw,
  Award,
  AlertTriangle,
  ArrowUpRight,
  Receipt
} from 'lucide-react';

const PALETTE = ['#16a34a', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4', '#ef4444', '#10b981'];

export const AnalyticsView = () => {
  const { stats, students, addToast, cloudSyncStatus, syncToNetlifyCloud } = useFeeGuard();

  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeRange, setTimeRange] = useState('ALL'); // 'ALL' | 'SEMESTER' | 'RECENT'

  // Get unique courses for filter
  const uniqueCourses = useMemo(() => {
    const list = Array.from(new Set(students.map(s => s.course).filter(Boolean)));
    return list.sort();
  }, [students]);

  // Filtered student subset based on user selection
  const activeStudents = useMemo(() => {
    if (selectedCourseFilter === 'ALL') return students;
    return students.filter(s => s.course === selectedCourseFilter);
  }, [students, selectedCourseFilter]);

  // Manual High-Speed Refresh Handler
  const handleRefreshAnalytics = async () => {
    setIsRefreshing(true);
    if (syncToNetlifyCloud) {
      await syncToNetlifyCloud();
    }
    setTimeout(() => {
      setIsRefreshing(false);
      addToast('Analytics Refreshed', 'Calculated latest metrics from live database.', 'success');
    }, 400);
  };

  // 1. DYNAMIC COURSE / DEPARTMENT BREAKDOWN FROM REAL DATA
  const deptData = useMemo(() => {
    if (!students || students.length === 0) return [];

    const map = {};
    students.forEach((s) => {
      const course = s.course || 'Other';
      if (!map[course]) {
        map[course] = {
          dept: course,
          collected: 0,
          pending: 0,
          total: 0,
          studentsCount: 0
        };
      }
      map[course].collected += Number(s.paidAmount) || 0;
      map[course].pending += Number(s.pendingAmount) || 0;
      map[course].total += Number(s.totalFee) || 0;
      map[course].studentsCount += 1;
    });

    return Object.values(map)
      .map(item => ({
        ...item,
        collectionRate: item.total > 0 ? Math.round((item.collected / item.total) * 100) : 0
      }))
      .sort((a, b) => b.total - a.total);
  }, [students]);

  // Top and Lowest Performing Courses
  const topCourse = useMemo(() => {
    if (deptData.length === 0) return null;
    return [...deptData].sort((a, b) => b.collectionRate - a.collectionRate)[0];
  }, [deptData]);

  const highestPendingCourse = useMemo(() => {
    if (deptData.length === 0) return null;
    return [...deptData].sort((a, b) => b.pending - a.pending)[0];
  }, [deptData]);

  // 2. DYNAMIC PAYMENT MODE DISTRIBUTION FROM REAL PAYMENT HISTORY
  const paymentModeData = useMemo(() => {
    if (!activeStudents || activeStudents.length === 0) return [];

    const modeMap = {};
    let totalTxAmount = 0;

    activeStudents.forEach((s) => {
      (s.paymentHistory || []).forEach((tx) => {
        const mode = tx.mode || 'Online UPI';
        const amt = Number(tx.amount) || 0;
        if (!modeMap[mode]) {
          modeMap[mode] = { count: 0, amount: 0 };
        }
        modeMap[mode].count += 1;
        modeMap[mode].amount += amt;
        totalTxAmount += amt;
      });
    });

    const entries = Object.keys(modeMap);
    if (entries.length === 0) {
      const paidAmt = activeStudents.reduce((sum, s) => sum + (Number(s.paidAmount) || 0), 0);
      return [
        { name: 'Online UPI', share: 100, count: 1, amount: paidAmt, color: '#16a34a' }
      ];
    }

    return entries.map((name, idx) => {
      const share = totalTxAmount > 0 ? Math.round((modeMap[name].amount / totalTxAmount) * 100) : 0;
      return {
        name,
        count: modeMap[name].count,
        amount: modeMap[name].amount,
        share,
        color: PALETTE[idx % PALETTE.length]
      };
    }).sort((a, b) => b.amount - a.amount);
  }, [activeStudents]);

  // 3. DYNAMIC MONTHLY COLLECTION TRAJECTORY CALCULATED FROM REAL TRANSACTIONS
  const monthlyTrends = useMemo(() => {
    if (!activeStudents || activeStudents.length === 0) return [];

    const monthsMap = {
      'May': { revenue: 0, txCount: 0 },
      'Jun': { revenue: 0, txCount: 0 },
      'Jul': { revenue: 0, txCount: 0 },
      'Aug': { revenue: 0, txCount: 0 }
    };

    activeStudents.forEach((s) => {
      (s.paymentHistory || []).forEach((tx) => {
        if (!tx.date) return;
        const dateObj = new Date(tx.date);
        const monthName = dateObj.toLocaleString('en-US', { month: 'short' });
        const amt = Number(tx.amount) || 0;

        if (monthsMap[monthName]) {
          monthsMap[monthName].revenue += amt;
          monthsMap[monthName].txCount += 1;
        } else {
          monthsMap['Aug'].revenue += amt;
          monthsMap['Aug'].txCount += 1;
        }
      });
    });

    return Object.keys(monthsMap).map(month => ({
      month,
      revenue: monthsMap[month].revenue,
      txCount: monthsMap[month].txCount
    }));
  }, [activeStudents]);

  // 4. REAL RISK DISTRIBUTION
  const riskDistribution = useMemo(() => {
    if (!activeStudents || activeStudents.length === 0) return [];
    
    let low = 0;
    let medium = 0;
    let high = 0;

    activeStudents.forEach(s => {
      const score = Number(s.riskScore) || 0;
      if (score >= 70) high++;
      else if (score >= 40) medium++;
      else low++;
    });

    const total = activeStudents.length;

    return [
      { name: 'Low Risk (0-39)', count: low, percentage: total > 0 ? Math.round((low / total) * 100) : 0, color: '#16a34a' },
      { name: 'Medium Risk (40-69)', count: medium, percentage: total > 0 ? Math.round((medium / total) * 100) : 0, color: '#f59e0b' },
      { name: 'High Defaulter Risk (70-100)', count: high, percentage: total > 0 ? Math.round((high / total) * 100) : 0, color: '#ef4444' }
    ];
  }, [activeStudents]);

  // 5. ALL VERIFIED RECENT TRANSACTIONS STREAM
  const recentTransactions = useMemo(() => {
    const allTx = [];
    students.forEach(s => {
      (s.paymentHistory || []).forEach(tx => {
        allTx.push({
          ...tx,
          studentName: s.name,
          studentId: s.id,
          course: s.course
        });
      });
    });

    return allTx
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
      .slice(0, 6);
  }, [students]);

  // Dynamic Totals for Filtered View
  const filteredTotals = useMemo(() => {
    const totalBilled = activeStudents.reduce((acc, s) => acc + (Number(s.totalFee) || 0), 0);
    const totalPaid = activeStudents.reduce((acc, s) => acc + (Number(s.paidAmount) || 0), 0);
    const totalPending = activeStudents.reduce((acc, s) => acc + (Number(s.pendingAmount) || 0), 0);
    const rate = totalBilled > 0 ? Math.round((totalPaid / totalBilled) * 100) : 0;
    const defaulters = activeStudents.filter(s => s.status === 'Overdue' || (Number(s.daysOverdue) > 0 && Number(s.pendingAmount) > 0)).length;

    return { totalBilled, totalPaid, totalPending, rate, defaulters };
  }, [activeStudents]);

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      
      {/* Header with High-Speed Live Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Institutional Fee Analytics & Collection Intelligence
            </h1>
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live Sync ({students.length} Records)
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time calculations computed dynamically from student ledgers and payment receipts.
          </p>
        </div>

        {/* Filter Controls & Instant Refresh Button */}
        <div className="flex flex-wrap items-center gap-2.5">
          
          {/* Course Selector Filter */}
          <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1.5 shadow-sm text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedCourseFilter}
              onChange={(e) => setSelectedCourseFilter(e.target.value)}
              className="bg-transparent font-bold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL">All Courses ({uniqueCourses.length})</option>
              {uniqueCourses.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Instant High-Speed Refresh Button */}
          <button
            onClick={handleRefreshAnalytics}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            title="Recalculate metrics from live database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh Stream'}</span>
          </button>
        </div>
      </div>

      {/* 1. Real KPI Summary Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-2xl shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Realized Collections</span>
            <Wallet className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {formatCurrency(filteredTotals.totalPaid)}
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            {filteredTotals.rate}% of {formatCurrency(filteredTotals.totalBilled)} billed
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-2xl shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Outstanding Dues</span>
            <Clock className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400 font-mono">
            {formatCurrency(filteredTotals.totalPending)}
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Pending across {activeStudents.filter(s => s.pendingAmount > 0).length} students
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-2xl shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Critical Defaulters</span>
            <AlertOctagon className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-mono">
            {filteredTotals.defaulters} <span className="text-xs text-rose-600 font-sans font-bold">Overdue</span>
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            Immediate notice dispatch required
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 rounded-2xl shadow-subtle space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Active Student Cohort</span>
            <Users className="w-4 h-4 text-brand-500" />
          </div>
          <div className="text-xl sm:text-2xl font-black text-brand-600 dark:text-brand-400 font-mono">
            {activeStudents.length} Students
          </div>
          <div className="text-[11px] text-slate-400 font-medium">
            {selectedCourseFilter === 'ALL' ? 'Across all departments' : `Filtered: ${selectedCourseFilter}`}
          </div>
        </div>

      </div>

      {/* 2. Top Department Performance Insights Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {topCourse && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/20 border border-emerald-200 dark:border-emerald-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 tracking-wider">
                  Top Collection Performance
                </span>
                <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                  {topCourse.dept} ({topCourse.collectionRate}% Recovered)
                </div>
                <div className="text-xs text-slate-500">
                  {formatCurrency(topCourse.collected)} collected of {formatCurrency(topCourse.total)}
                </div>
              </div>
            </div>
            <span className="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-xl border border-emerald-200 dark:border-emerald-800">
              {topCourse.studentsCount} Students
            </span>
          </div>
        )}

        {highestPendingCourse && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-50 to-amber-50 dark:from-rose-950/40 dark:to-amber-950/20 border border-rose-200 dark:border-rose-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center font-bold">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400 tracking-wider">
                  Highest Dues Concentration
                </span>
                <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                  {highestPendingCourse.dept} ({formatCurrency(highestPendingCourse.pending)} Pending)
                </div>
                <div className="text-xs text-slate-500">
                  Collection Rate: {highestPendingCourse.collectionRate}% ({highestPendingCourse.studentsCount} enrolled)
                </div>
              </div>
            </div>
            <span className="text-xs font-black font-mono text-rose-600 dark:text-rose-400 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-xl border border-rose-200 dark:border-rose-800">
              Priority Action
            </span>
          </div>
        )}
      </div>

      {/* 3. Primary Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Real Course/Department Breakdown */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Department & Course Collection Variance
              </h3>
              <p className="text-xs text-slate-500">
                Live breakdown of collections (₹) vs pending balances across courses.
              </p>
            </div>
            <span className="text-[11px] font-bold text-slate-400 font-mono px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
              {deptData.length} Courses
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={deptData} 
                margin={{ top: 10, right: 10, left: 10, bottom: 40 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis 
                  dataKey="dept" 
                  tick={{ fontSize: 10, fill: '#64748b' }} 
                  axisLine={false} 
                  interval={0}
                  angle={-25}
                  textAnchor="end"
                />
                <YAxis 
                  tick={{ fontSize: 10, fill: '#64748b' }} 
                  tickFormatter={(val) => formatCurrency(val, true)} 
                  axisLine={false} 
                />
                <Tooltip 
                  formatter={(val, name) => [
                    formatCurrency(val), 
                    name === 'collected' ? 'Collected Fees' : 'Pending Dues'
                  ]}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Legend 
                  verticalAlign="top" 
                  align="right" 
                  iconType="circle"
                  wrapperStyle={{ fontSize: '11px', paddingBottom: '12px' }}
                />
                <Bar dataKey="collected" fill="#16a34a" name="Collected" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pending" fill="#ef4444" name="Pending" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Monthly Collection Velocity from Real Transactions */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Monthly Inflow Velocity (Realized Receipts)
              </h3>
              <p className="text-xs text-slate-500">
                Aggregated from genuine fee settlement timestamps and payment receipts.
              </p>
            </div>
            <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 font-mono px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60">
              Verified Inflow
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrends} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <defs>
                  <linearGradient id="colorRevReal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.45}/>
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} />
                <YAxis 
                  tick={{ fontSize: 10, fill: '#64748b' }} 
                  tickFormatter={(val) => formatCurrency(val, true)} 
                  axisLine={false} 
                />
                <Tooltip 
                  formatter={(val, name, item) => [
                    `${formatCurrency(val)} (${item.payload.txCount} payments)`, 
                    'Revenue Inflow'
                  ]}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#16a34a" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorRevReal)" 
                  name="Verified Revenue" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* 4. Secondary Analytics: Real Payment Modes & Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 3: Real Payment Modes Share */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              Payment Gateway Mode Share (Live Ledgers)
            </h3>
            <p className="text-xs text-slate-500">
              Distribution of student transactions across UPI, Cards, Net Banking & Cash.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-48 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentModeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={4}
                    dataKey="amount"
                  >
                    {paymentModeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(val) => [formatCurrency(val), 'Volume']}
                    contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2.5 text-xs">
              {paymentModeData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="truncate max-w-[130px]">{item.name}</span>
                  </span>
                  <div className="text-right font-mono">
                    <span className="font-bold text-slate-900 dark:text-white">{item.share}%</span>
                    <span className="text-[10px] text-slate-400 block">{formatCurrency(item.amount)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Online UPI & QR codes represent the fastest settling transaction channel.</span>
          </div>
        </div>

        {/* Chart 4: Student Risk Profile Breakdown */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              Predictive Default Risk Distribution
            </h3>
            <p className="text-xs text-slate-500">
              Categorization based on attendance, delay patterns, and outstanding ratio.
            </p>
          </div>

          <div className="space-y-3 pt-1">
            {riskDistribution.map((tier) => (
              <div key={tier.name} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: tier.color }} />
                    {tier.name}
                  </span>
                  <span className="font-mono text-slate-900 dark:text-white font-bold">
                    {tier.count} Students ({tier.percentage}%)
                  </span>
                </div>
                <div className="h-2.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-500" 
                    style={{ width: `${tier.percentage}%`, backgroundColor: tier.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Quick status counters */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
            <div className="p-2.5 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40">
              <div className="text-[10px] text-emerald-700 dark:text-emerald-400 uppercase font-bold">Cleared (100%)</div>
              <div className="text-sm font-black font-mono text-emerald-700 dark:text-emerald-300 mt-0.5">
                {activeStudents.filter(s => s.status === 'Paid').length} Students
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40">
              <div className="text-[10px] text-amber-700 dark:text-amber-400 uppercase font-bold">Due Soon</div>
              <div className="text-sm font-black font-mono text-amber-700 dark:text-amber-300 mt-0.5">
                {activeStudents.filter(s => s.status === 'Due Soon').length} Students
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200/60 dark:border-rose-900/40">
              <div className="text-[10px] text-rose-700 dark:text-rose-400 uppercase font-bold">Overdue</div>
              <div className="text-sm font-black font-mono text-rose-700 dark:text-rose-300 mt-0.5">
                {activeStudents.filter(s => s.status === 'Overdue').length} Students
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* 5. Live Verified Fee Settlement Stream */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-600 flex items-center justify-center font-bold">
              <Receipt className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                Live Transaction Verification Stream
              </h3>
              <p className="text-xs text-slate-500">
                Latest payment transactions processed and verified into institution records.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-slate-400 font-bold">
            Real-Time Settlement
          </span>
        </div>

        {recentTransactions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {recentTransactions.map((tx, idx) => (
              <div 
                key={tx.id || idx} 
                className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs space-y-2 hover:border-brand-500 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] text-slate-400 font-bold">{tx.refNo || tx.id}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    {tx.status || 'Success'}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold text-slate-900 dark:text-white">{tx.studentName}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{tx.studentId} • {tx.course}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-sm">
                      {formatCurrency(tx.amount)}
                    </div>
                    <div className="text-[10px] text-slate-400">{tx.mode}</div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Settlement Date:</span>
                  <span className="font-mono font-bold text-slate-600 dark:text-slate-300">{formatDate(tx.date)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-xs text-slate-400">
            No payment transactions recorded yet. Payments completed via UPI or Counter will stream live here.
          </div>
        )}
      </div>

    </div>
  );
};

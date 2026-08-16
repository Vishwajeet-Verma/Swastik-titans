import React, { useState, useMemo } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { RiskBadge } from '../common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { exportStudentsToCsv } from '../../utils/csvExporter';
import { 
  AlertOctagon, 
  Send, 
  Download, 
  Search, 
  AlertTriangle, 
  PhoneCall, 
  ShieldAlert, 
  Clock, 
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  DollarSign,
  Gift,
  Settings,
  Scale,
  X,
  FileText,
  Sliders,
  Calculator,
  Flame
} from 'lucide-react';

export const DefaultersView = () => {
  const { 
    students, 
    stats, 
    openStudentModal, 
    sendReminder, 
    sendBulkReminders,
    institutionSettings,
    updateInstitutionSettings,
    waiveStudentFine,
    setStudentCustomFine,
    resetStudentFine,
    bulkWaiveFines,
    bulkApplyStandardFines,
    addToast
  } = useFeeGuard();

  const [agingFilter, setAgingFilter] = useState('ALL'); // 'ALL' | '1-3' | '4-10' | '11+'
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  // Modal States for Fine Management
  const [isPolicyModalOpen, setIsPolicyModalOpen] = useState(false);
  const [policyForm, setPolicyForm] = useState({
    lateFeeDailyRate: institutionSettings.lateFeeDailyRate || 50,
    gracePeriodDays: institutionSettings.gracePeriodDays || 3
  });

  const [fineModalStudent, setFineModalStudent] = useState(null);
  const [customFineInput, setCustomFineInput] = useState('');

  // All defaulters (Overdue & Pending > 0)
  const defaulterStudents = useMemo(() => {
    return students.filter(s => s.status === 'Overdue' && s.pendingAmount > 0);
  }, [students]);

  // Filtered Defaulters
  const filteredDefaulters = useMemo(() => {
    return defaulterStudents.filter(s => {
      const matchSearch = search.trim() === '' ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase()) ||
        (s.phone && s.phone.includes(search));

      const matchDept = deptFilter === 'ALL' || s.course === deptFilter;

      let matchAging = true;
      if (agingFilter === '1-3') matchAging = s.daysOverdue >= 1 && s.daysOverdue <= 3;
      if (agingFilter === '4-10') matchAging = s.daysOverdue >= 4 && s.daysOverdue <= 10;
      if (agingFilter === '11+') matchAging = s.daysOverdue >= 11;

      return matchSearch && matchDept && matchAging;
    }).sort((a, b) => b.daysOverdue - a.daysOverdue);
  }, [defaulterStudents, search, deptFilter, agingFilter]);

  const totalOverdueBase = defaulterStudents.reduce((sum, s) => sum + (Number(s.pendingAmount) || 0), 0);
  const totalFinesAccumulated = defaulterStudents.reduce((sum, s) => sum + (Number(s.fineAmount) || 0), 0);
  const totalGrossRecoverable = totalOverdueBase + totalFinesAccumulated;

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredDefaulters.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredDefaulters.map(s => s.id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Open Fine Modal for specific student
  const handleOpenFineModal = (student) => {
    setFineModalStudent(student);
    setCustomFineInput(student.fineAmount ? String(student.fineAmount) : '500');
  };

  // Save Policy Settings
  const handleSavePolicy = (e) => {
    e.preventDefault();
    updateInstitutionSettings({
      lateFeeDailyRate: Number(policyForm.lateFeeDailyRate) || 50,
      gracePeriodDays: Number(policyForm.gracePeriodDays) || 3
    });
    setIsPolicyModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      
      {/* 1. Header Banner with Defaulters & Accumulated Fines */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-slate-900 border border-rose-900/60 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
              <span>Defaulter & Late Fine Enforcement Engine</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              🔴 <span className="text-rose-400 font-mono">{defaulterStudents.length} {defaulterStudents.length === 1 ? 'Student' : 'Students'}</span> Overdue
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Base Tuition Dues: <strong className="text-white font-mono">{formatCurrency(totalOverdueBase)}</strong> • Accumulated Late Fines: <strong className="text-amber-400 font-mono">+{formatCurrency(totalFinesAccumulated)}</strong> • Total Gross: <strong className="text-emerald-400 font-mono">{formatCurrency(totalGrossRecoverable)}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsPolicyModalOpen(true)}
              className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs border border-slate-700 flex items-center gap-2 transition-all hover:scale-105 shadow-md"
              title="Configure Late Fee Daily Rate & Grace Period"
            >
              <Sliders className="w-4 h-4 text-amber-400" />
              <span>Fine Policy (₹{institutionSettings.lateFeeDailyRate}/day)</span>
            </button>

            <button
              onClick={() => {
                const targetIds = filteredDefaulters.map(d => d.id);
                sendBulkReminders(targetIds, 'defaulter-warning-tier1', 'WhatsApp');
              }}
              className="px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-lg shadow-rose-600/30 flex items-center gap-2 hover:scale-105 transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Broadcast Defaulter Warning</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Financial Metrics & Fine Overview Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-subtle space-y-1">
          <span className="text-xs text-slate-500 font-semibold flex items-center justify-between">
            <span>Base Overdue Dues</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </span>
          <div className="text-xl font-black text-rose-600 dark:text-rose-400 font-mono">
            {formatCurrency(totalOverdueBase)}
          </div>
          <span className="text-[11px] text-slate-400 block font-medium">Unpaid tuition principal</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-subtle space-y-1">
          <span className="text-xs text-slate-500 font-semibold flex items-center justify-between">
            <span>Accumulated Late Fines</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </span>
          <div className="text-xl font-black text-amber-600 dark:text-amber-400 font-mono">
            +{formatCurrency(totalFinesAccumulated)}
          </div>
          <span className="text-[11px] text-slate-400 block font-medium">₹{institutionSettings.lateFeeDailyRate}/day after {institutionSettings.gracePeriodDays}d grace</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-subtle space-y-1">
          <span className="text-xs text-slate-500 font-semibold flex items-center justify-between">
            <span>Total Gross Recoverable</span>
            <Calculator className="w-4 h-4 text-emerald-500" />
          </span>
          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400 font-mono">
            {formatCurrency(totalGrossRecoverable)}
          </div>
          <span className="text-[11px] text-slate-400 block font-medium">Principal + Active Fines</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl shadow-subtle space-y-1">
          <span className="text-xs text-slate-500 font-semibold flex items-center justify-between">
            <span>Active Default Cohort</span>
            <AlertOctagon className="w-4 h-4 text-rose-500" />
          </span>
          <div className="text-xl font-black text-slate-900 dark:text-white font-mono">
            {defaulterStudents.length} Students
          </div>
          <span className="text-[11px] text-slate-400 block font-medium">
            {defaulterStudents.filter(s => s.daysOverdue >= 10).length} Critical (10+ days)
          </span>
        </div>

      </div>

      {/* 3. Aging Brackets Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        <div 
          onClick={() => setAgingFilter(agingFilter === '1-3' ? 'ALL' : '1-3')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            agingFilter === '1-3'
              ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-400 shadow-md'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-amber-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase">Grace Period (1–3 Days)</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono mt-1">
            {defaulterStudents.filter(s => s.daysOverdue >= 1 && s.daysOverdue <= 3).length} Students
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Zero fine applied • Friendly WhatsApp nudge.
          </p>
        </div>

        <div 
          onClick={() => setAgingFilter(agingFilter === '4-10' ? 'ALL' : '4-10')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            agingFilter === '4-10'
              ? 'bg-orange-50 dark:bg-orange-950/50 border-orange-400 shadow-md'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-orange-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-orange-700 dark:text-orange-400 uppercase">Moderate Overdue (4–10 Days)</span>
            <AlertTriangle className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono mt-1">
            {defaulterStudents.filter(s => s.daysOverdue >= 4 && s.daysOverdue <= 10).length} Students
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            Active Fine: ₹{institutionSettings.lateFeeDailyRate}/day • SMS & WhatsApp Notice.
          </p>
        </div>

        <div 
          onClick={() => setAgingFilter(agingFilter === '11+' ? 'ALL' : '11+')}
          className={`p-4 rounded-2xl border transition-all cursor-pointer ${
            agingFilter === '11+'
              ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 shadow-md'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-rose-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-700 dark:text-rose-400 uppercase">Critical Overdue (11+ Days)</span>
            <ShieldAlert className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white font-mono mt-1">
            {defaulterStudents.filter(s => s.daysOverdue >= 11).length} Students
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            High penalty • Direct Dean escalation notice.
          </p>
        </div>

      </div>

      {/* 4. Filter & Bulk Actions Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-subtle space-y-4">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search defaulters by name, ID, phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            {/* Department Filter */}
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="py-2 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200"
            >
              <option value="ALL">All Departments</option>
              <option value="B.Tech CSE">B.Tech CSE</option>
              <option value="B.Tech ECE">B.Tech ECE</option>
              <option value="B.Tech Mechanical">B.Tech Mechanical</option>
              <option value="MBA">MBA</option>
              <option value="BCA">BCA</option>
              <option value="MCA">MCA</option>
              <option value="B.Sc Data Science">B.Sc Data Science</option>
              <option value="B.Com (Hons)">B.Com (Hons)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            {selectedIds.length > 0 && (
              <>
                <button
                  onClick={() => bulkWaiveFines(selectedIds)}
                  className="px-3 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold hover:bg-emerald-100 flex items-center gap-1.5 transition-all"
                  title="Waive fine for all selected students"
                >
                  <Gift className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Waive Fines ({selectedIds.length})</span>
                </button>

                <button
                  onClick={() => bulkApplyStandardFines(selectedIds)}
                  className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-100 flex items-center gap-1.5 transition-all"
                  title="Reset to standard formula"
                >
                  <Calculator className="w-3.5 h-3.5 text-amber-600" />
                  <span>Recalculate Fines ({selectedIds.length})</span>
                </button>
              </>
            )}

            <button
              onClick={() => exportStudentsToCsv(filteredDefaulters, 'defaulters_with_fines.csv')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold border border-slate-200 dark:border-slate-700 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>

        </div>

        {/* 5. Defaulters Roster Table with Fine Column */}
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 font-bold border-b border-slate-200 dark:border-slate-700">
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === filteredDefaulters.length && filteredDefaulters.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                  />
                </th>
                <th className="py-3 px-4">Student & ID</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Overdue Aging</th>
                <th className="py-3 px-4">Base Due</th>
                <th className="py-3 px-4">Late Fine (Penalty)</th>
                <th className="py-3 px-4 font-bold text-rose-600 dark:text-rose-400">Total Payable</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-4 text-right">Fine & Reminder Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filteredDefaulters.length > 0 ? (
                filteredDefaulters.map((s) => (
                  <tr 
                    key={s.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(s.id)}
                        onChange={() => toggleSelectOne(s.id)}
                        className="rounded border-slate-300 text-rose-600 focus:ring-rose-500"
                      />
                    </td>
                    
                    <td className="py-3.5 px-4 font-medium">
                      <div 
                        onClick={() => openStudentModal(s.id)}
                        className="font-bold text-slate-900 dark:text-white hover:text-brand-600 cursor-pointer flex items-center gap-1.5"
                      >
                        <span>{s.name}</span>
                        <ArrowUpRight className="w-3 h-3 text-slate-400" />
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">{s.id} • {s.phone}</div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                      {s.course}
                      <span className="text-[10px] text-slate-400 block">{s.year}</span>
                    </td>

                    <td className="py-3.5 px-4 font-mono font-bold">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] ${
                        s.daysOverdue >= 11 
                          ? 'bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800' 
                          : s.daysOverdue >= 4
                          ? 'bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800'
                          : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                      }`}>
                        <Clock className="w-3 h-3" />
                        <span>{s.daysOverdue} Days Late</span>
                      </span>
                      <span className="text-[10px] text-slate-400 block mt-0.5 font-normal">Due: {formatDate(s.dueDate)}</span>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300 font-bold">
                      {formatCurrency(s.pendingAmount)}
                    </td>

                    {/* LATE FINE CELL */}
                    <td className="py-3.5 px-4 font-mono">
                      {s.isFineWaived ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold border border-emerald-200 dark:border-emerald-800">
                          <Gift className="w-3 h-3" />
                          <span>Waived (₹0)</span>
                        </span>
                      ) : s.customFine !== undefined && s.customFine !== null ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[11px] font-bold border border-blue-200 dark:border-blue-800">
                          <Sliders className="w-3 h-3" />
                          <span>Custom +{formatCurrency(s.fineAmount)}</span>
                        </span>
                      ) : s.fineAmount > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[11px] font-bold border border-amber-300 dark:border-amber-800">
                          <Flame className="w-3 h-3 text-amber-600" />
                          <span>+{formatCurrency(s.fineAmount)}</span>
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[11px]">₹0 (Grace Period)</span>
                      )}
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {s.isFineWaived ? 'Admin Approved' : s.fineAmount > 0 ? `${s.daysOverdue - (institutionSettings.gracePeriodDays || 3)}d × ₹${institutionSettings.lateFeeDailyRate}` : 'Under 3d Grace'}
                      </span>
                    </td>

                    {/* TOTAL PAYABLE (BASE + FINE) */}
                    <td className="py-3.5 px-4 font-mono font-black text-rose-600 dark:text-rose-400 text-sm">
                      {formatCurrency(s.totalPayableWithFine || s.pendingAmount)}
                    </td>

                    <td className="py-3.5 px-4">
                      <RiskBadge score={s.riskScore} tier={s.riskTier} />
                    </td>

                    {/* ACTIONS */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {/* Manage Fine Button */}
                        <button
                          onClick={() => handleOpenFineModal(s)}
                          className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/60 hover:bg-amber-100 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 transition-colors"
                          title="Manage Fine: Waive, Custom Penalty, or Recalculate"
                        >
                          <Scale className="w-3.5 h-3.5" />
                        </button>

                        {/* Send WhatsApp Reminder */}
                        <button
                          onClick={() => sendReminder(s.id, 'defaulter-warning-tier1', 'WhatsApp')}
                          className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] flex items-center gap-1 transition-all"
                          title="Send Official Notice with Fine breakdown on WhatsApp"
                        >
                          <Send className="w-3 h-3" />
                          <span>Notice</span>
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="py-8 text-center text-slate-400 text-xs">
                    No defaulter students match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>

      {/* ============================================================ */}
      {/* MODAL 1: Fine Policy Settings Modal (Daily Rate & Grace Days) */}
      {/* ============================================================ */}
      {isPolicyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 flex items-center justify-center font-bold">
                  <Sliders className="w-4 h-4" />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white">
                  Institutional Late Fee Policy
                </h3>
              </div>
              <button 
                onClick={() => setIsPolicyModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePolicy} className="space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Daily Late Fine Rate (₹ per day overdue) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-slate-400">₹</span>
                  <input
                    type="number"
                    min="0"
                    step="10"
                    required
                    value={policyForm.lateFeeDailyRate}
                    onChange={(e) => setPolicyForm({ ...policyForm, lateFeeDailyRate: Number(e.target.value) })}
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold text-slate-900 dark:text-white"
                  />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Standard rate charged for each day elapsed after the grace period.</p>
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                  Grace Period (Days before fine starts accumulating) *
                </label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  required
                  value={policyForm.gracePeriodDays}
                  onChange={(e) => setPolicyForm({ ...policyForm, gracePeriodDays: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono font-bold text-slate-900 dark:text-white"
                />
                <p className="text-[10px] text-slate-400 mt-1">Days 1 to {policyForm.gracePeriodDays} will have ₹0 fine to accommodate banking settlement delays.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-200">
                ⚡ <strong>Formula:</strong> <code>Late Fine = (Days Overdue - {policyForm.gracePeriodDays} Grace Days) × ₹{policyForm.lateFeeDailyRate}/Day</code>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPolicyModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold shadow-md shadow-brand-600/20"
                >
                  Apply & Save Policy
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 2: Student Specific Fine Management Modal (Waive / Custom) */}
      {/* ============================================================ */}
      {fineModalStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 flex items-center justify-center font-bold">
                  <Scale className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    Manage Late Fine: {fineModalStudent.name}
                  </h3>
                  <div className="text-[11px] text-slate-400 font-mono">{fineModalStudent.id} • {fineModalStudent.daysOverdue} Days Overdue</div>
                </div>
              </div>
              <button 
                onClick={() => setFineModalStudent(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Base Tuition Pending:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{formatCurrency(fineModalStudent.pendingAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Standard Calculated Fine:</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  +{formatCurrency(Math.max(0, (fineModalStudent.daysOverdue - (institutionSettings.gracePeriodDays || 3)) * (institutionSettings.lateFeeDailyRate || 50)))}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-slate-700 text-sm font-bold">
                <span className="text-slate-900 dark:text-white">Current Total Payable:</span>
                <span className="font-mono text-rose-600 dark:text-rose-400">
                  {formatCurrency(fineModalStudent.totalPayableWithFine || fineModalStudent.pendingAmount)}
                </span>
              </div>
            </div>

            {/* Action 1: Waive Fine Completely */}
            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 flex items-center justify-between">
                <div>
                  <div className="font-bold text-emerald-800 dark:text-emerald-300">100% Fine Waiver</div>
                  <div className="text-[10px] text-emerald-600 dark:text-emerald-400">Set late penalty to ₹0 for genuine medical / hardship cases.</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    waiveStudentFine(fineModalStudent.id);
                    setFineModalStudent(null);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                >
                  Waive to ₹0
                </button>
              </div>

              {/* Action 2: Apply Custom Fine */}
              <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 space-y-2">
                <label className="font-bold text-slate-700 dark:text-slate-300 block">
                  Set Custom Penalty Amount (₹)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    step="50"
                    placeholder="e.g. 500"
                    value={customFineInput}
                    onChange={(e) => setCustomFineInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono font-bold text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setStudentCustomFine(fineModalStudent.id, customFineInput);
                      setFineModalStudent(null);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs"
                  >
                    Apply
                  </button>
                </div>
              </div>

              {/* Action 3: Reset to Standard Formula */}
              <button
                type="button"
                onClick={() => {
                  resetStudentFine(fineModalStudent.id);
                  setFineModalStudent(null);
                }}
                className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 font-bold text-xs transition-colors"
              >
                Reset to Standard Formula ((Days - Grace) × ₹{institutionSettings.lateFeeDailyRate})
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

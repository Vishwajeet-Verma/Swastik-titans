import React, { useState } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { Modal } from '../common/Modal';
import { RiskBadge, StatusBadge } from '../common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { printStudentReceipt } from '../../utils/receiptGenerator';
import { REMINDER_TEMPLATES, formatTemplateMessage } from '../../data/reminderTemplates';
import { 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  CreditCard, 
  AlertTriangle, 
  Send, 
  Printer, 
  CheckCircle2, 
  Clock, 
  BrainCircuit,
  DollarSign,
  ShieldAlert,
  ArrowUpRight,
  Trash2
} from 'lucide-react';

export const StudentProfileModal = () => {
  const { 
    selectedStudent, 
    isProfileModalOpen, 
    closeStudentModal, 
    sendReminder, 
    recordPayment,
    deleteStudent,
    userRole,
    isAdminAuthenticated,
    institutionSettings
  } = useFeeGuard();

  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'history' | 'risk' | 'remind' | 'pay'
  const [selectedTemplate, setSelectedTemplate] = useState('defaulter-warning-tier1');
  const [reminderChannel, setReminderChannel] = useState('WhatsApp');
  const [payAmount, setPayAmount] = useState('');
  const [payMode, setPayMode] = useState('Online UPI (GPay)');

  if (!selectedStudent) return null;

  const currentTemplate = REMINDER_TEMPLATES.find(t => t.id === selectedTemplate) || REMINDER_TEMPLATES[3];
  const renderedMessage = formatTemplateMessage(currentTemplate.content, selectedStudent, institutionSettings.collegeName);

  const handleSendReminder = () => {
    sendReminder(selectedStudent.id, selectedTemplate, renderedMessage, reminderChannel);
    setActiveTab('overview');
  };

  const handleRecordPayment = (e) => {
    e.preventDefault();
    const amt = Number(payAmount) || selectedStudent.pendingAmount;
    if (amt <= 0) return;
    recordPayment(selectedStudent.id, amt, payMode);
    setPayAmount('');
    setActiveTab('overview');
  };

  return (
    <Modal
      isOpen={isProfileModalOpen}
      onClose={closeStudentModal}
      title={
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300">
            {selectedStudent.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 dark:text-white text-lg">
                {selectedStudent.name}
              </span>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                {selectedStudent.id}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {selectedStudent.course} • {selectedStudent.year} • Enrolled 2024
            </p>
          </div>
        </div>
      }
      subtitle=""
      maxWidth="max-w-3xl"
    >
      <div className="space-y-5">
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
          {[
            { id: 'overview', label: 'Summary & Dues' },
            { id: 'risk', label: 'Smart Risk Factors', badge: `${selectedStudent.riskScore}/100` },
            { id: 'history', label: 'Payment Ledger' },
            { id: 'remind', label: 'Send Reminder' },
            { id: 'pay', label: 'Record Payment' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                if (tab.id === 'pay') setPayAmount(String(selectedStudent.pendingAmount));
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white dark:bg-brand-600 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-bold">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-5">
            {/* Top Fee Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Total Fee</span>
                <div className="text-lg font-extrabold text-slate-900 dark:text-white font-mono mt-1">
                  {formatCurrency(selectedStudent.totalFee)}
                </div>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3.5 rounded-xl border border-emerald-200/60 dark:border-emerald-800/60">
                <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase">Paid Amount</span>
                <div className="text-lg font-extrabold text-emerald-700 dark:text-emerald-300 font-mono mt-1">
                  {formatCurrency(selectedStudent.paidAmount)}
                </div>
              </div>

              <div className="bg-rose-50 dark:bg-rose-950/40 p-3.5 rounded-xl border border-rose-200/60 dark:border-rose-800/60">
                <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-400 uppercase">Pending Due</span>
                <div className="text-lg font-extrabold text-rose-700 dark:text-rose-300 font-mono mt-1">
                  {formatCurrency(selectedStudent.pendingAmount)}
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">Due Date</span>
                <div className="text-sm font-bold text-slate-900 dark:text-white font-mono mt-1">
                  {formatDate(selectedStudent.dueDate)}
                </div>
                {selectedStudent.daysOverdue > 0 ? (
                  <span className="text-[10px] text-rose-600 font-bold block mt-0.5">
                    ⚠️ {selectedStudent.daysOverdue} days overdue
                  </span>
                ) : (
                  <span className="text-[10px] text-emerald-600 font-bold block mt-0.5">
                    ✓ In grace period
                  </span>
                )}
              </div>
            </div>

            {/* Quick Contact & Risk Summary Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                  Contact Information
                </h4>
                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedStudent.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>Student: {selectedStudent.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Guardian: {selectedStudent.guardianPhone}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                    Predictive Risk Tier
                  </h4>
                  <RiskBadge score={selectedStudent.riskScore} />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-snug">
                  {selectedStudent.riskRecommendation}
                </p>
                <div className="text-[11px] text-slate-400 flex items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <span>Previous Lapses: <strong>{selectedStudent.previousLatePayments}</strong></span>
                  <span>•</span>
                  <span>Reminders Sent: <strong>{selectedStudent.remindersSent?.length || 0}</strong></span>
                </div>
              </div>
            </div>

            {/* Quick Action Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => printStudentReceipt(selectedStudent, selectedStudent.paymentHistory?.[0])}
                  className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
                >
                  <Printer className="w-4 h-4" />
                  Print Statement / Receipt
                </button>

                {userRole === 'admin' && isAdminAuthenticated && (
                  <button
                    onClick={() => {
                      if (window.confirm(`Are you sure you want to permanently delete student ${selectedStudent.name} (${selectedStudent.id})? This action cannot be undone.`)) {
                        deleteStudent(selectedStudent.id);
                        closeStudentModal();
                      }
                    }}
                    className="px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 transition-colors"
                    title="Delete Student Record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Record</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab('remind')}
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  Send Reminder
                </button>
                {selectedStudent.pendingAmount > 0 && (
                  <button
                    onClick={() => {
                      setActiveTab('pay');
                      setPayAmount(String(selectedStudent.pendingAmount));
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm flex items-center gap-1.5 transition-all"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    Record Payment
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Smart Risk Breakdown */}
        {activeTab === 'risk' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-r from-amber-500/10 via-rose-500/10 to-transparent p-4 rounded-xl border border-amber-200 dark:border-amber-900/50 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-500 flex items-center justify-center font-mono font-bold text-xl">
                  {selectedStudent.riskScore}
                </div>
                <div>
                  <div className="font-extrabold text-slate-900 dark:text-white text-sm">
                    Intelligent Default Probability Score
                  </div>
                  <p className="text-xs text-slate-500">
                    Category: <strong className="text-rose-600">{selectedStudent.riskTier} Risk</strong> (0 = Zero Risk, 100 = Imminent Defaulter)
                  </p>
                </div>
              </div>
              <RiskBadge score={selectedStudent.riskScore} size="lg" />
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2">
                Contributing Risk Factors:
              </h4>
              <div className="space-y-2">
                {selectedStudent.riskFactors?.map((f, idx) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <AlertTriangle className={`w-3.5 h-3.5 ${f.points > 15 ? 'text-rose-500' : 'text-amber-500'}`} />
                        {f.label}
                      </div>
                      <p className="text-slate-500 text-[11px] mt-0.5">{f.desc}</p>
                    </div>
                    <span className="font-mono font-bold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300">
                      +{f.points} pts
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 text-white p-4 rounded-xl">
              <div className="text-[10px] uppercase font-bold tracking-wider text-brand-400 mb-1 flex items-center gap-1">
                <BrainCircuit className="w-3.5 h-3.5" /> AI Recommended Action:
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                {selectedStudent.riskRecommendation}
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Payment History Ledger */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Transaction History
              </h4>
              <button
                onClick={() => printStudentReceipt(selectedStudent, selectedStudent.paymentHistory?.[0])}
                className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
              >
                <Printer className="w-3.5 h-3.5" /> Print Receipt
              </button>
            </div>

            {selectedStudent.paymentHistory && selectedStudent.paymentHistory.length > 0 ? (
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-3">Date</th>
                      <th className="p-3">Txn Reference</th>
                      <th className="p-3">Payment Mode</th>
                      <th className="p-3 text-right">Amount</th>
                      <th className="p-3 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selectedStudent.paymentHistory.map((txn) => (
                      <tr key={txn.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                        <td className="p-3 font-medium text-slate-900 dark:text-white">{formatDate(txn.date)}</td>
                        <td className="p-3 font-mono text-slate-500">{txn.refNo || txn.id}</td>
                        <td className="p-3 text-slate-600 dark:text-slate-300">{txn.mode}</td>
                        <td className="p-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {formatCurrency(txn.amount)}
                        </td>
                        <td className="p-3 text-center">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            {txn.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 text-xs">
                No past transactions recorded yet.
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Send Simulated Reminder */}
        {activeTab === 'remind' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  Select Reminder Template
                </label>
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full p-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                >
                  {REMINDER_TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  Dispatch Channel
                </label>
                <div className="flex gap-2">
                  {['WhatsApp', 'SMS', 'Email'].map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => setReminderChannel(ch)}
                      className={`flex-1 py-2 text-xs rounded-xl font-bold border transition-all ${
                        reminderChannel === ch
                          ? 'bg-brand-600 text-white border-brand-600'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live Message Preview Mockup */}
            <div>
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center justify-between">
                <span>Message Live Preview ({reminderChannel}):</span>
                <span className="text-[11px] text-brand-600 font-mono">Dynamic Tags Parsed ✓</span>
              </div>
              
              <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs leading-relaxed whitespace-pre-wrap border border-slate-800 shadow-inner">
                {renderedMessage}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendReminder}
                className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/30 flex items-center gap-1.5 hover:scale-105 transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                Dispatch {reminderChannel} Reminder Now
              </button>
            </div>
          </div>
        )}

        {/* Tab 5: Record Payment */}
        {activeTab === 'pay' && (
          <form onSubmit={handleRecordPayment} className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300">
              Outstanding Dues: <strong>{formatCurrency(selectedStudent.pendingAmount)}</strong>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  Amount Received (₹)
                </label>
                <input
                  type="number"
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value)}
                  placeholder="e.g. 20000"
                  className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono font-bold focus:outline-none focus:border-brand-500"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  Payment Mode
                </label>
                <select
                  value={payMode}
                  onChange={(e) => setPayMode(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="Online UPI (GPay/PhonePe)">Online UPI (GPay/PhonePe)</option>
                  <option value="Net Banking (NEFT/RTGS)">Net Banking (NEFT/RTGS)</option>
                  <option value="Credit / Debit Card">Credit / Debit Card</option>
                  <option value="Cash Counter Deposit">Cash Counter Deposit</option>
                  <option value="Demand Draft (DD)">Demand Draft (DD)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center gap-1.5 hover:scale-105 transition-all"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Confirm & Reconcile Payment
              </button>
            </div>
          </form>
        )}

      </div>
    </Modal>
  );
};

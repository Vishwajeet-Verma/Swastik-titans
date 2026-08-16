import React, { useState, useMemo } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { printStudentReceipt } from '../../utils/receiptGenerator';
import { 
  CreditCard, 
  Search, 
  Download, 
  PlusCircle, 
  Printer, 
  CheckCircle2, 
  ArrowUpRight,
  Filter
} from 'lucide-react';
import { Modal } from '../common/Modal';

export const PaymentsLedgerView = () => {
  const { students, recordPayment, stats } = useFeeGuard();

  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('ALL');
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  
  // Payment Form State
  const [selectedStuId, setSelectedStuId] = useState('STU001');
  const [amount, setAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('Online UPI (GPay/PhonePe)');

  // Collect all transactions
  const allTransactions = useMemo(() => {
    const list = [];
    students.forEach(s => {
      if (s.paymentHistory && s.paymentHistory.length > 0) {
        s.paymentHistory.forEach(txn => {
          list.push({
            ...txn,
            studentName: s.name,
            studentId: s.id,
            studentCourse: s.course,
            studentObject: s
          });
        });
      }
    });
    return list.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [students]);

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return allTransactions.filter(t => {
      const matchSearch = search.trim() === '' ||
        t.studentName.toLowerCase().includes(search.toLowerCase()) ||
        t.studentId.toLowerCase().includes(search.toLowerCase()) ||
        t.refNo?.toLowerCase().includes(search.toLowerCase());

      const matchMode = modeFilter === 'ALL' || t.mode.toLowerCase().includes(modeFilter.toLowerCase());

      return matchSearch && matchMode;
    });
  }, [allTransactions, search, modeFilter]);

  const handleRecordSubmit = (e) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!amt || amt <= 0) return;
    recordPayment(selectedStuId, amt, paymentMode);
    setIsRecordModalOpen(false);
    setAmount('');
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Financial Ledger & Payment Reconciliation
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit itemized tuition transactions, reconcile online UPI gateways, and print official tax-compliant receipts.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsRecordModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center gap-1.5 transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Record Counter / UPI Payment</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Ribbon */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-subtle">
          <span className="text-xs font-semibold text-slate-500 uppercase">Total Collected Revenue</span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono mt-1">
            {formatCurrency(stats.collectedAmount)}
          </div>
          <span className="text-[11px] text-slate-400">90.4% collection realization</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-subtle">
          <span className="text-xs font-semibold text-slate-500 uppercase">Total Transactions Cleared</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">
            {allTransactions.length} Cleared
          </div>
          <span className="text-[11px] text-slate-400">100% automated reconciliation</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-subtle">
          <span className="text-xs font-semibold text-slate-500 uppercase">Primary Channel</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white font-mono mt-1">
            UPI / QR (62%)
          </div>
          <span className="text-[11px] text-slate-400">Zero settlement latency</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search transaction by name, ID or ref..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <select
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
            className="py-2 px-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
          >
            <option value="ALL">All Payment Modes</option>
            <option value="UPI">UPI / GPay / PhonePe</option>
            <option value="Net Banking">Net Banking (NEFT)</option>
            <option value="Card">Credit / Debit Card</option>
            <option value="Cash">Cash Counter</option>
          </select>
        </div>

        <span className="text-xs font-bold text-slate-400 self-center">
          {filteredTransactions.length} Transactions Found
        </span>
      </div>

      {/* Ledger Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Payment Date</th>
                <th className="p-3.5">Reference ID</th>
                <th className="p-3.5">Student Name</th>
                <th className="p-3.5">Course</th>
                <th className="p-3.5">Mode / Channel</th>
                <th className="p-3.5 text-right">Amount Received</th>
                <th className="p-3.5 text-center">Reconciliation</th>
                <th className="p-3.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredTransactions.map((txn) => (
                <tr key={txn.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-3.5 font-medium text-slate-900 dark:text-white font-mono">
                    {formatDate(txn.date)}
                  </td>
                  <td className="p-3.5 font-mono text-slate-500 text-[11px]">
                    {txn.refNo || txn.id}
                  </td>
                  <td className="p-3.5 font-semibold text-slate-900 dark:text-white">
                    {txn.studentName} <span className="text-slate-400 font-mono font-normal">({txn.studentId})</span>
                  </td>
                  <td className="p-3.5 text-slate-600 dark:text-slate-300">
                    {txn.studentCourse}
                  </td>
                  <td className="p-3.5 text-slate-700 dark:text-slate-300">
                    {txn.mode}
                  </td>
                  <td className="p-3.5 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                    {formatCurrency(txn.amount)}
                  </td>
                  <td className="p-3.5 text-center">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>{txn.status || 'Success'}</span>
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => printStudentReceipt(txn.studentObject, txn)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold inline-flex items-center gap-1"
                    >
                      <Printer className="w-3 h-3" />
                      <span>Print</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      <Modal
        isOpen={isRecordModalOpen}
        onClose={() => setIsRecordModalOpen(false)}
        title="Record Fee Payment"
        subtitle="Immediately reconciles student balance and issues an official e-receipt."
      >
        <form onSubmit={handleRecordSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
              Select Student
            </label>
            <select
              value={selectedStuId}
              onChange={(e) => {
                setSelectedStuId(e.target.value);
                const s = students.find(item => item.id === e.target.value);
                if (s) setAmount(String(s.pendingAmount));
              }}
              className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
            >
              {students.filter(s => s.pendingAmount > 0).map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.id}) — Due: {formatCurrency(s.pendingAmount)}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                Amount Received (₹)
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="e.g. 20000"
                className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono font-bold"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                Payment Channel
              </label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
              >
                <option value="Online UPI (GPay/PhonePe)">Online UPI (GPay/PhonePe)</option>
                <option value="Net Banking (NEFT/RTGS)">Net Banking (NEFT/RTGS)</option>
                <option value="Credit / Debit Card">Credit / Debit Card</option>
                <option value="Cash Counter Deposit">Cash Counter Deposit</option>
                <option value="Demand Draft (DD)">Demand Draft (DD)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsRecordModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-600/30 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Reconcile & Clear Dues
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
};

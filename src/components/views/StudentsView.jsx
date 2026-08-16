import React, { useState, useMemo } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { StatusBadge, RiskBadge } from '../common/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { exportStudentsToCsv } from '../../utils/csvExporter';
import { Modal } from '../common/Modal';
import { 
  Search, 
  Filter, 
  Download, 
  UserPlus, 
  Send, 
  ArrowUpDown, 
  CheckSquare, 
  AlertTriangle,
  Sparkles,
  Phone,
  Mail,
  UserCheck,
  GraduationCap,
  Trash2
} from 'lucide-react';

export const StudentsView = () => {
  const { 
    students, 
    stats,
    openStudentModal, 
    sendReminder, 
    sendBulkReminders, 
    addStudent,
    deleteStudent 
  } = useFeeGuard();

  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL'); // 'ALL' | 'SELF' | 'ADMIN'
  const [sortBy, setSortBy] = useState('name'); // 'name' | 'pending' | 'risk' | 'dueDate'
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' | 'desc'
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Selected Checkboxes for Bulk Action
  const [selectedIds, setSelectedIds] = useState([]);

  // Delete Student Confirmation State
  const [studentToDelete, setStudentToDelete] = useState(null);

  // Add Student Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    id: '',
    course: 'BCA',
    year: '1st Year',
    totalFee: 60000,
    paidAmount: 0,
    dueDate: '2026-08-25',
    phone: '',
    email: '',
    guardianPhone: '',
    previousLatePayments: 0,
    registeredBy: 'admin'
  });

  // Filter & Sort Pipeline
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchSearch = search.trim() === '' ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.id.toLowerCase().includes(search.toLowerCase()) ||
        s.email?.toLowerCase().includes(search.toLowerCase());

      const matchCourse = courseFilter === 'ALL' || s.course === courseFilter;
      const matchStatus = statusFilter === 'ALL' || s.status === statusFilter;
      const matchRisk = riskFilter === 'ALL' || s.riskTier === riskFilter;
      const matchSource = sourceFilter === 'ALL' || 
        (sourceFilter === 'SELF' ? (s.registeredBy === 'self' || s.registeredAt) : (s.registeredBy !== 'self' && !s.registeredAt));

      return matchSearch && matchCourse && matchStatus && matchRisk && matchSource;
    }).sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      if (sortBy === 'pending') {
        valA = a.pendingAmount;
        valB = b.pendingAmount;
      } else if (sortBy === 'risk') {
        valA = a.riskScore;
        valB = b.riskScore;
      } else if (sortBy === 'dueDate') {
        valA = new Date(a.dueDate).getTime();
        valB = new Date(b.dueDate).getTime();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [students, search, courseFilter, statusFilter, riskFilter, sourceFilter, sortBy, sortOrder]);

  // Pagination slice
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage) || 1;
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedStudents.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedStudents.map(s => s.id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleAddStudentSubmit = (e) => {
    e.preventDefault();
    if (newStudent.phone && newStudent.phone.length !== 10) {
      addToast('Invalid Mobile Number', 'Student mobile number must be exactly 10 digits.', 'warning');
      return;
    }
    if (newStudent.guardianPhone && newStudent.guardianPhone.length !== 10) {
      addToast('Invalid Guardian Number', 'Guardian mobile number must be exactly 10 digits.', 'warning');
      return;
    }
    addStudent({ ...newStudent, registeredBy: 'admin' });
    setIsAddModalOpen(false);
    setNewStudent({
      name: '',
      id: '',
      course: 'BCA',
      year: '1st Year',
      totalFee: 60000,
      paidAmount: 0,
      dueDate: '2026-08-25',
      phone: '',
      email: '',
      guardianPhone: '',
      previousLatePayments: 0,
      registeredBy: 'admin'
    });
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Student Fee Directory & Enrollment Roster
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-mono">
              {stats.selfRegisteredCount} Self-Registered Online
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage institutional roster, inspect self-registered students, filter by department & status, and dispatch reminders.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => exportStudentsToCsv(filteredStudents, 'swastik_titans_directory_export.csv')}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/30 flex items-center gap-1.5 transition-all"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Add Student</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs: All vs Self-Registered vs Admin Added */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => { setSourceFilter('ALL'); setCurrentPage(1); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            sourceFilter === 'ALL'
              ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          All Enrolled ({students.length})
        </button>

        <button
          onClick={() => { setSourceFilter('SELF'); setCurrentPage(1); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            sourceFilter === 'SELF'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>🟢 Self-Registered Online ({stats.selfRegisteredCount})</span>
        </button>

        <button
          onClick={() => { setSourceFilter('ADMIN'); setCurrentPage(1); }}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
            sourceFilter === 'ADMIN'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-50'
          }`}
        >
          🏛️ Admin / CSV Enrolled ({students.length - stats.selfRegisteredCount})
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-subtle space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          
          {/* Search Input */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by student name, ID or email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Course Filter */}
          <div>
            <select
              value={courseFilter}
              onChange={(e) => {
                setCourseFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2 px-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-semibold"
            >
              <option value="ALL">All Departments (Any)</option>
              <option value="BCA">BCA Department</option>
              <option value="B.Tech">B.Tech Engineering</option>
              <option value="BBA">BBA Management</option>
              <option value="MBA">MBA Program</option>
              <option value="MCA">MCA Department</option>
              <option value="B.Sc IT">B.Sc Information Tech</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2 px-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-semibold"
            >
              <option value="ALL">All Payment Statuses</option>
              <option value="Overdue">🔴 Overdue Defaulters</option>
              <option value="Due Soon">🟡 Due Soon</option>
              <option value="Paid">🟢 100% Paid</option>
            </select>
          </div>

          {/* Sort Control */}
          <div>
            <select
              value={`${sortBy}-${sortOrder}`}
              onChange={(e) => {
                const [sb, so] = e.target.value.split('-');
                setSortBy(sb);
                setSortOrder(so);
              }}
              className="w-full py-2 px-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-semibold"
            >
              <option value="name-asc">Sort: Name (A to Z)</option>
              <option value="pending-desc">Sort: Highest Pending Fee</option>
              <option value="risk-desc">Sort: Highest Risk Score</option>
              <option value="dueDate-asc">Sort: Earliest Due Date</option>
            </select>
          </div>

        </div>

        {/* Bulk Action Bar if Selected */}
        {selectedIds.length > 0 && (
          <div className="bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-900 p-3 rounded-xl flex items-center justify-between animate-fade-in">
            <div className="flex items-center gap-2 text-xs font-bold text-brand-900 dark:text-brand-200">
              <CheckSquare className="w-4 h-4 text-brand-600" />
              <span>{selectedIds.length} students selected</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => sendBulkReminders(selectedIds, 'urgent-due-soon', 'WhatsApp')}
                className="px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send WhatsApp Notices</span>
              </button>
              <button
                onClick={() => {
                  if (window.confirm(`Are you sure you want to permanently remove ${selectedIds.length} selected student(s)?`)) {
                    selectedIds.forEach(id => deleteStudent(id));
                    setSelectedIds([]);
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                title="Remove selected students"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Selected ({selectedIds.length})</span>
              </button>
              <button
                onClick={() => setSelectedIds([])}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-bold hover:bg-white dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Students Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5 w-10 text-center">
                  <input
                    type="checkbox"
                    checked={selectedIds.length > 0 && selectedIds.length === paginatedStudents.length}
                    onChange={toggleSelectAll}
                    className="rounded text-brand-600 focus:ring-brand-500 cursor-pointer"
                  />
                </th>
                <th className="p-3.5">Student Details</th>
                <th className="p-3.5">Course / Year</th>
                <th className="p-3.5">Registration</th>
                <th className="p-3.5">Total Fee</th>
                <th className="p-3.5">Paid</th>
                <th className="p-3.5">Pending</th>
                <th className="p-3.5">Due Date</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Smart Risk</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedStudents.length > 0 ? (
                paginatedStudents.map((s) => {
                  const isSelected = selectedIds.includes(s.id);
                  const isSelfReg = s.registeredBy === 'self' || s.registeredAt;

                  return (
                    <tr 
                      key={s.id} 
                      className={`hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors ${
                        isSelected ? 'bg-brand-50/40 dark:bg-brand-950/20' : ''
                      }`}
                    >
                      <td className="p-3.5 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(s.id)}
                          className="rounded text-brand-600 focus:ring-brand-500 cursor-pointer"
                        />
                      </td>

                      <td className="p-3.5 font-semibold text-slate-900 dark:text-white">
                        <div 
                          onClick={() => openStudentModal(s)}
                          className="cursor-pointer hover:text-brand-600 transition-colors flex items-center gap-2.5"
                        >
                          <div className={`w-8 h-8 rounded-xl font-bold flex items-center justify-center text-xs ${
                            isSelfReg
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                          }`}>
                            {s.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold flex items-center gap-1.5">
                              <span>{s.name}</span>
                              {isSelfReg && (
                                <span className="w-2 h-2 rounded-full bg-emerald-500" title="Self-Registered Online"></span>
                              )}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono">{s.id}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-3.5 text-slate-600 dark:text-slate-300">
                        <span className="font-semibold">{s.course}</span> • <span className="text-slate-400">{s.year}</span>
                      </td>

                      <td className="p-3.5">
                        {isSelfReg ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 font-mono inline-flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Online
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-500">
                            Admin
                          </span>
                        )}
                      </td>

                      <td className="p-3.5 font-mono text-slate-600 dark:text-slate-300">
                        {formatCurrency(s.totalFee)}
                      </td>

                      <td className="p-3.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(s.paidAmount)}
                      </td>

                      <td className="p-3.5 font-mono font-bold">
                        <span className={s.pendingAmount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'}>
                          {formatCurrency(s.pendingAmount)}
                        </span>
                      </td>

                      <td className="p-3.5 text-slate-600 dark:text-slate-400 font-mono">
                        {formatDate(s.dueDate)}
                      </td>

                      <td className="p-3.5">
                        <StatusBadge status={s.status} pendingAmount={s.pendingAmount} daysOverdue={s.daysOverdue} />
                      </td>

                      <td className="p-3.5">
                        <RiskBadge score={s.riskScore} />
                      </td>

                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {s.pendingAmount > 0 && (
                            <button
                              onClick={() => sendReminder(s.id, 'rule-urgent-7d', null, 'WhatsApp')}
                              className="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 dark:bg-brand-950 dark:hover:bg-brand-900 text-brand-700 dark:text-brand-300 font-bold text-[11px] transition-colors"
                              title="Send Reminder"
                            >
                              Remind
                            </button>
                          )}
                          <button
                            onClick={() => openStudentModal(s)}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] font-semibold transition-colors"
                          >
                            Details
                          </button>
                          <button
                            onClick={() => setStudentToDelete(s)}
                            className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                            title="Remove Student Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>

                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={11} className="text-center py-12 text-slate-400">
                    No students found matching your filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500">
          <div>
            Showing <strong>{filteredStudents.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</strong> to <strong>{Math.min(currentPage * itemsPerPage, filteredStudents.length)}</strong> of <strong>{filteredStudents.length}</strong> students
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold"
            >
              Previous
            </button>
            <span className="font-mono font-bold text-slate-700 dark:text-slate-300">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add Student Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Student Record"
        subtitle="Enroll a student manually into Swastik Titans official directory."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleAddStudentSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Student Full Name *</label>
              <input
                type="text"
                required
                value={newStudent.name}
                onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                placeholder="e.g. Aman Verma"
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Roll Number / Student ID</label>
              <input
                type="text"
                value={newStudent.id}
                onChange={(e) => setNewStudent({ ...newStudent, id: e.target.value })}
                placeholder="e.g. STU121 (or leave blank to auto-generate)"
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-brand-500 font-mono uppercase"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Department / Degree *</label>
              <select
                value={newStudent.course}
                onChange={(e) => setNewStudent({ ...newStudent, course: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
              >
                <option value="BCA">BCA (Computer Applications)</option>
                <option value="B.Tech">B.Tech (Engineering)</option>
                <option value="BBA">BBA (Management)</option>
                <option value="MBA">MBA (Business Admin)</option>
                <option value="MCA">MCA (Computer Science)</option>
                <option value="B.Sc IT">B.Sc (Information Tech)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Academic Year *</label>
              <select
                value={newStudent.year}
                onChange={(e) => setNewStudent({ ...newStudent, year: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Total Semester Fee (INR) *</label>
              <input
                type="number"
                required
                value={newStudent.totalFee}
                onChange={(e) => setNewStudent({ ...newStudent, totalFee: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Initial Paid Amount (INR)</label>
              <input
                type="number"
                value={newStudent.paidAmount}
                onChange={(e) => setNewStudent({ ...newStudent, paidAmount: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Fee Due Date *</label>
              <input
                type="date"
                required
                value={newStudent.dueDate}
                onChange={(e) => setNewStudent({ ...newStudent, dueDate: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Email Address</label>
              <input
                type="email"
                value={newStudent.email}
                onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                placeholder="student@college.edu"
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">WhatsApp / Mobile (10 Digits)</label>
              <input
                type="tel"
                maxLength={10}
                value={newStudent.phone}
                onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value.replace(/[^0-9]/g, '').slice(0, 10) })}
                placeholder="e.g. 9876543210"
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 dark:text-slate-300 mb-1 block">Guardian Mobile (10 Digits)</label>
              <input
                type="tel"
                maxLength={10}
                value={newStudent.guardianPhone}
                onChange={(e) => setNewStudent({ ...newStudent, guardianPhone: e.target.value.replace(/[^0-9]/g, '').slice(0, 10) })}
                placeholder="e.g. 9811122334"
                className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md shadow-brand-600/30 flex items-center gap-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Enroll Student</span>
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!studentToDelete}
        onClose={() => setStudentToDelete(null)}
        title="Remove Student Record"
        subtitle="Permanent action. This student will be erased from official institution records."
        maxWidth="max-w-md"
      >
        {studentToDelete && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-xs space-y-2">
              <div className="font-bold flex items-center gap-1.5 text-rose-700 dark:text-rose-300 text-sm">
                <AlertTriangle className="w-4 h-4" />
                <span>Confirm Removal</span>
              </div>
              <p>
                Are you sure you want to remove <strong>{studentToDelete.name}</strong> (Roll: {studentToDelete.id}) from Swastik Titans records?
              </p>
              <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900 text-slate-700 dark:text-slate-300 space-y-1 font-mono text-[11px]">
                <div>Course: {studentToDelete.course} ({studentToDelete.year})</div>
                <div>Pending Dues: {formatCurrency(studentToDelete.pendingAmount)}</div>
                <div>Phone: {studentToDelete.phone || 'N/A'}</div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteStudent(studentToDelete.id);
                  setStudentToDelete(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-600/30"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Permanently Delete Student</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  );
};

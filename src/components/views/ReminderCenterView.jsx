import React, { useState } from 'react';
import { useFeeGuard } from '../../context/FeeGuardContext';
import { 
  formatTemplateMessage, 
  findStudentsMatchingRule 
} from '../../data/reminderTemplates';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Modal } from '../common/Modal';
import { 
  BellRing, 
  Send, 
  Smartphone, 
  Mail, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Sparkles,
  RefreshCw,
  Sliders,
  Layers,
  ArrowRight,
  Plus,
  Edit2,
  Trash2,
  ToggleLeft,
  ToggleRight,
  CheckSquare,
  Users,
  Eye,
  ShieldAlert,
  Zap,
  Info
} from 'lucide-react';

export const ReminderCenterView = () => {
  const { 
    students, 
    reminderLogs, 
    sendReminder, 
    sendBulkReminders, 
    institutionSettings,
    reminderRules,
    addReminderRule,
    updateReminderRule,
    toggleReminderRule,
    deleteReminderRule,
    executeReminderRule,
    executeAllActiveRules,
    openStudentModal
  } = useFeeGuard();

  // Selected for Simulator & Preview
  const [selectedRuleId, setSelectedRuleId] = useState(reminderRules[1]?.id || reminderRules[0]?.id);
  const [selectedChannel, setSelectedChannel] = useState('WhatsApp');
  const [targetStudentId, setTargetStudentId] = useState(students[0]?.id || '');
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [broadcastProgress, setBroadcastProgress] = useState(0);

  // Modal State for Adding/Editing Rules
  const [isRuleModalOpen, setIsRuleModalOpen] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState(null); // null = Add, string = Edit
  const [ruleFormData, setRuleFormData] = useState({
    title: '',
    timingType: 'before', // 'before' | 'on_due' | 'after'
    days: 5,
    channels: { whatsapp: true, sms: true, email: false },
    severity: 'warning',
    subject: 'Fee Payment Reminder — {student_name}',
    template: `Dear {student_name} ({student_id}),\n\nYour semester fee of *{pending_amount}* for {course} is scheduled for *{due_date}*.\n\nQuick 1-Click UPI Payment Link: {payment_link}\n\nAccounts Office, {college_name}`,
    targetCourse: 'ALL',
    minPendingAmount: 1
  });

  // Modal State for Viewing Auto-Detected Students
  const [inspectRuleId, setInspectRuleId] = useState(null);

  const activeRule = reminderRules.find(r => r.id === selectedRuleId) || reminderRules[0];
  const targetStudent = students.find(s => s.id === targetStudentId) || students[0];

  const renderedPreview = targetStudent && activeRule
    ? formatTemplateMessage(activeRule.template, targetStudent, institutionSettings.collegeName)
    : 'No student selected or directory is empty.';

  // Open modal to create a new rule
  const handleOpenCreateModal = () => {
    setEditingRuleId(null);
    setRuleFormData({
      title: 'Advance Notice (5 Days Before)',
      timingType: 'before',
      days: 5,
      channels: { whatsapp: true, sms: true, email: false },
      severity: 'warning',
      subject: 'Fee Payment Reminder — {student_name}',
      template: `Dear {student_name} ({student_id}),\n\nYour semester tuition fee of *{pending_amount}* for {course} is due in {days} days on *{due_date}*.\n\nQuick UPI Payment Link: {payment_link}\n\nAccounts Office, {college_name}`,
      targetCourse: 'ALL',
      minPendingAmount: 1
    });
    setIsRuleModalOpen(true);
  };

  // Open modal to edit an existing rule
  const handleOpenEditModal = (rule) => {
    setEditingRuleId(rule.id);
    setRuleFormData({
      title: rule.title,
      timingType: rule.timingType,
      days: rule.days,
      channels: { ...rule.channels },
      severity: rule.severity,
      subject: rule.subject,
      template: rule.template,
      targetCourse: rule.targetCourse || 'ALL',
      minPendingAmount: rule.minPendingAmount || 1
    });
    setIsRuleModalOpen(true);
  };

  // Save Rule (Create or Update)
  const handleSaveRule = (e) => {
    e.preventDefault();
    if (!ruleFormData.title.trim()) return;

    if (editingRuleId) {
      updateReminderRule(editingRuleId, ruleFormData);
    } else {
      addReminderRule(ruleFormData);
    }
    setIsRuleModalOpen(false);
  };

  // Insert tag helper in template editor
  const handleInsertTag = (tag) => {
    setRuleFormData(prev => ({
      ...prev,
      template: prev.template + ' ' + tag
    }));
  };

  // Run Global Auto-Scan & Dispatch with animated progress bar
  const handleRunGlobalAutoScan = () => {
    setIsBroadcasting(true);
    setBroadcastProgress(0);

    let current = 0;
    const interval = setInterval(() => {
      current += 25;
      setBroadcastProgress(current);
      if (current >= 100) {
        clearInterval(interval);
        setIsBroadcasting(false);
        executeAllActiveRules();
      }
    }, 200);
  };

  // Rule Inspect modal data
  const inspectRule = inspectRuleId ? reminderRules.find(r => r.id === inspectRuleId) : null;
  const inspectedStudents = inspectRule ? findStudentsMatchingRule(inspectRule, students, institutionSettings.referenceDate) : [];

  return (
    <div className="space-y-8 pb-12">
      
      {/* 1. Header Banner with Action Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-subtle">
        <div className="space-y-1 max-w-2xl">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              Automated Reminder & Notification Engine
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              Smart Auto-Detection
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Set custom schedule rules for how many days before or after due date notices are triggered via WhatsApp, SMS, and Email. The engine automatically detects student names, pending amounts, and deadlines!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handleOpenCreateModal}
            className="px-4 py-2.5 rounded-xl border border-brand-600/30 text-brand-700 dark:text-brand-300 bg-brand-50/60 dark:bg-brand-950/40 hover:bg-brand-100 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom Schedule Rule</span>
          </button>

          <button
            onClick={handleRunGlobalAutoScan}
            disabled={isBroadcasting}
            className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/30 flex items-center gap-2 transition-all hover:scale-105 disabled:opacity-50"
          >
            <Zap className="w-4 h-4" />
            <span>⚡ Auto-Scan & Dispatch All Rules</span>
          </button>
        </div>
      </div>

      {/* Broadcast Progress Bar if active */}
      {isBroadcasting && (
        <div className="bg-slate-900 text-white p-5 rounded-3xl border border-brand-500 animate-pulse space-y-2.5 shadow-xl">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="flex items-center gap-2 text-emerald-300">
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
              Scanning enrolled student directory and dispatching automated multi-channel notices...
            </span>
            <span className="font-mono text-emerald-400">{broadcastProgress}%</span>
          </div>
          <div className="w-full bg-slate-800 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-brand-500 to-emerald-400 h-full transition-all duration-300"
              style={{ width: `${broadcastProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* 2. Admin Configured Reminder Rules Matrix */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base flex items-center gap-2">
              <span>Configured Reminder Schedules & Rules</span>
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 font-mono">
                {reminderRules.length} Rules Active
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Each rule continuously scans student due dates and automatically prepares personalized notices.
            </p>
          </div>

          <button
            onClick={handleOpenCreateModal}
            className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create New Rule</span>
          </button>
        </div>

        {/* Rules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {reminderRules.map((rule) => {
            const matchingStudents = findStudentsMatchingRule(rule, students, institutionSettings.referenceDate);
            const isMatch = matchingStudents.length > 0;

            return (
              <div 
                key={rule.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-4 ${
                  rule.enabled 
                    ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/90 dark:border-slate-700/80 shadow-sm'
                    : 'bg-slate-100/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                }`}
              >
                <div className="space-y-2.5">
                  {/* Top Bar: Timing Badge & Toggle */}
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold font-mono ${
                      rule.timingType === 'before'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                        : rule.timingType === 'on_due'
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                    }`}>
                      {rule.timingType === 'before' && `⏰ ${rule.days} Days Before Due Date`}
                      {rule.timingType === 'on_due' && `⚡ Due Date (Today)`}
                      {rule.timingType === 'after' && `🚨 ${rule.days} Days Overdue`}
                    </span>

                    <button
                      onClick={() => toggleReminderRule(rule.id)}
                      className="text-slate-400 hover:text-brand-600 transition-colors"
                      title={rule.enabled ? 'Click to Pause Rule' : 'Click to Enable Rule'}
                    >
                      {rule.enabled ? (
                        <ToggleRight className="w-6 h-6 text-brand-600" />
                      ) : (
                        <ToggleLeft className="w-6 h-6 text-slate-400" />
                      )}
                    </button>
                  </div>

                  {/* Title & Channels */}
                  <div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-sm">
                      {rule.title}
                    </h4>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      {rule.channels.whatsapp && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-1">
                          <MessageSquare className="w-2.5 h-2.5" /> WhatsApp
                        </span>
                      )}
                      {rule.channels.sms && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 flex items-center gap-1">
                          <Smartphone className="w-2.5 h-2.5" /> SMS
                        </span>
                      )}
                      {rule.channels.email && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 flex items-center gap-1">
                          <Mail className="w-2.5 h-2.5" /> Email
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Live Auto-Detected Target Students Pill */}
                  <div 
                    onClick={() => setInspectRuleId(rule.id)}
                    className={`p-2.5 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-colors ${
                      isMatch
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100/80'
                        : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <Users className="w-3.5 h-3.5" />
                      <span>{matchingStudents.length} Students Auto-Detected</span>
                    </div>
                    <span className="text-[10px] font-bold text-brand-600 dark:text-brand-400 flex items-center gap-0.5">
                      <Eye className="w-3 h-3" /> View
                    </span>
                  </div>
                </div>

                {/* Bottom Card Actions */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenEditModal(rule)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                      title="Edit Rule Settings & Template"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => deleteReminderRule(rule.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Delete Rule"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => executeReminderRule(rule.id)}
                    disabled={!rule.enabled || matchingStudents.length === 0}
                    className="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-40 text-white font-bold text-xs shadow-sm flex items-center gap-1 transition-all"
                  >
                    <Send className="w-3 h-3" />
                    <span>Run Now ({matchingStudents.length})</span>
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Live Multi-Channel Simulator with Mobile Phone Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Simulator Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-brand-600" />
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              Interactive Dispatch Preview Simulator
            </h3>
          </div>
          <p className="text-xs text-slate-500">
            Select any student and rule to verify how the auto-detection engine populates their dynamic name, roll number, exact dues, and payment link.
          </p>

          <div className="space-y-4 pt-2">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                Target Student from Directory
              </label>
              <select
                value={targetStudentId}
                onChange={(e) => setTargetStudentId(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
              >
                {students.length > 0 ? (
                  students.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.id}) — {s.course} [{formatCurrency(s.pendingAmount)} Dues • Due: {s.dueDate}]
                    </option>
                  ))
                ) : (
                  <option value="">No students in directory</option>
                )}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                Schedule Rule / Template
              </label>
              <select
                value={selectedRuleId}
                onChange={(e) => setSelectedRuleId(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
              >
                {reminderRules.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                Preview Channel
              </label>
              <div className="flex gap-2">
                {[
                  { id: 'WhatsApp', icon: MessageSquare, label: 'WhatsApp' },
                  { id: 'SMS', icon: Smartphone, label: 'SMS' },
                  { id: 'Email', icon: Mail, label: 'Email' }
                ].map(ch => {
                  const Icon = ch.icon;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setSelectedChannel(ch.id)}
                      className={`flex-1 py-2 px-3 text-xs rounded-xl font-bold border flex items-center justify-center gap-1.5 transition-all ${
                        selectedChannel === ch.id
                          ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{ch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => {
                if (targetStudent) {
                  sendReminder(targetStudent.id, activeRule.id, null, selectedChannel);
                }
              }}
              disabled={!targetStudent}
              className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-brand-600/30 flex items-center justify-center gap-2 hover:scale-[1.02] transition-all"
            >
              <Send className="w-4 h-4" />
              <span>Dispatch Test {selectedChannel} to {targetStudent ? targetStudent.name : 'Student'}</span>
            </button>
          </div>
        </div>

        {/* Live Device Preview Box */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 text-white shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
              <span className="font-bold flex items-center gap-1.5 text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                Device Preview ({selectedChannel})
              </span>
              <span className="text-slate-400 font-mono">
                {targetStudent ? targetStudent.phone : '+91 98XXX XXXXX'}
              </span>
            </div>

            {/* Simulated Phone Screen Bubble */}
            <div className="mt-4 p-4 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-3 font-mono text-xs">
              {selectedChannel === 'WhatsApp' && (
                <div className="bg-emerald-950/80 border border-emerald-800/50 p-4 rounded-2xl text-emerald-100 whitespace-pre-wrap leading-relaxed shadow-sm">
                  {renderedPreview}
                </div>
              )}

              {selectedChannel === 'SMS' && (
                <div className="bg-slate-800 p-4 rounded-2xl text-slate-100 whitespace-pre-wrap leading-relaxed">
                  {renderedPreview}
                </div>
              )}

              {selectedChannel === 'Email' && (
                <div className="bg-white text-slate-900 p-4 rounded-2xl text-xs space-y-2 font-sans">
                  <div className="text-[11px] text-slate-500 border-b pb-1 font-semibold">
                    <strong>Subject:</strong> {activeRule ? activeRule.subject.replace('{student_name}', targetStudent?.name || 'Student') : 'Payment Notice'}
                  </div>
                  <div className="whitespace-pre-wrap text-slate-700 leading-relaxed">
                    {renderedPreview}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 text-[11px] text-slate-400 border-t border-slate-800 flex items-center justify-between">
            <span className="text-emerald-400 font-bold">✓ All dynamic student tags resolved</span>
            <span>Channel: {selectedChannel} Gateway</span>
          </div>
        </div>

      </div>

      {/* 4. Reminder Dispatch History Log */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-subtle space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
              Recent Reminder Audit Trail
            </h3>
            <p className="text-xs text-slate-500">
              Chronological log of all automated and rule-triggered notices dispatched.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-400 font-mono">
            {reminderLogs.length} Events Dispatched
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">Log ID</th>
                <th className="p-3.5">Student</th>
                <th className="p-3.5">Reminder Type</th>
                <th className="p-3.5">Channel</th>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Cost</th>
                <th className="p-3.5 text-right">Delivery Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {reminderLogs.length > 0 ? (
                reminderLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-mono text-slate-400">{log.id}</td>
                    <td className="p-3.5 font-semibold text-slate-900 dark:text-white">
                      {log.studentName} <span className="text-slate-400 font-mono font-normal">({log.studentId})</span>
                    </td>
                    <td className="p-3.5 text-slate-700 dark:text-slate-300 font-medium">
                      {log.type}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {log.channel}
                      </span>
                    </td>
                    <td className="p-3.5 text-slate-500 font-mono text-[11px]">{log.date}</td>
                    <td className="p-3.5 font-mono text-slate-500">{log.cost || '₹0.35'}</td>
                    <td className="p-3.5 text-right">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{log.status}</span>
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400 text-xs">
                    No reminder notices dispatched yet. Run auto-scan or send a test reminder above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. Modal: Add / Edit Custom Schedule Rule */}
      <Modal
        isOpen={isRuleModalOpen}
        onClose={() => setIsRuleModalOpen(false)}
        title={editingRuleId ? 'Edit Reminder Schedule Rule' : 'Create Custom Reminder Rule'}
        subtitle="Configure when the engine should automatically trigger notices and customize the dynamic message template."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveRule} className="space-y-4">
          
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
              Rule Title / Identifier
            </label>
            <input
              type="text"
              required
              value={ruleFormData.title}
              onChange={(e) => setRuleFormData({ ...ruleFormData, title: e.target.value })}
              placeholder="e.g. 5 Days Advance Notice"
              className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
            />
          </div>

          {/* Trigger Timing Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                Trigger Timing Condition
              </label>
              <select
                value={ruleFormData.timingType}
                onChange={(e) => setRuleFormData({ ...ruleFormData, timingType: e.target.value })}
                className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold"
              >
                <option value="before">X Days Before Due Date</option>
                <option value="on_due">On Due Date (Due Today)</option>
                <option value="after">X Days Overdue (Defaulter)</option>
              </select>
            </div>

            {ruleFormData.timingType !== 'on_due' && (
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  Number of Days ({ruleFormData.timingType === 'before' ? 'Before Due Date' : 'Days Overdue'})
                </label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  required
                  value={ruleFormData.days}
                  onChange={(e) => setRuleFormData({ ...ruleFormData, days: Number(e.target.value) })}
                  className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono font-bold"
                />
              </div>
            )}
          </div>

          {/* Channels Selection */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
              Enabled Communication Channels
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-slate-800 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={ruleFormData.channels.whatsapp}
                  onChange={(e) => setRuleFormData({
                    ...ruleFormData,
                    channels: { ...ruleFormData.channels, whatsapp: e.target.checked }
                  })}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                <span>WhatsApp</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-slate-800 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={ruleFormData.channels.sms}
                  onChange={(e) => setRuleFormData({
                    ...ruleFormData,
                    channels: { ...ruleFormData.channels, sms: e.target.checked }
                  })}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <Smartphone className="w-3.5 h-3.5 text-blue-500" />
                <span>SMS</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer text-slate-800 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={ruleFormData.channels.email}
                  onChange={(e) => setRuleFormData({
                    ...ruleFormData,
                    channels: { ...ruleFormData.channels, email: e.target.checked }
                  })}
                  className="rounded text-brand-600 focus:ring-brand-500"
                />
                <Mail className="w-3.5 h-3.5 text-purple-500" />
                <span>Email</span>
              </label>
            </div>
          </div>

          {/* Dynamic Template Message */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Message Content Template
              </label>
              <span className="text-[10px] text-slate-400">
                Click tags below to auto-insert
              </span>
            </div>

            {/* Dynamic Tag Chips */}
            <div className="flex flex-wrap gap-1.5 py-1">
              {[
                { tag: '{student_name}', label: '👤 Name' },
                { tag: '{student_id}', label: '🆔 Roll No' },
                { tag: '{pending_amount}', label: '💰 Due Fees' },
                { tag: '{due_date}', label: '📅 Due Date' },
                { tag: '{days_overdue}', label: '⏳ Days Overdue' },
                { tag: '{course}', label: '🎓 Course' },
                { tag: '{payment_link}', label: '🔗 Payment URL' },
                { tag: '{college_name}', label: '🏛️ College' }
              ].map(t => (
                <button
                  key={t.tag}
                  type="button"
                  onClick={() => handleInsertTag(t.tag)}
                  className="px-2 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-800 hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-brand-950 dark:hover:text-brand-300 border border-slate-200 dark:border-slate-700 transition-colors"
                >
                  {t.label}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              required
              value={ruleFormData.template}
              onChange={(e) => setRuleFormData({ ...ruleFormData, template: e.target.value })}
              className="w-full p-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono leading-relaxed"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setIsRuleModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/30 flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{editingRuleId ? 'Save Changes' : 'Create Rule'}</span>
            </button>
          </div>

        </form>
      </Modal>

      {/* 6. Modal: Inspect Auto-Detected Matching Students for a Rule */}
      {inspectRule && (
        <Modal
          isOpen={!!inspectRuleId}
          onClose={() => setInspectRuleId(null)}
          title={`Auto-Detected Students for: ${inspectRule.title}`}
          subtitle={`${inspectedStudents.length} students currently match this schedule's trigger criteria based on their due date and pending fee balance.`}
          maxWidth="max-w-2xl"
        >
          <div className="space-y-4">
            <div className="max-h-72 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
              {inspectedStudents.length > 0 ? (
                inspectedStudents.map(s => (
                  <div key={s.id} className="p-3 flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-slate-800/60">
                    <div>
                      <div className="font-bold text-slate-900 dark:text-white">
                        {s.name} <span className="text-slate-400 font-mono">({s.id})</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {s.course} • Due: <span className="font-mono">{formatDate(s.dueDate)}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-mono font-bold text-rose-600 dark:text-rose-400">
                        {formatCurrency(s.pendingAmount)} Dues
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {s.phone}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-slate-400 text-xs">
                  No students currently meet this rule's timing criteria.
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
              <span className="text-xs text-slate-500">
                All names, dues & links will be auto-populated upon dispatch.
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInspectRuleId(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Close
                </button>

                {inspectedStudents.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      executeReminderRule(inspectRule.id);
                      setInspectRuleId(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-600/30 flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Dispatch Notices Now ({inspectedStudents.length})</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
};

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { generateInitialStudents } from '../data/initialStudents';
import { calculateStudentRisk } from '../utils/riskEngine';
import { calculateOverdueDays } from '../utils/formatters';
import { 
  DEFAULT_REMINDER_RULES, 
  REMINDER_TEMPLATES, 
  formatTemplateMessage,
  findStudentsMatchingRule 
} from '../data/reminderTemplates';
import { 
  fetchStudentsFromNetlify, 
  saveStudentsToNetlify, 
  addStudentToNetlify,
  resetNetlifyStore
} from '../utils/apiService';
import confetti from 'canvas-confetti';

const FeeGuardContext = createContext(null);

export const FeeGuardProvider = ({ children }) => {
  // 1. Initial State with 10 Diverse Scenario Students & Netlify Cloud persistence
  const [students, setStudents] = useState(() => {
    try {
      const saved = localStorage.getItem('swastik_titans_students_v4');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return generateInitialStudents();
  });

  const [currentView, setCurrentView] = useState('landing');
  const [userRole, setUserRole] = useState('admin'); // 'admin' | 'student'
  const [activeStudentId, setActiveStudentId] = useState(null); // For Student Portal
  const [selectedStudentId, setSelectedStudentId] = useState(null); // For Profile Modal
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [cloudSyncStatus, setCloudSyncStatus] = useState('ready'); // 'ready' | 'syncing' | 'synced'

  // Student Authentication Session
  const [authenticatedStudentId, setAuthenticatedStudentId] = useState(() => {
    try {
      const saved = localStorage.getItem('swastik_titans_auth_session_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed?.id || null;
      }
    } catch {}
    return null;
  });

  // Admin Authentication Lock (Fixed ID: Vashu, Pass: 123@123)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return localStorage.getItem('swastik_titans_admin_session_v1') === 'true';
    } catch {}
    return false;
  });

  // Admin Configurable Reminder Rules Engine
  const [reminderRules, setReminderRules] = useState(() => {
    try {
      const saved = localStorage.getItem('swastik_titans_rules_v2');
      if (saved) return JSON.parse(saved);
    } catch {}
    return DEFAULT_REMINDER_RULES;
  });

  const [institutionSettings, setInstitutionSettings] = useState({
    collegeName: 'Swastik Titans Institute of Technology',
    academicYear: '2026-2027',
    semester: 'Fall Semester 2026',
    referenceDate: '2026-08-15',
    lateFeeDailyRate: 50,
    gracePeriodDays: 3,
    channels: {
      whatsapp: true,
      sms: true,
      email: true
    }
  });

  // Global activity logs for reminder dispatches
  const [reminderLogs, setReminderLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('swastik_titans_reminder_logs_v2');
      if (saved) return JSON.parse(saved);
    } catch {}
    return [];
  });

  // On App Mount: Fetch from Netlify Cloud Storage & Self-Healing Replenishment
  useEffect(() => {
    // If students ever becomes empty, immediately populate with initial 10 benchmark students
    if (!students || !Array.isArray(students) || students.length === 0) {
      const initial = generateInitialStudents();
      setStudents(initial);
      if (initial.length > 0) setActiveStudentId(initial[0].id);
      try {
        localStorage.setItem('swastik_titans_students_v4', JSON.stringify(initial));
      } catch (e) {}
    }

    const initNetlifySync = async () => {
      setCloudSyncStatus('syncing');
      const cloudStudents = await fetchStudentsFromNetlify();
      if (cloudStudents && Array.isArray(cloudStudents) && cloudStudents.length > 0) {
        setStudents(cloudStudents);
        if (!activeStudentId && cloudStudents.length > 0) {
          setActiveStudentId(cloudStudents[0].id);
        }
        setCloudSyncStatus('synced');
        console.log('[Swastik Titans] Loaded', cloudStudents.length, 'students from Netlify Cloud Storage.');
      } else {
        setCloudSyncStatus('ready');
      }
    };
    initNetlifySync();
  }, []);

  // Save to LocalStorage & Sync with Netlify Cloud
  useEffect(() => {
    if (students && Array.isArray(students) && students.length > 0) {
      try {
        localStorage.setItem('swastik_titans_students_v4', JSON.stringify(students));
      } catch (e) {
        console.error('Storage error', e);
      }
    }
  }, [students]);

  useEffect(() => {
    try {
      localStorage.setItem('swastik_titans_rules_v2', JSON.stringify(reminderRules));
    } catch (e) {}
  }, [reminderRules]);

  useEffect(() => {
    try {
      localStorage.setItem('swastik_titans_reminder_logs_v2', JSON.stringify(reminderLogs));
    } catch (e) {}
  }, [reminderLogs]);

  // Set default active student if empty
  useEffect(() => {
    if (students.length > 0 && !activeStudentId) {
      setActiveStudentId(students[0].id);
    }
  }, [students, activeStudentId]);

  // Toast Notification System
  const addToast = (title, message, type = 'success') => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 4);
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Enriched Students with Real-time Dynamic Risk & Late Fine Engine calculations
  const enrichedStudents = useMemo(() => {
    const dailyRate = Number(institutionSettings.lateFeeDailyRate) || 50;
    const gracePeriod = Number(institutionSettings.gracePeriodDays) || 3;

    return students.map(s => {
      const daysOverdue = calculateOverdueDays(s.dueDate, institutionSettings.referenceDate);
      const riskMeta = calculateStudentRisk({ ...s, daysOverdue }, institutionSettings.referenceDate);

      // Determine accurate payment status
      let currentStatus = s.status;
      if (s.pendingAmount <= 0) {
        currentStatus = 'Paid';
      } else if (daysOverdue > 0) {
        currentStatus = 'Overdue';
      } else {
        currentStatus = 'Due Soon';
      }

      // Dynamic Late Fine / Penalty Calculation
      let fineAmount = 0;
      const isFineWaived = s.fineWaived === true;

      if (isFineWaived) {
        fineAmount = 0;
      } else if (s.customFine !== undefined && s.customFine !== null) {
        fineAmount = Math.max(0, Number(s.customFine) || 0);
      } else if (currentStatus === 'Overdue' && daysOverdue > gracePeriod && s.pendingAmount > 0) {
        fineAmount = (daysOverdue - gracePeriod) * dailyRate;
      }

      const totalPayableWithFine = (Number(s.pendingAmount) || 0) + fineAmount;

      return {
        ...s,
        daysOverdue,
        riskScore: riskMeta.score,
        riskTier: riskMeta.tier,
        riskFactors: riskMeta.factors,
        riskRecommendation: riskMeta.recommendation,
        status: currentStatus,
        fineAmount,
        isFineWaived,
        totalPayableWithFine,
        dailyFineRate: dailyRate,
        gracePeriodDays: gracePeriod
      };
    });
  }, [students, institutionSettings.referenceDate, institutionSettings.lateFeeDailyRate, institutionSettings.gracePeriodDays]);

  // 100% Real Dynamic Statistics
  const stats = useMemo(() => {
    const totalCount = enrichedStudents.length;
    const totalFees = enrichedStudents.reduce((sum, s) => sum + (Number(s.totalFee) || 0), 0);
    const collectedAmount = enrichedStudents.reduce((sum, s) => sum + (Number(s.paidAmount) || 0), 0);
    const pendingAmount = enrichedStudents.reduce((sum, s) => sum + (Number(s.pendingAmount) || 0), 0);
    const totalFines = enrichedStudents.reduce((sum, s) => sum + (Number(s.fineAmount) || 0), 0);
    const totalGrossPending = pendingAmount + totalFines;
    
    const defaulterList = enrichedStudents.filter(s => s.status === 'Overdue' && s.pendingAmount > 0);
    const highRiskList = enrichedStudents.filter(s => s.riskScore >= 61 && s.pendingAmount > 0);
    const dueSoonList = enrichedStudents.filter(s => s.status === 'Due Soon');
    const paidList = enrichedStudents.filter(s => s.status === 'Paid');

    const collectionPercentage = totalFees > 0 
      ? Number(((collectedAmount / totalFees) * 100).toFixed(1)) 
      : 0;

    const selfRegList = enrichedStudents.filter(s => s.registeredBy === 'self' || s.registeredAt);

    return {
      totalStudents: totalCount,
      activeDatasetCount: totalCount,
      totalFees,
      collectedAmount,
      pendingAmount,
      totalFines,
      totalGrossPending,
      collectionPercentage,
      defaulterCount: defaulterList.length,
      highRiskCount: highRiskList.length,
      selfRegisteredCount: selfRegList.length,
      selfRegisteredStudents: selfRegList,
      activeDefaulters: defaulterList,
      highRiskStudents: highRiskList,
      dueSoonStudents: dueSoonList,
      paidStudents: paidList
    };
  }, [enrichedStudents]);

  // Selected Student for Deep Profile Modal
  const selectedStudent = useMemo(() => {
    if (!selectedStudentId) return null;
    return enrichedStudents.find(s => s.id === selectedStudentId) || null;
  }, [selectedStudentId, enrichedStudents]);

  // Active Student for Student Self-Service Portal
  const activeStudent = useMemo(() => {
    if (!activeStudentId && enrichedStudents.length > 0) return enrichedStudents[0];
    return enrichedStudents.find(s => s.id === activeStudentId) || null;
  }, [activeStudentId, enrichedStudents]);

  // Actions
  const openStudentModal = (studentOrId) => {
    const id = typeof studentOrId === 'string' ? studentOrId : studentOrId.id;
    setSelectedStudentId(id);
    setIsProfileModalOpen(true);
  };

  const closeStudentModal = () => {
    setIsProfileModalOpen(false);
    setSelectedStudentId(null);
  };

  /**
   * Manual trigger to sync current data to Netlify Cloud Storage
   */
  const syncToNetlifyCloud = async () => {
    setCloudSyncStatus('syncing');
    const success = await saveStudentsToNetlify(students);
    if (success) {
      setCloudSyncStatus('synced');
      addToast('Cloud Synced', `☁️ Saved ${students.length} student records securely.`, 'success');
    } else {
      setCloudSyncStatus('ready');
      addToast('Saved Locally', `Data saved securely to local cache.`, 'info');
    }
  };

  /**
   * Send a simulated reminder to a student
   */
  const sendReminder = (studentId, templateId = 'rule-urgent-7d', customText = null, channel = 'WhatsApp') => {
    const student = enrichedStudents.find(s => s.id === studentId);
    if (!student) return;

    const matchedRule = reminderRules.find(r => r.id === templateId);
    const templateText = customText || (matchedRule ? matchedRule.template : null) || (REMINDER_TEMPLATES.find(t => t.id === templateId)?.content) || '';
    const messageContent = formatTemplateMessage(templateText, student, institutionSettings.collegeName);

    const now = new Date();
    const formattedTime = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newReminder = {
      id: `REM-${Date.now().toString().slice(-4)}`,
      date: now.toISOString().split('T')[0],
      channel: channel || 'WhatsApp',
      type: matchedRule ? matchedRule.title : 'Automated Reminder',
      status: 'Delivered',
      text: messageContent
    };

    const updatedList = students.map(s => {
      if (s.id === studentId) {
        return {
          ...s,
          remindersSent: [newReminder, ...(s.remindersSent || [])],
          remindersSentCount: (s.remindersSentCount || 0) + 1,
          lastReminderDate: formattedTime
        };
      }
      return s;
    });

    setStudents(updatedList);
    saveStudentsToNetlify(updatedList);

    // Add to global logs
    const newLog = {
      id: `RLOG-${Date.now().toString().slice(-4)}`,
      studentName: student.name,
      studentId: student.id,
      type: matchedRule ? matchedRule.title : 'Automated Notice',
      channel: channel || 'WhatsApp',
      date: formattedTime,
      status: 'Delivered',
      cost: channel === 'Email' ? '₹0.02' : '₹0.35'
    };

    setReminderLogs(prev => [newLog, ...prev]);

    addToast(
      'Reminder Sent Successfully',
      `✅ Automated ${channel} reminder delivered to ${student.name} (${student.id}) for ${student.pendingAmount ? `₹${student.pendingAmount.toLocaleString('en-IN')}` : 'fee dues'}.`,
      'success'
    );
  };

  /**
   * Send reminders to multiple students at once
   */
  const sendBulkReminders = (studentIds, templateId = 'rule-overdue-3d', channel = 'WhatsApp') => {
    if (!studentIds || !studentIds.length) return;

    const now = new Date();
    const formattedTime = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const matchedRule = reminderRules.find(r => r.id === templateId);
    const templateText = matchedRule ? matchedRule.template : (REMINDER_TEMPLATES.find(t => t.id === templateId)?.content || '');

    const targetStudents = enrichedStudents.filter(s => studentIds.includes(s.id));

    const updatedList = students.map(s => {
      if (studentIds.includes(s.id)) {
        const messageContent = formatTemplateMessage(templateText, s, institutionSettings.collegeName);
        const newReminder = {
          id: `REM-${Date.now().toString().slice(-4)}-${s.id}`,
          date: now.toISOString().split('T')[0],
          channel,
          type: matchedRule ? matchedRule.title : 'Bulk Notice',
          status: 'Delivered',
          text: messageContent
        };
        return {
          ...s,
          remindersSent: [newReminder, ...(s.remindersSent || [])],
          remindersSentCount: (s.remindersSentCount || 0) + 1,
          lastReminderDate: formattedTime
        };
      }
      return s;
    });

    setStudents(updatedList);
    saveStudentsToNetlify(updatedList);

    // Add batch to global logs
    const newLogs = targetStudents.slice(0, 15).map(s => ({
      id: `RLOG-${Date.now().toString().slice(-4)}-${s.id}`,
      studentName: s.name,
      studentId: s.id,
      type: matchedRule ? matchedRule.title : 'Automated Broadcast',
      channel,
      date: formattedTime,
      status: 'Delivered',
      cost: '₹0.35'
    }));

    setReminderLogs(prev => [...newLogs, ...prev]);

    addToast(
      'Bulk Dispatch Completed',
      `🚀 Successfully dispatched ${studentIds.length} automated ${channel} notices!`,
      'success'
    );
  };

  /**
   * Execute a specific reminder rule by auto-detecting eligible students
   */
  const executeReminderRule = (ruleId) => {
    const rule = reminderRules.find(r => r.id === ruleId);
    if (!rule) return;

    const matchingStudents = findStudentsMatchingRule(rule, enrichedStudents, institutionSettings.referenceDate);

    if (matchingStudents.length === 0) {
      addToast('No Matching Students', `0 students currently match the schedule criteria for "${rule.title}".`, 'info');
      return;
    }

    const enabledChannels = Object.entries(rule.channels).filter(([_, v]) => v).map(([k]) => k.toUpperCase());
    const primaryChannel = enabledChannels.length > 0 ? (enabledChannels.includes('WHATSAPP') ? 'WhatsApp' : enabledChannels[0]) : 'WhatsApp';

    sendBulkReminders(matchingStudents.map(s => s.id), rule.id, primaryChannel);
  };

  /**
   * Execute all active reminder rules across entire student dataset
   */
  const executeAllActiveRules = () => {
    const activeRules = reminderRules.filter(r => r.enabled);
    if (activeRules.length === 0) {
      addToast('No Active Rules', 'Please enable at least one reminder schedule rule.', 'warning');
      return;
    }

    let totalDispatched = 0;
    activeRules.forEach(rule => {
      const matching = findStudentsMatchingRule(rule, enrichedStudents, institutionSettings.referenceDate);
      if (matching.length > 0) {
        totalDispatched += matching.length;
        const enabledChannels = Object.entries(rule.channels).filter(([_, v]) => v).map(([k]) => k.toUpperCase());
        const primaryChannel = enabledChannels.length > 0 ? (enabledChannels.includes('WHATSAPP') ? 'WhatsApp' : enabledChannels[0]) : 'WhatsApp';
        sendBulkReminders(matching.map(s => s.id), rule.id, primaryChannel);
      }
    });

    if (totalDispatched === 0) {
      addToast('Auto-Scan Completed', 'All active students are evaluated. No pending notices due today.', 'info');
    }
  };

  /**
   * Add a new custom reminder rule configured by Admin
   */
  const addReminderRule = (newRule) => {
    const ruleObj = {
      id: `rule-custom-${Date.now().toString().slice(-4)}`,
      title: newRule.title || 'Custom Reminder Schedule',
      timingType: newRule.timingType || 'before', // 'before' | 'on_due' | 'after'
      days: Number(newRule.days) || 7,
      enabled: true,
      channels: newRule.channels || { whatsapp: true, sms: true, email: false },
      severity: newRule.severity || 'info',
      subject: newRule.subject || 'Fee Payment Notice — {student_name}',
      template: newRule.template || `Dear {student_name} ({student_id}),\n\nYour pending fee of *{pending_amount}* for {course} is due on {due_date}.\n\nPay here: {payment_link}\n— {college_name}`,
      targetCourse: newRule.targetCourse || 'ALL',
      minPendingAmount: Number(newRule.minPendingAmount) || 1
    };

    setReminderRules(prev => [ruleObj, ...prev]);
    addToast('Schedule Rule Created', `✅ Saved new schedule: "${ruleObj.title}". Auto-detection is active.`, 'success');
  };

  /**
   * Update an existing reminder rule
   */
  const updateReminderRule = (ruleId, updatedData) => {
    setReminderRules(prev => prev.map(r => r.id === ruleId ? { ...r, ...updatedData } : r));
    addToast('Schedule Updated', 'Reminder rule configurations saved successfully.', 'success');
  };

  /**
   * Toggle enabled status of a reminder rule
   */
  const toggleReminderRule = (ruleId) => {
    setReminderRules(prev => prev.map(r => {
      if (r.id === ruleId) {
        const nextState = !r.enabled;
        addToast(
          nextState ? 'Schedule Activated' : 'Schedule Paused',
          `"${r.title}" is now ${nextState ? 'Active' : 'Disabled'}.`,
          nextState ? 'success' : 'info'
        );
        return { ...r, enabled: nextState };
      }
      return r;
    }));
  };

  /**
   * Delete a custom reminder rule
   */
  const deleteReminderRule = (ruleId) => {
    setReminderRules(prev => prev.filter(r => r.id !== ruleId));
    addToast('Schedule Deleted', 'Reminder rule removed from schedule matrix.', 'info');
  };

  /**
   * Record fee payment (Online or Offline)
   */
  const recordPayment = (studentId, amount, mode = 'Online UPI', refNo = null) => {
    const payAmount = Number(amount);
    if (!payAmount || payAmount <= 0) return;

    const transactionId = refNo || `TXN-${Date.now().toString().slice(-6)}`;
    const now = new Date();
    const formattedDate = now.toISOString().split('T')[0];

    let updatedStudentObj = null;

    const updatedList = students.map(s => {
      if (s.id === studentId) {
        const newPaid = Math.min(s.totalFee, (s.paidAmount || 0) + payAmount);
        const newPending = Math.max(0, s.totalFee - newPaid);
        const newStatus = newPending === 0 ? 'Paid' : s.status;

        const newTxn = {
          id: transactionId,
          date: formattedDate,
          amount: payAmount,
          mode,
          status: 'Success',
          refNo: transactionId
        };

        updatedStudentObj = {
          ...s,
          paidAmount: newPaid,
          pendingAmount: newPending,
          status: newStatus,
          previousLatePayments: Math.max(0, s.previousLatePayments - 1),
          paymentHistory: [newTxn, ...(s.paymentHistory || [])]
        };

        return updatedStudentObj;
      }
      return s;
    });

    setStudents(updatedList);
    saveStudentsToNetlify(updatedList);

    // Trigger celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {}

    addToast(
      'Payment Recorded Successfully',
      `🎉 Received ₹${payAmount.toLocaleString('en-IN')} via ${mode}.`,
      'success'
    );

    return updatedStudentObj;
  };

  /**
   * Add new student record and save to Netlify Cloud Storage
   */
  const addStudent = async (newStudent) => {
    const total = Number(newStudent.totalFee) || 60000;
    const paid = Number(newStudent.paidAmount) || 0;
    const pending = Math.max(0, total - paid);

    const studentObj = {
      id: newStudent.id || `STU${String(students.length + 1).padStart(3, '0')}`,
      name: newStudent.name || 'New Student',
      course: newStudent.course || 'BCA',
      year: newStudent.year || '1st Year',
      email: newStudent.email || `${newStudent.name.toLowerCase().replace(/\s+/g, '.')}@college.edu`,
      phone: newStudent.phone || '+91 98765 00000',
      guardianPhone: newStudent.guardianPhone || '+91 98111 00000',
      totalFee: total,
      paidAmount: paid,
      pendingAmount: pending,
      dueDate: newStudent.dueDate || '2026-08-25',
      previousLatePayments: Number(newStudent.previousLatePayments) || 0,
      remindersIgnored: 0,
      status: pending === 0 ? 'Paid' : 'Due Soon',
      paymentHistory: paid > 0 ? [
        {
          id: `TXN-${Date.now().toString().slice(-6)}`,
          date: new Date().toISOString().split('T')[0],
          amount: paid,
          mode: 'Online UPI',
          status: 'Success',
          refNo: `TXN${Date.now().toString().slice(-8)}`
        }
      ] : [],
      remindersSent: []
    };

    const updatedList = [studentObj, ...students];
    setStudents(updatedList);
    if (!activeStudentId) setActiveStudentId(studentObj.id);

    // Save to Netlify Cloud Storage
    setCloudSyncStatus('syncing');
    await addStudentToNetlify(studentObj);
    saveStudentsToNetlify(updatedList);
    setCloudSyncStatus('synced');

    addToast(
      'Student Enrolled', 
      `Student ${studentObj.name} (${studentObj.id}) added to official roster.`, 
      'success'
    );
  };

  /**
   * Replace / merge dataset from CSV and sync to Netlify
   */
  const importStudentsFromCsv = async (importedList) => {
    if (!importedList || !importedList.length) return;
    setStudents(importedList);
    if (importedList.length > 0) setActiveStudentId(importedList[0].id);
    setCloudSyncStatus('syncing');
    await saveStudentsToNetlify(importedList);
    setCloudSyncStatus('synced');

    addToast(
      'Dataset Synced',
      `📥 Saved ${importedList.length} student records successfully.`,
      'success'
    );
  };

  /**
   * Reset all students data to the 10 benchmark dataset
   */
  const resetToDefaultData = async () => {
    const defaults = generateInitialStudents();
    setStudents(defaults);
    setActiveStudentId(defaults.length > 0 ? defaults[0].id : null);
    setSelectedStudentId(null);
    localStorage.removeItem('swastik_titans_students_v2');
    localStorage.removeItem('swastik_titans_reminder_logs_v2');
    await saveStudentsToNetlify(defaults);
    addToast('Dataset Reset', 'Reset dataset to 10 benchmark students and synced to cloud.', 'info');
  };

  // Authenticated Student Object (Private for Student Mode)
  const loggedInStudent = useMemo(() => {
    if (!authenticatedStudentId) return null;
    return enrichedStudents.find(s => s.id === authenticatedStudentId) || null;
  }, [authenticatedStudentId, enrichedStudents]);

  /**
   * Update student profile fields (by student or admin)
   */
  const updateStudentProfile = (studentId, updatedData) => {
    const updatedList = students.map(s => {
      if (s.id === studentId) {
        return { ...s, ...updatedData };
      }
      return s;
    });

    setStudents(updatedList);
    saveStudentsToNetlify(updatedList);
    addToast('Profile Updated', 'Student profile details updated successfully.', 'success');
  };

  /**
   * Delete student record by Admin
   */
  const deleteStudent = async (studentId) => {
    const studentToDelete = students.find(s => s.id === studentId);
    if (!studentToDelete) return;

    const updatedList = students.filter(s => s.id !== studentId);
    setStudents(updatedList);

    if (selectedStudentId === studentId) {
      setSelectedStudentId(null);
      setIsProfileModalOpen(false);
    }
    if (activeStudentId === studentId) {
      setActiveStudentId(updatedList.length > 0 ? updatedList[0].id : null);
    }

    // Save to LocalStorage & Sync to Netlify Cloud
    setCloudSyncStatus('syncing');
    await saveStudentsToNetlify(updatedList);
    setCloudSyncStatus('synced');

    addToast(
      'Student Removed', 
      `Student ${studentToDelete.name} (${studentToDelete.id}) was permanently removed from records.`, 
      'info'
    );
  };

  /**
   * Student Login with Email / Student ID and Password
   */
  const studentLogin = (identifier, password) => {
    if (!identifier || !identifier.trim()) {
      addToast('Input Required', 'Please enter your registered Email or Student ID.', 'warning');
      return { success: false, message: 'Email / ID required' };
    }

    if (!password || !password.trim()) {
      addToast('Password Required', 'Please enter your account password.', 'warning');
      return { success: false, message: 'Password required' };
    }

    const clean = identifier.trim().toLowerCase();
    const found = enrichedStudents.find(s => 
      s.id.toLowerCase() === clean ||
      (s.email && s.email.toLowerCase() === clean) ||
      (s.phone && s.phone.replace(/[^0-9]/g, '') === clean.replace(/[^0-9]/g, ''))
    );

    if (!found) {
      addToast(
        'Student Account Not Found', 
        `No enrolled student found with "${identifier}". Please check your email or Register below.`, 
        'error'
      );
      return { success: false, message: 'Account not found' };
    }

    // Check password if set
    if (found.password && found.password !== password) {
      addToast('Invalid Password', 'The password you entered does not match our records.', 'error');
      return { success: false, message: 'Invalid password' };
    }

    // Set authenticated session
    setAuthenticatedStudentId(found.id);
    setActiveStudentId(found.id);
    setUserRole('student');
    setCurrentView('student-portal');

    try {
      localStorage.setItem('swastik_titans_auth_session_v1', JSON.stringify({
        id: found.id,
        email: found.email,
        name: found.name
      }));
    } catch {}

    addToast('Login Successful', `👋 Welcome back, ${found.name}!`, 'success');
    return { success: true, student: found };
  };

  /**
   * Self-register student account with Email & Password
   */
  const registerStudent = async (studentData) => {
    // Fixed Standard Tuition Fee (Non-editable by student)
    const total = 60000;
    const paid = Number(studentData.paidAmount) || 0;
    const pending = Math.max(0, total - paid);
    const assignedId = (studentData.id && studentData.id.trim()) 
      ? studentData.id.trim().toUpperCase() 
      : `STU${String(students.length + 1).padStart(3, '0')}`;

    const studentObj = {
      id: assignedId,
      name: studentData.name || 'New Student',
      course: studentData.course || 'BCA',
      year: studentData.year || '1st Year',
      email: studentData.email || `${studentData.name.toLowerCase().replace(/\s+/g, '.')}@college.edu`,
      password: studentData.password || '123456',
      phone: studentData.phone || '+91 98765 00000',
      guardianPhone: studentData.guardianPhone || '+91 98111 00000',
      totalFee: total,
      paidAmount: paid,
      pendingAmount: pending,
      dueDate: studentData.dueDate || '2026-08-25',
      previousLatePayments: 0,
      remindersIgnored: 0,
      registeredAt: new Date().toISOString(),
      registeredBy: studentData.registeredBy || 'self',
      status: pending === 0 ? 'Paid' : 'Due Soon',
      paymentHistory: paid > 0 ? [
        {
          id: `TXN-${Date.now().toString().slice(-6)}`,
          date: new Date().toISOString().split('T')[0],
          amount: paid,
          mode: 'Online UPI',
          status: 'Success',
          refNo: `TXN${Date.now().toString().slice(-8)}`
        }
      ] : [],
      remindersSent: []
    };

    const updatedList = [studentObj, ...students];
    setStudents(updatedList);
    setAuthenticatedStudentId(studentObj.id);
    setActiveStudentId(studentObj.id);
    setUserRole('student');
    setCurrentView('student-portal');

    try {
      localStorage.setItem('swastik_titans_auth_session_v1', JSON.stringify({
        id: studentObj.id,
        email: studentObj.email,
        name: studentObj.name
      }));
    } catch {}

    // Save to Netlify Cloud Storage
    setCloudSyncStatus('syncing');
    await addStudentToNetlify(studentObj);
    saveStudentsToNetlify(updatedList);
    setCloudSyncStatus('synced');

    try {
      confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
    } catch {}

    addToast(
      'Registration Complete', 
      `🎉 Welcome to Swastik Titans, ${studentObj.name}! Your account (${studentObj.id}) is now active.`, 
      'success'
    );

    return studentObj;
  };

  /**
   * Log out active student session
   */
  const studentLogout = () => {
    setAuthenticatedStudentId(null);
    setActiveStudentId(null);
    try {
      localStorage.removeItem('swastik_titans_auth_session_v1');
    } catch {}
    setCurrentView('student-portal');
    addToast('Logged Out', 'You have securely logged out of your student account.', 'info');
  };

  /**
   * Admin Authentication with Fixed Credentials (ID: Vashu, Pass: 123@123)
   */
  const adminLogin = (username, password) => {
    if (!username || !password) {
      addToast('Input Required', 'Please enter Admin ID and Password.', 'warning');
      return { success: false, message: 'All fields required' };
    }

    const cleanUser = username.trim().toLowerCase();
    if (cleanUser === 'vashu' && password === '123@123') {
      setIsAdminAuthenticated(true);
      setUserRole('admin');
      try {
        localStorage.setItem('swastik_titans_admin_session_v1', 'true');
      } catch {}
      addToast('Admin Authorized', '🔐 Welcome, Administrator Vashu!', 'success');
      return { success: true };
    } else {
      addToast('Access Denied', 'Invalid Admin ID or Password. Only authorized administrators may enter.', 'error');
      return { success: false, message: 'Invalid Admin Credentials' };
    }
  };

  /**
   * Admin Logout
   */
  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    try {
      localStorage.removeItem('swastik_titans_admin_session_v1');
    } catch {}
    setUserRole('student');
    setCurrentView('landing');
    addToast('Admin Signed Out', 'Admin session locked successfully.', 'info');
  };

  /**
   * Waive late fine for a student
   */
  const waiveStudentFine = async (studentId) => {
    const updatedList = students.map(s => {
      if (s.id === studentId) {
        return { ...s, fineWaived: true, customFine: 0 };
      }
      return s;
    });
    setStudents(updatedList);
    await saveStudentsToNetlify(updatedList);
    addToast('Fine Waived', `Late penalty for student ${studentId} has been waived (₹0).`, 'success');
  };

  /**
   * Apply custom fine to a student
   */
  const setStudentCustomFine = async (studentId, amount) => {
    const num = Math.max(0, Number(amount) || 0);
    const updatedList = students.map(s => {
      if (s.id === studentId) {
        return { ...s, fineWaived: false, customFine: num };
      }
      return s;
    });
    setStudents(updatedList);
    await saveStudentsToNetlify(updatedList);
    addToast('Fine Updated', `Custom penalty of ₹${num.toLocaleString('en-IN')} applied to student ${studentId}.`, 'info');
  };

  /**
   * Reset fine to standard daily rate calculation
   */
  const resetStudentFine = async (studentId) => {
    const updatedList = students.map(s => {
      if (s.id === studentId) {
        const { fineWaived, customFine, ...rest } = s;
        return rest;
      }
      return s;
    });
    setStudents(updatedList);
    await saveStudentsToNetlify(updatedList);
    addToast('Fine Reset', `Reverted student ${studentId} to standard daily rate calculation.`, 'info');
  };

  /**
   * Bulk waive fines for multiple students
   */
  const bulkWaiveFines = async (studentIds) => {
    if (!studentIds || studentIds.length === 0) return;
    const targetSet = new Set(studentIds);
    const updatedList = students.map(s => {
      if (targetSet.has(s.id)) {
        return { ...s, fineWaived: true, customFine: 0 };
      }
      return s;
    });
    setStudents(updatedList);
    await saveStudentsToNetlify(updatedList);
    addToast('Bulk Fines Waived', `Waived late fines for ${studentIds.length} students.`, 'success');
  };

  /**
   * Bulk apply standard fine calculation
   */
  const bulkApplyStandardFines = async (studentIds) => {
    if (!studentIds || studentIds.length === 0) return;
    const targetSet = new Set(studentIds);
    const updatedList = students.map(s => {
      if (targetSet.has(s.id)) {
        const { fineWaived, customFine, ...rest } = s;
        return rest;
      }
      return s;
    });
    setStudents(updatedList);
    await saveStudentsToNetlify(updatedList);
    addToast('Standard Fines Applied', `Calculated standard late fines for ${studentIds.length} students.`, 'success');
  };

  /**
   * Update institution settings (fine rate, grace period, college details)
   */
  const updateInstitutionSettings = (newSettings) => {
    setInstitutionSettings(prev => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem('swastik_titans_settings_v2', JSON.stringify(updated));
      } catch {}
      return updated;
    });
    addToast('Settings Updated', 'Institution late fee rules and policy updated.', 'success');
  };

  const value = {
    students: enrichedStudents,
    stats,
    currentView,
    setCurrentView,
    userRole,
    setUserRole,
    activeStudentId,
    setActiveStudentId,
    activeStudent,
    authenticatedStudentId,
    loggedInStudent,
    isAdminAuthenticated,
    adminLogin,
    adminLogout,
    selectedStudent,
    isProfileModalOpen,
    openStudentModal,
    closeStudentModal,
    toasts,
    addToast,
    removeToast,
    sendReminder,
    sendBulkReminders,
    recordPayment,
    addStudent,
    deleteStudent,
    registerStudent,
    studentLogin,
    studentLogout,
    updateStudentProfile,
    importStudentsFromCsv,
    resetToDefaultData,
    reminderLogs,
    institutionSettings,
    setInstitutionSettings,
    updateInstitutionSettings,
    waiveStudentFine,
    setStudentCustomFine,
    resetStudentFine,
    bulkWaiveFines,
    bulkApplyStandardFines,
    cloudSyncStatus,
    syncToNetlifyCloud,
    reminderRules,
    addReminderRule,
    updateReminderRule,
    toggleReminderRule,
    deleteReminderRule,
    executeReminderRule,
    executeAllActiveRules
  };

  return (
    <FeeGuardContext.Provider value={value}>
      {children}
    </FeeGuardContext.Provider>
  );
};

export const useFeeGuard = () => {
  const context = useContext(FeeGuardContext);
  if (!context) {
    throw new Error('useFeeGuard must be used within a FeeGuardProvider');
  }
  return context;
};

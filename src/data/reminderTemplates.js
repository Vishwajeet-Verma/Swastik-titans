/**
 * Reminder Rules & Dynamic Template System for Swastik Titans.
 * Allows Admin to configure custom schedule days (X days before / on due date / X days overdue),
 * select target channels (WhatsApp, SMS, Email), and automatically detect student name, dues, and dates.
 */

export const DEFAULT_REMINDER_RULES = [
  {
    id: 'rule-advance-15d',
    title: 'Advance Notice (15 Days Before Due Date)',
    timingType: 'before', // 'before' | 'on_due' | 'after'
    days: 15,
    enabled: true,
    channels: { whatsapp: true, sms: false, email: true },
    severity: 'info',
    subject: 'Upcoming Semester Fee Reminder — {student_name}',
    template: `Dear {student_name} ({student_id}),\n\nThis is a friendly reminder that your semester fee of *{pending_amount}* for {course} is due in 15 days on *{due_date}*.\n\nTo ensure seamless academic access, please clear your balance using this direct payment link:\n{payment_link}\n\nWarm regards,\nAccounts Department, {college_name}`,
    targetCourse: 'ALL',
    minPendingAmount: 1
  },
  {
    id: 'rule-urgent-7d',
    title: 'Standard Payment Reminder (7 Days Before Due Date)',
    timingType: 'before',
    days: 7,
    enabled: true,
    channels: { whatsapp: true, sms: true, email: false },
    severity: 'warning',
    subject: 'Payment Reminder: Semester Fee Due on {due_date}',
    template: `Hello {student_name} ({student_id}),\n\nYour pending college fee of *{pending_amount}* for *{course}* is due in 7 days on *{due_date}*.\n\nQuick UPI / Card Payment Link: {payment_link}\n\nKindly clear your dues on time to avoid late fee surcharges. Contact accounts if you need assistance.\n— {college_name}`,
    targetCourse: 'ALL',
    minPendingAmount: 1
  },
  {
    id: 'rule-urgent-3d',
    title: 'Urgent Notice (3 Days Before Due Date)',
    timingType: 'before',
    days: 3,
    enabled: true,
    channels: { whatsapp: true, sms: true, email: true },
    severity: 'warning',
    subject: 'Urgent: Fee Due in 3 Days — {student_name}',
    template: `⚠️ *URGENT FEE REMINDER* ⚠️\n\nDear {student_name} ({student_id}),\n\nOnly 3 days remaining to settle your pending fee of *{pending_amount}* (Deadline: *{due_date}*).\n\nPay instantly via UPI / Card:\n{payment_link}\n\nAccounts Office, {college_name}`,
    targetCourse: 'ALL',
    minPendingAmount: 1
  },
  {
    id: 'rule-due-today',
    title: 'Final Notice (Due Date - Today)',
    timingType: 'on_due',
    days: 0,
    enabled: true,
    channels: { whatsapp: true, sms: true, email: true },
    severity: 'danger',
    subject: 'FINAL DAY: Semester Fee Due Today — {student_name}',
    template: `⚡ *FEE DUE TODAY* ⚡\n\nDear {student_name}, today (*{due_date}*) is the official deadline to clear your outstanding fee of *{pending_amount}* for {course}.\n\nPay immediately using 1-Click UPI:\n{payment_link}\n\nLate fine will be applicable starting tomorrow as per institutional policy.`,
    targetCourse: 'ALL',
    minPendingAmount: 1
  },
  {
    id: 'rule-overdue-3d',
    title: 'Defaulter Warning (3 Days Overdue)',
    timingType: 'after',
    days: 3,
    enabled: true,
    channels: { whatsapp: true, sms: true, email: false },
    severity: 'danger',
    subject: 'CRITICAL: Overdue Fee Notice — Defaulter Warning',
    template: `⚠️ *OVERDUE FEE NOTICE* ⚠️\n\nDear {student_name} ({student_id}),\n\nYour fee payment of *{pending_amount}* is now *{days_overdue} days OVERDUE* (Deadline was {due_date}).\n\nAs per college policy, daily late fee surcharge has been initiated. Settle immediately via:\n{payment_link}\n\nSwastik Titans Administration`,
    targetCourse: 'ALL',
    minPendingAmount: 1
  },
  {
    id: 'rule-overdue-7d',
    title: 'Dean Escalation Notice (7+ Days Overdue)',
    timingType: 'after',
    days: 7,
    enabled: true,
    channels: { whatsapp: true, sms: true, email: true },
    severity: 'danger',
    subject: 'FINAL NOTICE: Dean & HOD Escalation for Unpaid Fee ({student_name})',
    template: `🚨 *FINAL DEAN ESCALATION NOTICE* 🚨\n\nTo: {student_name} (Roll No: {student_id}, Department: {course})\n\nDespite repeated reminders, your outstanding semester fee of *{pending_amount}* remains unpaid and is *{days_overdue} days past due date*.\n\nYour case has been forwarded to the Head of Department & Dean of Student Affairs. Continued default may lead to suspension of hall ticket and portal access.\n\nImmediate Clearance Link: {payment_link}\nAccounts Helpdesk: +91 11 2345 6789`,
    targetCourse: 'ALL',
    minPendingAmount: 1
  }
];

export const REMINDER_TEMPLATES = DEFAULT_REMINDER_RULES.map(r => ({
  id: r.id,
  title: r.title,
  channel: Object.entries(r.channels).filter(([_, v]) => v).map(([k]) => k.toUpperCase()).join(' & ') || 'WhatsApp',
  stage: r.title,
  severity: r.severity,
  subject: r.subject,
  content: r.template,
  tags: [r.timingType, `${r.days}d`, r.severity]
}));

/**
 * Replace all dynamic tags in template with student specific attributes
 */
export const formatTemplateMessage = (templateText, student, collegeName = 'Swastik Titans Institute of Technology') => {
  if (!templateText || !student) return '';
  
  const paymentLink = `https://swastik-titans.edu/pay?stu=${student.id}&amt=${student.pendingAmount}`;
  
  return templateText
    .replace(/\{student_name\}/g, student.name || 'Student')
    .replace(/\{student_id\}/g, student.id || 'STU000')
    .replace(/\{course\}/g, student.course || 'Degree')
    .replace(/\{year\}/g, student.year || '2026')
    .replace(/\{pending_amount\}/g, `₹${(student.pendingAmount || 0).toLocaleString('en-IN')}`)
    .replace(/\{total_fee\}/g, `₹${(student.totalFee || 0).toLocaleString('en-IN')}`)
    .replace(/\{due_date\}/g, student.dueDate || '2026-08-20')
    .replace(/\{days_overdue\}/g, String(Math.max(1, student.daysOverdue || 0)))
    .replace(/\{college_name\}/g, collegeName)
    .replace(/\{payment_link\}/g, paymentLink);
};

/**
 * Automatically inspect enrolled students to find who matches a specific Reminder Rule
 */
export const findStudentsMatchingRule = (rule, students, referenceDate = '2026-08-15') => {
  if (!rule || !students || !students.length) return [];

  const refDateObj = new Date(referenceDate);

  return students.filter(student => {
    // Must have pending dues
    if (!student.pendingAmount || student.pendingAmount <= 0) return false;
    
    // Check course filter
    if (rule.targetCourse && rule.targetCourse !== 'ALL' && student.course !== rule.targetCourse) {
      return false;
    }

    // Check minimum pending amount filter
    if (rule.minPendingAmount && student.pendingAmount < rule.minPendingAmount) {
      return false;
    }

    if (!student.dueDate) return false;

    const dueDateObj = new Date(student.dueDate);
    const diffTime = dueDateObj.getTime() - refDateObj.getTime();
    const diffDays = Math.round(diffTime / (1000 * 3600 * 24)); // >0: days before, 0: due today, <0: days overdue

    if (rule.timingType === 'before') {
      // e.g. rule.days = 7: matches if due in 7 days (or within 1..7 days)
      return diffDays === rule.days || (diffDays > 0 && diffDays <= rule.days);
    } else if (rule.timingType === 'on_due') {
      // Due today or due date has arrived
      return diffDays === 0;
    } else if (rule.timingType === 'after') {
      // Overdue by at least rule.days
      const overdueDays = -diffDays;
      return overdueDays >= rule.days;
    }

    return false;
  });
};

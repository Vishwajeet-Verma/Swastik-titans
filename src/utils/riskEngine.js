/**
 * Swastik Titans Smart Risk Scoring Engine
 * Evaluates student behavior, payment history, deadlines, and communication logs
 * to generate a 0-100 predictive risk score with detailed factor breakdown.
 */

export const calculateStudentRisk = (student, refDate = '2026-08-15') => {
  const {
    totalFee = 60000,
    paidAmount = 0,
    pendingAmount = 0,
    dueDate,
    previousLatePayments = 0,
    remindersIgnored = 0,
  } = student;

  let score = 0;
  const factors = [];

  // If already fully paid
  if (pendingAmount <= 0) {
    return {
      score: 5,
      tier: 'Low',
      category: 'Paid / Zero Risk',
      factors: [
        { label: 'Fee 100% Cleared', impact: 'Positive', points: -95, desc: 'Student has zero outstanding dues.' }
      ],
      recommendation: 'Send receipt & term clearance certificate.'
    };
  }

  // 1. Previous Late Payments Factor (Max 30 pts)
  if (previousLatePayments >= 3) {
    score += 30;
    factors.push({
      label: `${previousLatePayments} Previous Late Payments`,
      impact: 'High Negative',
      points: +30,
      desc: 'Repeated history of delayed payments in prior semesters.'
    });
  } else if (previousLatePayments === 2) {
    score += 20;
    factors.push({
      label: '2 Previous Late Payments',
      impact: 'Moderate Negative',
      points: +20,
      desc: 'Moderate pattern of payment delays.'
    });
  } else if (previousLatePayments === 1) {
    score += 10;
    factors.push({
      label: '1 Previous Late Payment',
      impact: 'Low Negative',
      points: +10,
      desc: 'Occasional delay in previous cycle.'
    });
  } else {
    factors.push({
      label: 'Clean Payment Track Record',
      impact: 'Positive',
      points: 0,
      desc: 'No prior late payments recorded.'
    });
  }

  // 2. Pending Ratio Factor (Max 25 pts)
  const pendingRatio = totalFee > 0 ? (pendingAmount / totalFee) : 0;
  if (pendingRatio >= 0.8) {
    score += 25;
    factors.push({
      label: `High Pending Amount (${Math.round(pendingRatio * 100)}% of total fee)`,
      impact: 'High Negative',
      points: +25,
      desc: 'Majority of the semester fee remains unpaid.'
    });
  } else if (pendingRatio >= 0.4) {
    score += 18;
    factors.push({
      label: `Substantial Balance (${Math.round(pendingRatio * 100)}% pending)`,
      impact: 'Moderate Negative',
      points: +18,
      desc: 'Over 40% of total fee outstanding.'
    });
  } else {
    score += 8;
    factors.push({
      label: `Minor Balance (${Math.round(pendingRatio * 100)}% pending)`,
      impact: 'Low',
      points: +8,
      desc: 'Less than 40% of fee remains to be cleared.'
    });
  }

  // 3. Days Overdue / Proximity to Due Date (Max 25 pts)
  let daysOverdue = 0;
  if (dueDate) {
    const due = new Date(dueDate);
    const ref = new Date(refDate);
    daysOverdue = Math.ceil((ref.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
  }

  if (daysOverdue > 10) {
    score += 25;
    factors.push({
      label: `${daysOverdue} Days Overdue`,
      impact: 'Critical Negative',
      points: +25,
      desc: 'Overdue exceeds 10 days; entered chronic defaulter phase.'
    });
  } else if (daysOverdue > 3) {
    score += 18;
    factors.push({
      label: `${daysOverdue} Days Overdue`,
      impact: 'High Negative',
      points: +18,
      desc: 'Passed deadline beyond grace period.'
    });
  } else if (daysOverdue > 0) {
    score += 12;
    factors.push({
      label: `${daysOverdue} Days Overdue (Grace Period)`,
      impact: 'Moderate Negative',
      points: +12,
      desc: 'Recent deadline lapse.'
    });
  } else if (daysOverdue >= -3) {
    score += 8;
    factors.push({
      label: `Due within ${Math.abs(daysOverdue)} days`,
      impact: 'Caution',
      points: +8,
      desc: 'Approaching critical deadline within 72 hours.'
    });
  } else {
    score += 2;
    factors.push({
      label: `Due in ${Math.abs(daysOverdue)} days`,
      impact: 'Low',
      points: +2,
      desc: 'Sufficient time remaining before deadline.'
    });
  }

  // 4. Reminders Ignored Factor (Max 20 pts)
  if (remindersIgnored >= 3) {
    score += 20;
    factors.push({
      label: `${remindersIgnored} Reminders Ignored`,
      impact: 'High Negative',
      points: +20,
      desc: 'Student has not opened or responded to multiple alerts.'
    });
  } else if (remindersIgnored === 2) {
    score += 14;
    factors.push({
      label: '2 Reminders Ignored',
      impact: 'Moderate Negative',
      points: +14,
      desc: 'Repeated non-responsiveness to previous notices.'
    });
  } else if (remindersIgnored === 1) {
    score += 8;
    factors.push({
      label: '1 Reminder Ignored',
      impact: 'Low Negative',
      points: +8,
      desc: 'Initial reminder unopened.'
    });
  }

  // Cap score between 0 and 100
  score = Math.min(100, Math.max(5, score));

  // Determine recommendation based on score
  let recommendation = '';
  let tier = 'Low';

  if (score >= 81) {
    tier = 'Critical';
    recommendation = '🚨 Immediate Action: Send formal Defaulter Notice with WhatsApp payment link & flag to Head of Department for guardian contact.';
  } else if (score >= 61) {
    tier = 'High';
    recommendation = '⚠️ Proactive Intervention: Send urgent WhatsApp reminder with zero-fee EMI/installment split proposal.';
  } else if (score >= 31) {
    tier = 'Medium';
    recommendation = '🔔 Standard Reminder: Dispatch scheduled SMS & Email payment link with upcoming deadline countdown.';
  } else {
    tier = 'Low';
    recommendation = '✅ Low Risk: Standard friendly notice scheduled 3 days before deadline.';
  }

  return {
    score,
    tier,
    factors,
    recommendation,
    daysOverdue
  };
};

/**
 * Interactive What-If Risk Simulator helper
 */
export const simulateRiskScenario = ({
  totalFee = 60000,
  pendingAmount = 20000,
  daysOverdue = 12,
  previousLatePayments = 3,
  remindersIgnored = 2
}) => {
  const dummyDueDate = new Date('2026-08-15');
  dummyDueDate.setDate(dummyDueDate.getDate() - daysOverdue);
  const dueDateStr = dummyDueDate.toISOString().split('T')[0];

  return calculateStudentRisk({
    totalFee,
    paidAmount: totalFee - pendingAmount,
    pendingAmount,
    dueDate: dueDateStr,
    previousLatePayments,
    remindersIgnored
  });
};

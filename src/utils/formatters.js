/**
 * Format numeric value as Indian Rupee (e.g., ₹60,000 or ₹75.00 Lakhs)
 */
export const formatCurrency = (amount, compact = false) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0';
  
  const num = Number(amount);
  
  if (compact) {
    if (Math.abs(num) >= 10000000) {
      return `₹${(num / 10000000).toFixed(2)} Cr`;
    }
    if (Math.abs(num) >= 100000) {
      return `₹${(num / 100000).toFixed(2)}L`;
    }
    if (Math.abs(num) >= 1000) {
      return `₹${(num / 1000).toFixed(1)}K`;
    }
  }
  
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(num);
};

/**
 * Format numeric value as percentage string (e.g., 85%)
 */
export const formatPercentage = (val) => {
  if (val === undefined || val === null || isNaN(val)) return '0%';
  return `${Math.round(Number(val))}%`;
};

/**
 * Format a date string (YYYY-MM-DD) into readable format (e.g. 20 Aug 2026)
 */
export const formatDate = (dateString) => {
  if (!dateString) return '—';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
};

/**
 * Calculate days difference from current reference date (2026-08-15)
 * Returns positive number if overdue, negative if upcoming, 0 if due today
 */
export const calculateOverdueDays = (dueDateStr, refDateStr = '2026-08-15') => {
  if (!dueDateStr) return 0;
  const due = new Date(dueDateStr);
  const ref = new Date(refDateStr);
  const diffTime = ref.getTime() - due.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

/**
 * Formats a risk tier badge color and label
 */
export const getRiskTierMeta = (score) => {
  if (score >= 81) {
    return {
      tier: 'Critical',
      badgeColor: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
      dotColor: 'bg-rose-500',
      textColor: 'text-rose-600 dark:text-rose-400',
      bgColor: 'bg-rose-500',
      progressColor: 'from-rose-500 to-red-600',
      label: 'Critical Risk (81-100)',
      icon: 'AlertTriangle'
    };
  }
  if (score >= 61) {
    return {
      tier: 'High',
      badgeColor: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
      dotColor: 'bg-orange-500',
      textColor: 'text-orange-600 dark:text-orange-400',
      bgColor: 'bg-orange-500',
      progressColor: 'from-orange-500 to-amber-500',
      label: 'High Risk (61-80)',
      icon: 'AlertCircle'
    };
  }
  if (score >= 31) {
    return {
      tier: 'Medium',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      dotColor: 'bg-amber-500',
      textColor: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-500',
      progressColor: 'from-amber-500 to-yellow-400',
      label: 'Medium Risk (31-60)',
      icon: 'Clock'
    };
  }
  return {
    tier: 'Low',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
    dotColor: 'bg-emerald-500',
    textColor: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-500',
    progressColor: 'from-emerald-500 to-teal-400',
    label: 'Low Risk (0-30)',
    icon: 'CheckCircle'
  };
};

/**
 * Get payment status metadata (Paid, Due Soon, Overdue)
 */
export const getStatusMeta = (status, pendingAmount = 0, daysOverdue = 0) => {
  if (pendingAmount <= 0 || status === 'Paid') {
    return {
      status: 'Paid',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
      dotClass: 'bg-emerald-500',
      label: 'Paid'
    };
  }
  if (daysOverdue > 0 || status === 'Overdue') {
    return {
      status: 'Overdue',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800 animate-pulse-subtle',
      dotClass: 'bg-rose-500',
      label: `Overdue (${daysOverdue}d)`
    };
  }
  return {
    status: 'Due Soon',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800',
    dotClass: 'bg-amber-500',
    label: 'Due Soon'
  };
};

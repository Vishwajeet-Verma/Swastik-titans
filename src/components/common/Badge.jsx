import React from 'react';
import { getRiskTierMeta, getStatusMeta } from '../../utils/formatters';

export const RiskBadge = ({ score, size = 'md' }) => {
  const meta = getRiskTierMeta(score);
  
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm font-bold'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide ${meta.badgeColor} ${sizeClasses[size] || sizeClasses.md}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotColor} animate-pulse`}></span>
      <span>{meta.tier} Risk ({score})</span>
    </span>
  );
};

export const StatusBadge = ({ status, pendingAmount = 0, daysOverdue = 0, size = 'md' }) => {
  const meta = getStatusMeta(status, pendingAmount, daysOverdue);

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm font-bold'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${meta.badgeClass} ${sizeClasses[size] || sizeClasses.md}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`}></span>
      <span>{meta.label}</span>
    </span>
  );
};

import React from 'react';
import * as Icons from 'lucide-react';

export const StatCard = ({
  title,
  value,
  subtitle,
  icon: iconName,
  trend,
  trendPositive = true,
  color = 'brand', // brand, rose, amber, indigo, blue
  badgeText,
  onClick,
  className = ''
}) => {
  const IconComponent = Icons[iconName] || Icons.CircleDot;

  const colorStyles = {
    brand: {
      iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
      border: 'hover:border-emerald-300 dark:hover:border-emerald-700',
      accent: 'text-emerald-600 dark:text-emerald-400',
      pill: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
    },
    rose: {
      iconBg: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400',
      border: 'hover:border-rose-300 dark:hover:border-rose-700',
      accent: 'text-rose-600 dark:text-rose-400',
      pill: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
    },
    amber: {
      iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400',
      border: 'hover:border-amber-300 dark:hover:border-amber-700',
      accent: 'text-amber-600 dark:text-amber-400',
      pill: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
    },
    blue: {
      iconBg: 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400',
      border: 'hover:border-blue-300 dark:hover:border-blue-700',
      accent: 'text-blue-600 dark:text-blue-400',
      pill: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
    },
    indigo: {
      iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400',
      border: 'hover:border-indigo-300 dark:hover:border-indigo-700',
      accent: 'text-indigo-600 dark:text-indigo-400',
      pill: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
    }
  };

  const scheme = colorStyles[color] || colorStyles.brand;

  return (
    <div
      onClick={onClick}
      className={`relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-subtle transition-all duration-200 ${onClick ? 'cursor-pointer hover:shadow-card hover:-translate-y-0.5 ' + scheme.border : ''} ${className}`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {title}
          </span>
          <div className="text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight font-mono">
            {value}
          </div>
        </div>

        <div className={`p-3 rounded-xl ${scheme.iconBg}`}>
          <IconComponent className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs pt-3 border-t border-slate-100 dark:border-slate-800/80">
        {subtitle && (
          <span className="text-slate-500 dark:text-slate-400">
            {subtitle}
          </span>
        )}

        {trend && (
          <span className={`font-semibold inline-flex items-center gap-1 ${trendPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
            {trendPositive ? '↑' : '↓'} {trend}
          </span>
        )}

        {badgeText && (
          <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${scheme.pill}`}>
            {badgeText}
          </span>
        )}
      </div>
    </div>
  );
};

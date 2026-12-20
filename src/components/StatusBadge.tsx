import React from 'react';
import { StatusTone } from '../types';

interface StatusBadgeProps {
  label: string;
  tone?: StatusTone;
  mono?: boolean;
  className?: string;
}

const DOT_COLOR: Record<StatusTone, string> = {
  positive: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  info: 'bg-sky-500',
  neutral: 'bg-slate-400',
};

const BADGE_STYLE: Record<StatusTone, string> = {
  positive:
    'border-emerald-200/80 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300',
  warning:
    'border-amber-200/80 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300',
  danger:
    'border-rose-200/80 bg-rose-50 text-rose-700 dark:border-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300',
  info:
    'border-sky-200/80 bg-sky-50 text-sky-700 dark:border-sky-500/25 dark:bg-sky-500/15 dark:text-sky-300',
  neutral:
    'border-slate-200/80 bg-slate-100/80 text-slate-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  label,
  tone = 'neutral',
  mono = false,
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
        BADGE_STYLE[tone]
      } ${mono ? 'font-mono tabular-nums' : ''} ${className}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${DOT_COLOR[tone]}`} />
      <span>{label}</span>
    </span>
  );
};

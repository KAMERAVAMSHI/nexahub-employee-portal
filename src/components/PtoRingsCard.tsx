import React from 'react';
import { ChevronRight, Umbrella } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { ProgressRing } from './ProgressRing';

export const PtoRingsCard: React.FC = () => {
  const { leaveBalances, setActivePage } = usePortal();

  const buckets = [
    {
      label: 'Annual',
      remaining: Math.max(0, leaveBalances['Annual Leave'].total - leaveBalances['Annual Leave'].used),
      total: leaveBalances['Annual Leave'].total,
      ringClass: 'text-brand-600 dark:text-brand-400',
    },
    {
      label: 'Sick',
      remaining: Math.max(0, leaveBalances['Sick Leave'].total - leaveBalances['Sick Leave'].used),
      total: leaveBalances['Sick Leave'].total,
      ringClass: 'text-sky-600 dark:text-sky-400',
    },
    {
      label: 'Personal',
      remaining: Math.max(0, leaveBalances['Personal Day'].total - leaveBalances['Personal Day'].used),
      total: leaveBalances['Personal Day'].total,
      ringClass: 'text-amber-500 dark:text-amber-400',
    },
    {
      label: 'Abroad',
      remaining: Math.max(
        0,
        leaveBalances['Work From Abroad'].total - leaveBalances['Work From Abroad'].used
      ),
      total: leaveBalances['Work From Abroad'].total,
      ringClass: 'text-emerald-600 dark:text-emerald-400',
    },
  ];

  return (
    <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400">
            <Umbrella className="h-4 w-4" strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Leave Balances
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Available days this cycle
            </p>
          </div>
        </div>
        <button
          onClick={() => setActivePage('leave')}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-600 transition-colors hover:text-brand-700 dark:text-brand-400"
        >
          Request <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {buckets.map((b) => (
          <button
            key={b.label}
            type="button"
            onClick={() => setActivePage('leave')}
            className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 text-left transition-colors hover:border-slate-200 hover:bg-slate-50 dark:border-white/[0.06] dark:bg-navy-900/60 dark:hover:border-white/10"
          >
            <ProgressRing
              value={b.remaining}
              max={b.total}
              size={52}
              strokeWidth={5}
              indicatorClass={b.ringClass}
              centerLabel={`${b.remaining}`}
            />
            <div className="min-w-0">
              <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                {b.label}
              </div>
              <div className="mt-0.5 text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                of {b.total} days
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
};

import React, { useEffect, useState } from 'react';
import { Building2, Clock, Home as HomeIcon, LogIn, LogOut } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { formatElapsedDuration } from '../utils/dates';
import { StatusBadge } from './StatusBadge';

export const AttendanceClockCard: React.FC = () => {
  const { attendance, toggleCheckIn, setWorkLocation } = usePortal();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const currentClockStr = new Date(nowMs).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const elapsed = formatElapsedDuration(
    attendance.checkedIn ? attendance.checkInTimestamp : null,
    attendance.totalMinutesToday,
    nowMs
  );
  const shiftPct = Math.min(100, Math.round((elapsed.totalMinutes / 480) * 100));
  const loc = attendance.workLocation ?? 'Office';

  return (
    <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
              <Clock className="h-4 w-4" strokeWidth={2} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Time Today
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                General Shift · 09:30 – 18:30
              </p>
            </div>
          </div>
          <StatusBadge
            label={attendance.checkedIn ? 'Clocked In' : 'Not Clocked In'}
            tone={attendance.checkedIn ? 'positive' : 'neutral'}
          />
        </div>

        {/* Live Clock + Location Switch */}
        <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {attendance.checkedIn ? 'Elapsed today' : 'Current time'}
            </div>
            <div className="mt-0.5 text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
              {attendance.checkedIn ? elapsed.label : currentClockStr}
            </div>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-navy-900">
            {(['Office', 'Remote'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setWorkLocation(mode)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                  loc === mode
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-navy-800 dark:text-white'
                    : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {mode === 'Office' ? (
                  <Building2 className="h-3 w-3" strokeWidth={2} />
                ) : (
                  <HomeIcon className="h-3 w-3" strokeWidth={2} />
                )}
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* 8h Shift Progress Bar */}
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500 dark:text-slate-400">
              Shift progress (8h target)
            </span>
            <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">
              {shiftPct}%
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-navy-900">
            <div
              className="h-full rounded-full bg-brand-600 transition-[width] duration-300 dark:bg-brand-400"
              style={{ width: `${shiftPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="tabular-nums">
              {attendance.checkInTime ? `In: ${attendance.checkInTime}` : 'No punch recorded yet'}
            </span>
            <span className="tabular-nums">
              {attendance.checkOutTime
                ? `Last out: ${attendance.checkOutTime}`
                : `${loc} mode`}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Clock CTA */}
      <button
        type="button"
        onClick={toggleCheckIn}
        className={`mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors ${
          attendance.checkedIn
            ? 'bg-rose-600 text-white hover:bg-rose-700'
            : 'bg-brand-600 text-white hover:bg-brand-700'
        }`}
      >
        {attendance.checkedIn ? (
          <>
            <LogOut className="h-4 w-4" strokeWidth={2} />
            Web Clock-Out
          </>
        ) : (
          <>
            <LogIn className="h-4 w-4" strokeWidth={2} />
            Web Clock-In ({loc})
          </>
        )}
      </button>
    </section>
  );
};

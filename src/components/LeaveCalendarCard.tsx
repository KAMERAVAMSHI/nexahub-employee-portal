import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { getMonthGridDates, isDateInRange, isTodayISO } from '../utils/dates';

interface LeaveCalendarCardProps {
  onSelectOpenDate: (isoDate: string) => void;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const LeaveCalendarCard: React.FC<LeaveCalendarCardProps> = ({ onSelectOpenDate }) => {
  const { leaveRequests, holidays } = usePortal();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });

  const cells = useMemo(() => getMonthGridDates(cursor.year, cursor.month), [cursor.year, cursor.month]);
  const monthTitle = new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const shift = (delta: number) =>
    setCursor((p) => {
      const d = new Date(p.year, p.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <CalendarDays className="h-4 w-4" strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Leave Planner</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Click any open weekday to request PTO</p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-white/10 dark:bg-navy-900">
          <button type="button" onClick={() => shift(-1)} className="rounded-lg p-1.5 text-slate-500 hover:bg-white dark:text-slate-400 dark:hover:bg-navy-800" aria-label="Previous month">
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
          <span className="min-w-[108px] text-center text-xs font-semibold text-slate-800 dark:text-slate-100">{monthTitle}</span>
          <button type="button" onClick={() => shift(1)} className="rounded-lg p-1.5 text-slate-500 hover:bg-white dark:text-slate-400 dark:hover:bg-navy-800" aria-label="Next month">
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
        {DAYS.map((d) => <div key={d} className="py-1">{d}</div>)}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((cell) => {
          const holiday = holidays.find((h) => h.date === cell.iso);
          const approved = leaveRequests.find((r) => r.status === 'Approved' && isDateInRange(cell.iso, r.startDate, r.endDate));
          const pending = leaveRequests.find((r) => r.status === 'Pending' && isDateInRange(cell.iso, r.startDate, r.endDate));
          const canClick = cell.inCurrentMonth && !cell.isWeekend && !holiday;

          let tone = 'bg-white text-slate-700 hover:border-brand-300 hover:bg-brand-50/50 dark:bg-navy-900/40 dark:text-slate-200';
          let tip = 'Click to request leave';
          if (!cell.inCurrentMonth) { tone = 'text-slate-300 dark:text-slate-700'; tip = ''; }
          else if (holiday) { tone = 'border-brand-200 bg-brand-50 font-bold text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/20 dark:text-brand-300'; tip = `Holiday: ${holiday.name}`; }
          else if (approved) { tone = 'border-emerald-200 bg-emerald-50 font-bold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300'; tip = `Approved ${approved.type}`; }
          else if (pending) { tone = 'border-amber-200 bg-amber-50 font-bold text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-300'; tip = `Pending ${pending.type}`; }
          else if (cell.isWeekend) { tone = 'bg-slate-50/80 text-slate-400 dark:bg-navy-900/20 dark:text-slate-600'; tip = 'Weekend'; }

          return (
            <button
              key={cell.iso}
              type="button"
              disabled={!canClick}
              onClick={() => canClick && onSelectOpenDate(cell.iso)}
              title={tip}
              className={`flex h-9 flex-col items-center justify-center rounded-xl border border-transparent text-xs tabular-nums transition-colors disabled:cursor-default ${tone} ${
                isTodayISO(cell.iso) ? 'ring-2 ring-brand-600 dark:ring-brand-400' : ''
              }`}
            >
              <span>{cell.dayNum}</span>
              {(holiday || approved || pending) && cell.inCurrentMonth && (
                <span className={`mt-0.5 h-1 w-1 rounded-full ${holiday ? 'bg-brand-600' : approved ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 text-[11px] font-medium text-slate-500 dark:border-white/[0.06] dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />Approved PTO</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" />Pending</span>
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-brand-600" />Holiday</span>
      </div>
    </section>
  );
};

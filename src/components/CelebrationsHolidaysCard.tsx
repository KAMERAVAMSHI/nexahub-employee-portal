import React, { useState } from 'react';
import { Award, Cake, Calendar, Check, PartyPopper } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { getMonthDayParts } from '../utils/dates';
import { Avatar } from './Avatar';

export const CelebrationsHolidaysCard: React.FC = () => {
  const { celebrations, holidays, wishedCelebrationIds, sendCelebrationWish, setActivePage } =
    usePortal();
  const [pulseTab, setPulseTab] = useState<'celebrations' | 'holidays'>('celebrations');
  const upcomingHolidays = holidays.slice(0, 4);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-xl bg-slate-100 p-1 dark:bg-navy-900">
          <button
            type="button"
            onClick={() => setPulseTab('celebrations')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              pulseTab === 'celebrations'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-navy-800 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            Celebrations
          </button>
          <button
            type="button"
            onClick={() => setPulseTab('holidays')}
            className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
              pulseTab === 'holidays'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-navy-800 dark:text-white'
                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
            }`}
          >
            Holidays
          </button>
        </div>
        {pulseTab === 'holidays' && (
          <button
            onClick={() => setActivePage('leave')}
            className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            All ({holidays.length})
          </button>
        )}
      </div>

      {pulseTab === 'celebrations' ? (
        <div className="mt-4 space-y-2.5">
          {celebrations.map((c) => {
            const wished = wishedCelebrationIds.includes(c.id);
            const totalWishes = (c.wishesCount ?? 0) + (wished ? 1 : 0);
            return (
              <div
                key={c.id}
                className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-white/[0.06] dark:bg-navy-900/50"
              >
                <Avatar name={c.colleagueName} gradient={c.avatarColor} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {c.colleagueName}
                    </span>
                    <span className="shrink-0 text-[11px] font-medium text-slate-400">
                      · {c.dateLabel}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    {c.kind === 'Birthday' ? (
                      <Cake className="h-3.5 w-3.5 shrink-0 text-amber-500" strokeWidth={2} />
                    ) : (
                      <Award className="h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-brand-400" strokeWidth={2} />
                    )}
                    <span className="truncate">{c.detail}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => sendCelebrationWish(c.id)}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    wished
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-navy-850 dark:text-slate-200'
                  }`}
                >
                  {wished ? (
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                  ) : (
                    <PartyPopper className="h-3 w-3 text-amber-500" strokeWidth={2} />
                  )}
                  <span>{wished ? 'Wished' : 'Wish'}</span>
                  <span className="tabular-nums opacity-75">{totalWishes}</span>
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-4 space-y-2.5">
          {upcomingHolidays.map((h) => {
            const parts = getMonthDayParts(h.date);
            return (
              <div
                key={h.id}
                className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5 dark:border-white/[0.06] dark:bg-navy-900/50"
              >
                <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white text-center shadow-sm dark:border-white/10 dark:bg-navy-850">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
                    {parts.month}
                  </span>
                  <span className="text-sm font-bold leading-tight tabular-nums text-slate-900 dark:text-white">
                    {parts.day}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                    {h.name}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Calendar className="h-3 w-3" strokeWidth={2} />
                    <span>
                      {parts.weekday} · {h.type}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

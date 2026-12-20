import React from 'react';
import { ChevronRight, Eye, EyeOff, Inbox, Wallet } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { NavPage } from '../types';
import { formatHours } from '../utils/dates';

interface InboxPayCardProps {
  remainingTarget: number;
  weekStatus: string;
}

export const InboxPayCard: React.FC<InboxPayCardProps> = ({ remainingTarget, weekStatus }) => {
  const { payslips, policies, tickets, payMasked, togglePayMasked, setActivePage } = usePortal();

  const latestSlip = payslips[0];
  const pendingPolicies = policies.filter((p) => !p.acknowledged).length;
  const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;

  const actionItems: { label: string; meta: string; page: NavPage; tone: string }[] = [];
  if (weekStatus === 'Draft' && remainingTarget > 0) {
    actionItems.push({
      label: 'Complete weekly timesheet',
      meta: `${formatHours(remainingTarget)} left to 40h`,
      page: 'timesheet',
      tone: 'bg-brand-500',
    });
  }
  if (pendingPolicies > 0) {
    actionItems.push({
      label: `${pendingPolicies} ${pendingPolicies === 1 ? 'policy' : 'policies'} to acknowledge`,
      meta: 'Compliance review',
      page: 'policies',
      tone: 'bg-amber-500',
    });
  }
  if (openTickets > 0) {
    actionItems.push({
      label: `${openTickets} open helpdesk ticket${openTickets > 1 ? 's' : ''}`,
      meta: 'Awaiting update',
      page: 'helpdesk',
      tone: 'bg-sky-500',
    });
  }

  const netPay = latestSlip
    ? latestSlip.earnings.reduce((s, e) => s + e.amount, 0) -
      latestSlip.deductions.reduce((s, d) => s + d.amount, 0)
    : 0;

  return (
    <div className="flex flex-col gap-4">
      <section className="flex-1 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <Inbox className="h-4 w-4" strokeWidth={2} />
            </span>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Needs Attention</h2>
          </div>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {actionItems.length}
          </span>
        </div>

        <div className="mt-3 space-y-2">
          {actionItems.length === 0 ? (
            <p className="rounded-xl bg-emerald-50/70 px-3 py-2.5 text-xs font-medium text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              All caught up — no pending actions today.
            </p>
          ) : (
            actionItems.slice(0, 3).map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setActivePage(item.page)}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 text-left transition-colors hover:border-slate-200 dark:border-white/[0.06] dark:bg-navy-900/50 dark:hover:border-white/10"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className={`h-2 w-2 shrink-0 rounded-full ${item.tone}`} />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                      {item.label}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">{item.meta}</div>
                  </div>
                </div>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={2} />
              </button>
            ))
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white px-5 py-4 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <Wallet className="h-3.5 w-3.5" strokeWidth={2} />
            </span>
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Latest Net Pay · {latestSlip?.period ?? 'Nov'}
            </span>
          </div>
          <button
            type="button"
            onClick={togglePayMasked}
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
            title={payMasked ? 'Show pay amount' : 'Mask pay amount'}
            aria-label={payMasked ? 'Show pay amount' : 'Mask pay amount'}
          >
            {payMasked ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-2">
          <div className="text-xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
            {payMasked
              ? '$••••••'
              : netPay.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
          </div>
          <button
            type="button"
            onClick={() => setActivePage('payroll')}
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
          >
            Payslip <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      </section>
    </div>
  );
};

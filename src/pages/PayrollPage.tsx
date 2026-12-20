import React, { useEffect, useState } from 'react';
import { CreditCard, Eye, EyeOff, Printer, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { Payslip } from '../types';
import { formatCurrency, formatShortDate } from '../utils/dates';
import { StatusBadge } from '../components/StatusBadge';
import { PayBreakdownCard } from '../components/PayBreakdownCard';

export const PayrollPage: React.FC = () => {
  const { payslips, profile, payMasked, togglePayMasked, setActivePage } = usePortal();
  const [activeSlip, setActiveSlip] = useState<Payslip | null>(null);

  useEffect(() => {
    if (!activeSlip) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActiveSlip(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeSlip]);

  const recordedGross = payslips.reduce((s, p) => s + p.grossPay, 0);
  const recordedNet = payslips.reduce((s, p) => s + p.netPay, 0);
  const latestSlip = payslips[0];
  const money = (amount: number) => (payMasked ? '$••••••' : formatCurrency(amount));

  return (
    <div className="space-y-6">
      <div className={activeSlip ? 'no-print space-y-6' : 'space-y-6'}>
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Payslips & Benefits
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Review monthly earnings statements, deductions, and enrolled company benefits
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={togglePayMasked}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-navy-850 dark:text-slate-200 dark:hover:bg-navy-800"
            >
              {payMasked ? <Eye className="h-4 w-4 text-brand-600" /> : <EyeOff className="h-4 w-4 text-slate-500" />}
              {payMasked ? 'Show amounts' : 'Mask amounts'}
            </button>
            <button
              onClick={() => setActivePage('profile')}
              className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-navy-850 dark:text-slate-200 dark:hover:bg-navy-800"
            >
              <CreditCard className="h-4 w-4 text-brand-600 dark:text-brand-400" strokeWidth={1.75} />
              Manage direct deposit
            </button>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Last {payslips.length} statements gross
            </div>
            <div className="mt-2.5 text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
              {money(recordedGross)}
            </div>
            <div className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              Includes base salary, bonus, and stipends
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Last {payslips.length} statements net
            </div>
            <div className="mt-2.5 text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
              {money(recordedNet)}
            </div>
            <div className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
              Latest ({latestSlip?.period}):{' '}
              <span className="font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                {latestSlip ? money(latestSlip.netPay) : '—'}
              </span>
            </div>
          </div>
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              L&D stipend remaining
            </div>
            <div className="mt-2.5 text-2xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
              $1,660.00
            </div>
            <div className="mt-2.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
              $340.00 used of $2,000.00 annual allowance
            </div>
          </div>
        </div>

        {/* Visual Pay Breakdown Donut & Bar */}
        <PayBreakdownCard payslips={payslips} payMasked={payMasked} />

        {/* Payslips Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/[0.08]">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Recent payslips</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {profile.banking.paymentMethod} · {profile.banking.bankName}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-white/[0.08] dark:bg-navy-900/50 dark:text-slate-400">
                  <th className="px-5 py-3">Pay period</th>
                  <th className="px-4 py-3">Pay date</th>
                  <th className="px-4 py-3 text-right">Gross</th>
                  <th className="px-4 py-3 text-right">Net pay</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Statement</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {payslips.map((slip) => (
                  <tr
                    key={slip.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {slip.period}
                    </td>
                    <td className="px-4 py-3.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {formatShortDate(slip.payDate)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {money(slip.grossPay)}
                    </td>
                    <td className="px-4 py-3.5 text-right text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                      {money(slip.netPay)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={slip.status}
                        tone={slip.status === 'Paid' ? 'positive' : 'warning'}
                      />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setActiveSlip(slip)}
                        className="h-8 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-navy-800 dark:text-slate-200 dark:hover:border-brand-500/40"
                      >
                        View statement
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Benefits Cards */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              title: 'Health & dental PPO',
              status: 'Active · Employee + spouse',
              desc: '95% company-sponsored medical, dental, and vision coverage via BlueShield.',
            },
            {
              title: '401(k) retirement plan',
              status: 'Contributing 4% + 4% match',
              desc: 'Immediate vesting company match managed via Fidelity NetBenefits.',
            },
            {
              title: 'Wellness & connectivity',
              status: '$250 / month',
              desc: 'Automatic monthly stipend for home internet, gym, and wellness.',
            },
          ].map((b) => (
            <div
              key={b.title}
              className="space-y-1.5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850"
            >
              <div className="text-sm font-bold text-slate-900 dark:text-white">{b.title}</div>
              <div className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                {b.status}
              </div>
              <p className="pt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                {b.desc}
              </p>
            </div>
          ))}
        </section>
      </div>

      {/* Payslip Detail Modal (Print-Isolated Financial Ledger) */}
      {activeSlip && (
        <div
          className="print-backdrop fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setActiveSlip(null)}
        >
          <div
            className="print-sheet max-h-[90vh] w-full max-w-xl space-y-6 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-float dark:border-white/10 dark:bg-navy-850"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-4 dark:border-white/[0.08]">
              <div>
                <div className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                  NexaCore Technologies · Earnings statement
                </div>
                <h3 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                  {activeSlip.period}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {profile.firstName} {profile.lastName}{' '}
                  <span className="font-mono">({profile.employeeCode})</span> · Pay date{' '}
                  <span className="tabular-nums">{formatShortDate(activeSlip.payDate)}</span>
                </p>
              </div>
              <button
                onClick={() => setActiveSlip(null)}
                className="no-print rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close statement"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Earnings
                </h4>
                <div className="space-y-2.5 text-sm">
                  {activeSlip.earnings.map((e) => (
                    <div key={e.label} className="flex justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-300">{e.label}</span>
                      <span className="font-medium tabular-nums text-slate-900 dark:text-white">
                        {formatCurrency(e.amount)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between border-t border-slate-100 pt-2.5 font-bold text-slate-900 dark:border-white/[0.08] dark:text-white">
                    <span>Total gross</span>
                    <span className="tabular-nums">{formatCurrency(activeSlip.grossPay)}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                  Taxes & deductions
                </h4>
                <div className="space-y-2.5 text-sm">
                  {activeSlip.deductions.map((d) => (
                    <div key={d.label} className="flex justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-300">{d.label}</span>
                      <span className="font-medium tabular-nums text-rose-600 dark:text-rose-400">
                        -{formatCurrency(d.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-5 py-4 dark:border-emerald-500/20 dark:bg-emerald-500/10">
              <div>
                <div className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  Net pay deposited
                </div>
                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {profile.banking.paymentMethod} · {profile.banking.bankName}
                </div>
              </div>
              <span className="text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-300">
                {formatCurrency(activeSlip.netPay)}
              </span>
            </div>

            <div className="no-print flex justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              >
                <Printer className="h-4 w-4" strokeWidth={2} />
                Print or save PDF
              </button>
              <button
                onClick={() => setActiveSlip(null)}
                className="h-9 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

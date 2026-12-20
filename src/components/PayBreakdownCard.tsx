import React, { useState } from 'react';
import { PieChart } from 'lucide-react';
import { Payslip } from '../types';
import { formatCurrency } from '../utils/dates';

interface PayBreakdownCardProps {
  payslips: Payslip[];
  payMasked: boolean;
}

export const PayBreakdownCard: React.FC<PayBreakdownCardProps> = ({ payslips, payMasked }) => {
  const [selectedId, setSelectedId] = useState(payslips[0]?.id ?? '');
  const slip = payslips.find((p) => p.id === selectedId) ?? payslips[0];
  if (!slip) return null;

  const taxes = slip.deductions
    .filter((d) => /tax|fica|medicare|social/i.test(d.label))
    .reduce((s, d) => s + d.amount, 0);
  const totalDed = slip.deductions.reduce((s, d) => s + d.amount, 0);
  const benefits = Math.max(0, totalDed - taxes);
  const gross = Math.max(1, slip.grossPay);

  const netPct = Math.round((slip.netPay / gross) * 100);
  const taxPct = Math.round((taxes / gross) * 100);
  const benPct = Math.max(0, 100 - netPct - taxPct);

  const size = 124;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const netLen = (netPct / 100) * circ;
  const taxLen = (taxPct / 100) * circ;
  const benLen = (benPct / 100) * circ;

  const money = (n: number) => (payMasked ? '$••••' : formatCurrency(n));
  const items = [
    { label: 'Net Take-Home', value: slip.netPay, pct: netPct, dot: 'bg-brand-600 dark:bg-brand-400' },
    { label: 'Taxes', value: taxes, pct: taxPct, dot: 'bg-rose-500' },
    { label: 'Benefits & 401(k)', value: benefits, pct: benPct, dot: 'bg-sky-500' },
  ];

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
            <PieChart className="h-4 w-4" strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Pay Breakdown</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              How your gross earnings split into take-home, taxes & benefits
            </p>
          </div>
        </div>
        <select
          value={slip.id}
          onChange={(e) => setSelectedId(e.target.value)}
          aria-label="Select pay period"
          className="h-9 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-slate-200"
        >
          {payslips.map((p) => (
            <option key={p.id} value={p.id}>{p.period}</option>
          ))}
        </select>
      </div>

      <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
        <div className="relative flex shrink-0 items-center justify-center">
          <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-slate-100 dark:text-navy-900" />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} strokeDasharray={`${netLen} ${circ}`} strokeDashoffset={0} className="text-brand-600 dark:text-brand-400" />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} strokeDasharray={`${taxLen} ${circ}`} strokeDashoffset={-netLen} className="text-rose-500" />
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} strokeDasharray={`${benLen} ${circ}`} strokeDashoffset={-(netLen + taxLen)} className="text-sky-500" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-lg font-bold tabular-nums text-slate-900 dark:text-white">{netPct}%</span>
            <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">Take-home</span>
          </div>
        </div>

        <div className="w-full flex-1 space-y-3.5">
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-navy-900">
            <div className="bg-brand-600 dark:bg-brand-400" style={{ width: `${netPct}%` }} />
            <div className="bg-rose-500" style={{ width: `${taxPct}%` }} />
            <div className="bg-sky-500" style={{ width: `${benPct}%` }} />
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {items.map((item) => (
              <div key={item.label} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-white/[0.06] dark:bg-navy-900/50">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                  {item.label}
                </div>
                <div className="mt-1 text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                  {money(item.value)}
                </div>
                <div className="text-[11px] tabular-nums text-slate-500">{item.pct}% of gross</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

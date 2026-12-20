import React, { useEffect, useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { LeaveType, StatusTone } from '../types';
import { countBusinessDays, formatShortDate } from '../utils/dates';
import { StatusBadge } from '../components/StatusBadge';
import { ProgressRing } from '../components/ProgressRing';
import { LeaveCalendarCard } from '../components/LeaveCalendarCard';

const LEAVE_TYPES: LeaveType[] = [
  'Annual Leave',
  'Sick Leave',
  'Personal Day',
  'Work From Abroad',
];

const LEAVE_RING_COLOR: Record<LeaveType, string> = {
  'Annual Leave': 'text-brand-600 dark:text-brand-400',
  'Sick Leave': 'text-sky-600 dark:text-sky-400',
  'Personal Day': 'text-amber-500 dark:text-amber-400',
  'Work From Abroad': 'text-emerald-600 dark:text-emerald-400',
};

function getLeaveTone(status: string): StatusTone {
  if (status === 'Approved') return 'positive';
  if (status === 'Pending') return 'warning';
  if (status === 'Rejected') return 'danger';
  return 'neutral';
}

export const LeavePage: React.FC = () => {
  const { leaveBalances, leaveRequests, submitLeaveRequest, updateLeaveStatus, pushToast } =
    usePortal();

  const [modalOpen, setModalOpen] = useState(false);
  const [type, setType] = useState<LeaveType>('Annual Leave');
  const [startDate, setStartDate] = useState('2027-01-22');
  const [endDate, setEndDate] = useState('2027-01-25');
  const [reason, setReason] = useState('');

  const businessDays = countBusinessDays(startDate, endDate);
  const remaining = leaveBalances[type].total - leaveBalances[type].used;

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setModalOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const handleCalendarPick = (iso: string) => {
    setStartDate(iso);
    setEndDate(iso);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (businessDays <= 0) {
      pushToast('End date must be on or after start date (at least 1 weekday).', 'error');
      return;
    }
    if (businessDays > remaining) {
      pushToast(`Insufficient ${type} balance (${remaining}d remaining).`, 'warning');
      return;
    }
    submitLeaveRequest({
      type,
      startDate,
      endDate,
      days: businessDays,
      reason: reason.trim() || 'Time off request',
    });
    setReason('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Leave & PTO
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Track remaining time-off balances and manage leave or work-from-abroad requests
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center gap-1.5 self-start rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          Request time off
        </button>
      </header>

      {/* SVG Donut Balance Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LEAVE_TYPES.map((lt) => {
          const bal = leaveBalances[lt];
          const avail = Math.max(0, bal.total - bal.used);
          return (
            <div
              key={lt}
              className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850"
            >
              <ProgressRing
                value={avail}
                max={bal.total}
                size={68}
                strokeWidth={6}
                indicatorClass={LEAVE_RING_COLOR[lt]}
                centerLabel={`${avail}d`}
                centerSublabel="left"
              />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {lt}
                </div>
                <div className="mt-1 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {bal.total} days annual quota
                </div>
                <div className="mt-0.5 text-xs font-medium tabular-nums text-slate-600 dark:text-slate-300">
                  {bal.used}d used or pending
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Calendar Planner + Request History Split */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-4">
          <LeaveCalendarCard onSelectOpenDate={handleCalendarPick} />
        </div>
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-bento dark:border-white/[0.08] dark:bg-navy-850 xl:col-span-8">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/[0.08]">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Request history</h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {leaveRequests.length} total
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-white/[0.08] dark:bg-navy-900/50 dark:text-slate-400">
                <th className="px-5 py-3">Type</th>
                <th className="px-4 py-3">Dates</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {leaveRequests.map((req) => (
                <tr
                  key={req.id}
                  className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                >
                  <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                    {req.type}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs tabular-nums text-slate-600 dark:text-slate-300">
                    {formatShortDate(req.startDate)}
                    {req.endDate !== req.startDate ? ` – ${formatShortDate(req.endDate)}` : ''}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                    {req.days}d
                  </td>
                  <td className="max-w-xs truncate px-4 py-3.5 text-slate-600 dark:text-slate-300">
                    {req.reason}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <StatusBadge label={req.status} tone={getLeaveTone(req.status)} />
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right">
                    {req.status === 'Pending' ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => updateLeaveStatus(req.id, 'Approved')}
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                          title="Simulate manager approval"
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={2} />
                          Approve
                        </button>
                        <button
                          onClick={() => updateLeaveStatus(req.id, 'Cancelled')}
                          className="inline-flex h-7 items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {req.approverName}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      </div>

      {/* Request Leave Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-float dark:border-white/10 dark:bg-navy-850"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Request time off
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Leave type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as LeaveType)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              >
                {LEAVE_TYPES.map((lt) => (
                  <option key={lt} value={lt}>
                    {lt} ({leaveBalances[lt].total - leaveBalances[lt].used}d available)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Start date
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm tabular-nums text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  End date
                </label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm tabular-nums text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
                />
              </div>
            </div>

            <div className="rounded-xl border border-brand-200/70 bg-brand-50/50 px-3.5 py-2.5 text-xs text-slate-600 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-slate-300">
              Business days:{' '}
              <span className="font-bold tabular-nums text-slate-900 dark:text-white">
                {businessDays}d
              </span>{' '}
              · Remaining balance:{' '}
              <span className="font-bold tabular-nums text-brand-700 dark:text-brand-300">
                {remaining}d
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Notes or handover plan
              </label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional note for your manager..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-9 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              >
                Submit request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

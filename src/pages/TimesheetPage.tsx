import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { PROJECT_OPTIONS } from '../data/seedData';
import { StatusTone, TimesheetEntry } from '../types';
import {
  addDays,
  formatDayLabel,
  formatHours,
  formatShortDate,
  formatWeekRange,
  getMondayOfWeek,
  getWeekDates,
  isTodayISO,
} from '../utils/dates';
import { StatusBadge } from '../components/StatusBadge';

function getTimesheetTone(status: string): StatusTone {
  if (status === 'Approved') return 'positive';
  if (status === 'Submitted') return 'info';
  if (status === 'Rejected') return 'danger';
  return 'warning';
}

export const TimesheetPage: React.FC = () => {
  const {
    timesheetEntries,
    weekMeta,
    addTimesheetEntry,
    updateTimesheetEntry,
    deleteTimesheetEntry,
    setWeekStatus,
    copyPreviousWeek,
    fillStandardWeek,
    pushToast,
  } = usePortal();

  const todayWeek = getMondayOfWeek(new Date());
  const [selectedWeek, setSelectedWeek] = useState<string>(todayWeek);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimesheetEntry | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setModalOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  // Form state
  const [formDate, setFormDate] = useState<string>(todayWeek);
  const [formProject, setFormProject] = useState<string>(PROJECT_OPTIONS[0].code);
  const [formTask, setFormTask] = useState<string>('');
  const [formHours, setFormHours] = useState<string>('4');
  const [formBillable, setFormBillable] = useState<boolean>(true);
  const [formNotes, setFormNotes] = useState<string>('');

  const weekDates = useMemo(() => getWeekDates(selectedWeek), [selectedWeek]);
  const entries = useMemo(
    () =>
      timesheetEntries
        .filter((e) => e.weekStart === selectedWeek)
        .sort((a, b) => a.date.localeCompare(b.date)),
    [timesheetEntries, selectedWeek]
  );

  const meta = weekMeta[selectedWeek] ?? { weekStart: selectedWeek, status: 'Draft' as const };
  const isLocked = meta.status === 'Submitted' || meta.status === 'Approved';

  const totalHours = entries.reduce((sum, e) => sum + e.hours, 0);
  const billableHours = entries.filter((e) => e.billable).reduce((sum, e) => sum + e.hours, 0);
  const overtimeHours = Math.max(0, totalHours - 40);

  const dailyTotals = useMemo(() => {
    const map: Record<string, number> = {};
    weekDates.forEach((d) => (map[d] = 0));
    entries.forEach((e) => {
      map[e.date] = (map[e.date] ?? 0) + e.hours;
    });
    return map;
  }, [entries, weekDates]);

  // Matrix rows grouped by Project Code
  const projectMatrix = useMemo(() => {
    const map = new Map<
      string,
      { projectCode: string; projectName: string; byDate: Record<string, number>; total: number }
    >();
    entries.forEach((e) => {
      const existing = map.get(e.projectCode) ?? {
        projectCode: e.projectCode,
        projectName: e.projectName,
        byDate: {},
        total: 0,
      };
      existing.byDate[e.date] = (existing.byDate[e.date] ?? 0) + e.hours;
      existing.total += e.hours;
      map.set(e.projectCode, existing);
    });
    return Array.from(map.values());
  }, [entries]);

  const openAddModal = (prefillDate?: string, prefillProject?: string) => {
    if (isLocked) {
      pushToast('Recall this timesheet to Draft before making edits.', 'warning');
      return;
    }
    const chosenProj =
      PROJECT_OPTIONS.find((p) => p.code === prefillProject) ?? PROJECT_OPTIONS[0];
    setEditingEntry(null);
    setFormDate(prefillDate ?? weekDates[0]);
    setFormProject(chosenProj.code);
    setFormTask('');
    setFormHours('4');
    setFormBillable(chosenProj.defaultBillable);
    setFormNotes('');
    setModalOpen(true);
  };

  const openEditModal = (entry: TimesheetEntry) => {
    if (isLocked) {
      pushToast('Recall this timesheet to Draft before editing entries.', 'warning');
      return;
    }
    setEditingEntry(entry);
    setFormDate(entry.date);
    setFormProject(entry.projectCode);
    setFormTask(entry.task);
    setFormHours(String(entry.hours));
    setFormBillable(entry.billable);
    setFormNotes(entry.notes);
    setModalOpen(true);
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const hoursNum = parseFloat(formHours);
    if (isNaN(hoursNum) || hoursNum <= 0 || hoursNum > 24) {
      pushToast('Hours must be between 0.25 and 24.', 'error');
      return;
    }
    const proj = PROJECT_OPTIONS.find((p) => p.code === formProject) ?? PROJECT_OPTIONS[0];
    if (editingEntry) {
      updateTimesheetEntry(editingEntry.id, {
        date: formDate,
        projectCode: proj.code,
        projectName: proj.name,
        task: formTask.trim() || 'General project work',
        hours: hoursNum,
        billable: formBillable,
        notes: formNotes.trim(),
      });
    } else {
      addTimesheetEntry({
        weekStart: selectedWeek,
        date: formDate,
        projectCode: proj.code,
        projectName: proj.name,
        task: formTask.trim() || 'General project work',
        hours: hoursNum,
        billable: formBillable,
        notes: formNotes.trim(),
      });
    }
    setModalOpen(false);
  };

  const handleExportCSV = () => {
    const header = ['Date', 'Project Code', 'Project Name', 'Task', 'Hours', 'Billable', 'Notes'];
    const rows = entries.map((e) => [
      e.date,
      e.projectCode,
      `"${e.projectName.replace(/"/g, '""')}"`,
      `"${e.task.replace(/"/g, '""')}"`,
      e.hours.toFixed(2),
      e.billable ? 'Yes' : 'No',
      `"${e.notes.replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timesheet-${selectedWeek}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast(`Exported timesheet-${selectedWeek}.csv`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header & Week Switcher */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Timesheet
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Log daily project hours and submit weekly totals for manager approval
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-1 shadow-sm dark:border-white/10 dark:bg-navy-850">
            <button
              onClick={() => setSelectedWeek(addDays(selectedWeek, -7))}
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Previous week"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <span className="px-3 text-xs font-semibold tabular-nums text-slate-800 dark:text-slate-100">
              {formatWeekRange(selectedWeek)}
            </span>
            <button
              onClick={() => setSelectedWeek(addDays(selectedWeek, 7))}
              className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              aria-label="Next week"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
          {selectedWeek !== todayWeek && (
            <button
              onClick={() => setSelectedWeek(todayWeek)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-navy-850 dark:text-slate-200 dark:hover:bg-navy-800"
            >
              Current week
            </button>
          )}
        </div>
      </header>

      {/* Status & Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Total logged
          </span>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold leading-none tabular-nums text-slate-900 dark:text-white">
              {formatHours(totalHours)}
            </span>
            <span className="text-xs tabular-nums text-slate-400">/ 40.0h standard</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-navy-900">
            <div
              className="h-full rounded-full bg-brand-600 dark:bg-brand-400"
              style={{ width: `${Math.min(100, (totalHours / 40) * 100)}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Billable hours
          </span>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold leading-none tabular-nums text-slate-900 dark:text-white">
              {formatHours(billableHours)}
            </span>
            <span className="text-xs font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
              {totalHours > 0 ? Math.round((billableHours / totalHours) * 100) : 0}% billable
            </span>
          </div>
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Internal:{' '}
            <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">
              {formatHours(Math.max(0, totalHours - billableHours))}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Overtime</span>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span
              className={`text-2xl font-bold leading-none tabular-nums ${
                overtimeHours > 0
                  ? 'text-amber-600 dark:text-amber-400'
                  : 'text-slate-900 dark:text-white'
              }`}
            >
              {formatHours(overtimeHours)}
            </span>
            <span className="text-xs text-slate-400">above 40h</span>
          </div>
          <div className="mt-3 text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'} this week
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Approval status
            </span>
            <StatusBadge label={meta.status} tone={getTimesheetTone(meta.status)} />
          </div>
          <div className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            {meta.status === 'Approved' && meta.approvedAt
              ? `Approved by ${meta.approverName} on ${meta.approvedAt}`
              : meta.status === 'Submitted' && meta.submittedAt
                ? `Submitted ${meta.submittedAt} · Pending ${meta.approverName}`
                : 'Editable draft · Submit by Friday 5:00 PM'}
          </div>
          {meta.reviewerNote && (
            <div className="mt-2 truncate text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Note: {meta.reviewerNote}
            </div>
          )}
        </div>
      </div>

      {/* Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => openAddModal()}
            disabled={isLocked}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm dark:border-white/10 dark:bg-navy-800 dark:text-slate-100 dark:hover:bg-white/10"
          >
            <Plus className="h-4 w-4 text-brand-600 dark:text-brand-400" strokeWidth={2} />
            Add entry
          </button>
          <button
            onClick={() => fillStandardWeek(selectedWeek)}
            disabled={isLocked}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-transparent px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
          >
            <CalendarPlus className="h-4 w-4" strokeWidth={1.75} />
            Fill missing weekdays (8h)
          </button>
          <button
            onClick={() => copyPreviousWeek(selectedWeek)}
            disabled={isLocked}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-transparent px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
          >
            <Copy className="h-4 w-4" strokeWidth={1.75} />
            Copy last week
          </button>
          <button
            onClick={handleExportCSV}
            disabled={entries.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-transparent px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} />
            Export CSV
          </button>
        </div>

        <div className="flex items-center gap-2">
          {meta.status === 'Draft' && (
            <button
              onClick={() => {
                if (totalHours === 0) {
                  pushToast('Add at least one time entry before submitting.', 'warning');
                  return;
                }
                setWeekStatus(selectedWeek, 'Submitted');
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-700 sm:text-sm"
            >
              <Send className="h-4 w-4" strokeWidth={2} />
              Submit timesheet
            </button>
          )}
          {meta.status === 'Submitted' && (
            <>
              <button
                onClick={() => setWeekStatus(selectedWeek, 'Draft')}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
                Recall to draft
              </button>
              <button
                onClick={() =>
                  setWeekStatus(selectedWeek, 'Approved', 'Approved by Elena Rostova.')
                }
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-xs font-semibold text-white transition-colors hover:bg-brand-700"
              >
                <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                Simulate manager approval
              </button>
            </>
          )}
        </div>
      </div>

      {/* Weekly Project × Day Grid */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4 dark:border-white/[0.08]">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Weekly hours matrix
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Click a day header or cell to add time
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-white/[0.08] dark:bg-navy-900/50 dark:text-slate-400">
                <th className="px-5 py-3">Project</th>
                {weekDates.map((d) => {
                  const lbl = formatDayLabel(d);
                  const today = isTodayISO(d);
                  return (
                    <th
                      key={d}
                      className={`px-3 py-2.5 text-center font-semibold ${
                        lbl.isWeekend ? 'bg-slate-100/60 dark:bg-white/[0.02]' : ''
                      }`}
                    >
                      <button
                        onClick={() => openAddModal(d)}
                        disabled={isLocked}
                        className={`inline-flex flex-col items-center rounded-xl px-2.5 py-1 transition-colors hover:bg-slate-100 disabled:hover:bg-transparent dark:hover:bg-white/10 ${
                          today
                            ? 'bg-brand-50 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300'
                            : lbl.isWeekend
                              ? 'text-slate-400'
                              : ''
                        }`}
                        title={isLocked ? 'Locked' : `Add entry for ${d}`}
                      >
                        <span className="text-[11px]">{lbl.dayName}</span>
                        <span className="text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                          {lbl.dayNum}
                        </span>
                      </button>
                    </th>
                  );
                })}
                <th className="px-5 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {projectMatrix.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
                    No hours logged for this week.{' '}
                    <button
                      onClick={() => openAddModal()}
                      className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
                    >
                      Add entry
                    </button>{' '}
                    or use Fill missing weekdays.
                  </td>
                </tr>
              ) : (
                projectMatrix.map((row) => (
                  <tr
                    key={row.projectCode}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-3.5">
                      <div className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
                        {row.projectCode}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {row.projectName}
                      </div>
                    </td>
                    {weekDates.map((d) => {
                      const val = row.byDate[d] ?? 0;
                      const lbl = formatDayLabel(d);
                      return (
                        <td
                          key={d}
                          className={`px-3 py-3.5 text-center ${
                            lbl.isWeekend ? 'bg-slate-50/70 dark:bg-white/[0.015]' : ''
                          }`}
                        >
                          <button
                            onClick={() => openAddModal(d, row.projectCode)}
                            disabled={isLocked}
                            className="inline-flex min-w-[44px] justify-center rounded-lg px-2 py-1 text-xs tabular-nums transition-colors hover:bg-brand-50 disabled:hover:bg-transparent dark:hover:bg-white/10"
                            title={
                              isLocked
                                ? undefined
                                : `Add ${row.projectCode} hours for ${d}`
                            }
                          >
                            {val > 0 ? (
                              <span className="font-bold text-slate-900 dark:text-white">
                                {val.toFixed(1)}
                              </span>
                            ) : (
                              <span className="text-slate-300 dark:text-slate-700">—</span>
                            )}
                          </button>
                        </td>
                      );
                    })}
                    <td className="px-5 py-3.5 text-right text-xs font-bold tabular-nums text-slate-900 dark:text-white">
                      {formatHours(row.total)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot>
              <tr className="border-t border-slate-100 bg-slate-50/80 dark:border-white/[0.08] dark:bg-navy-900/50">
                <td className="px-5 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Daily totals
                </td>
                {weekDates.map((d) => {
                  const h = dailyTotals[d] ?? 0;
                  const lbl = formatDayLabel(d);
                  return (
                    <td
                      key={d}
                      className={`px-3 py-3 text-center ${
                        lbl.isWeekend ? 'bg-slate-100/60 dark:bg-white/[0.02]' : ''
                      }`}
                    >
                      <div
                        className={`text-xs font-bold tabular-nums ${
                          h >= 8
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : h > 0
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-400'
                        }`}
                      >
                        {formatHours(h)}
                      </div>
                      <div className="mx-auto mt-1.5 h-1.5 w-10 overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
                        <div
                          className={`h-full rounded-full ${
                            h > 9 ? 'bg-amber-500' : 'bg-brand-600 dark:bg-brand-400'
                          }`}
                          style={{ width: `${Math.min(100, (h / 8) * 100)}%` }}
                        />
                      </div>
                    </td>
                  );
                })}
                <td className="px-5 py-3 text-right text-sm font-bold tabular-nums text-brand-600 dark:text-brand-400">
                  {formatHours(totalHours)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      {/* Detailed Entries List */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/[0.08]">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Time entries</h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-600 dark:bg-white/10 dark:text-slate-300">
            {entries.length} logged
          </span>
        </div>
        {entries.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No detailed time logs for this week
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold text-slate-500 dark:border-white/[0.08] dark:bg-navy-900/50 dark:text-slate-400">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Task & notes</th>
                  <th className="px-4 py-3">Billing</th>
                  <th className="px-4 py-3 text-right">Hours</th>
                  {!isLocked && <th className="px-5 py-3 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {entries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5 text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {formatShortDate(entry.date)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                        {entry.projectCode}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900 dark:text-white">{entry.task}</div>
                      {entry.notes && (
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{entry.notes}</div>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5">
                      <StatusBadge
                        label={entry.billable ? 'Billable' : 'Internal'}
                        tone={entry.billable ? 'positive' : 'neutral'}
                      />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-right text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                      {formatHours(entry.hours)}
                    </td>
                    {!isLocked && (
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => openEditModal(entry)}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-white/10 dark:hover:text-white"
                            title="Edit entry"
                            aria-label="Edit entry"
                          >
                            <Edit3 className="h-4 w-4" strokeWidth={1.75} />
                          </button>
                          <button
                            onClick={() => deleteTimesheetEntry(entry.id)}
                            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                            title="Delete entry"
                            aria-label="Delete entry"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add / Edit Entry Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSaveEntry}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-float dark:border-white/10 dark:bg-navy-850"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingEntry ? 'Edit time entry' : 'Log time entry'}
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Date</label>
                <select
                  value={formDate}
                  onChange={(e) => setFormDate(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
                >
                  {weekDates.map((d) => {
                    const lbl = formatDayLabel(d);
                    return (
                      <option key={d} value={d}>
                        {lbl.dayName}, {formatShortDate(d)}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Hours</label>
                <input
                  type="number"
                  step="0.25"
                  min="0.25"
                  max="24"
                  required
                  value={formHours}
                  onChange={(e) => setFormHours(e.target.value)}
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm tabular-nums text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Project</label>
              <select
                value={formProject}
                onChange={(e) => {
                  const code = e.target.value;
                  setFormProject(code);
                  const found = PROJECT_OPTIONS.find((p) => p.code === code);
                  if (found) setFormBillable(found.defaultBillable);
                }}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              >
                {PROJECT_OPTIONS.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.code} — {p.name} ({p.client})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Task or deliverable
              </label>
              <input
                required
                value={formTask}
                onChange={(e) => setFormTask(e.target.value)}
                placeholder="Implement OAuth token refresh endpoint"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Notes (optional)
              </label>
              <textarea
                rows={2}
                value={formNotes}
                onChange={(e) => setFormNotes(e.target.value)}
                placeholder="PR links, ticket IDs, or brief context"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={formBillable}
                onChange={(e) => setFormBillable(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-brand-600"
              />
              Billable project hours
            </label>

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
                {editingEntry ? 'Update entry' : 'Save entry'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

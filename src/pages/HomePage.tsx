import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarPlus,
  Check,
  Clock,
  LifeBuoy,
  Pin,
  Plus,
  Receipt,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { Announcement, StatusTone } from '../types';
import {
  formatDayLabel,
  formatHours,
  formatWeekRange,
  getMondayOfWeek,
  getWeekDates,
  isTodayISO,
} from '../utils/dates';
import { StatusBadge } from '../components/StatusBadge';
import { AttendanceClockCard } from '../components/AttendanceClockCard';
import { PtoRingsCard } from '../components/PtoRingsCard';
import { InboxPayCard } from '../components/InboxPayCard';
import { TeamPulseCard } from '../components/TeamPulseCard';
import { CelebrationsHolidaysCard } from '../components/CelebrationsHolidaysCard';
import { PeerKudosCard } from '../components/PeerKudosCard';

function getWeekTone(status: string): StatusTone {
  if (status === 'Approved') return 'positive';
  if (status === 'Submitted') return 'info';
  if (status === 'Rejected') return 'danger';
  return 'warning';
}

function getGreeting(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

const CATEGORY_BADGE: Record<Announcement['category'], string> = {
  Company: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
  HR: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  Engineering: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  'IT & Security': 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  Culture: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
};

export const HomePage: React.FC = () => {
  const {
    profile,
    timesheetEntries,
    weekMeta,
    announcements,
    focusedEntityId,
    clearFocusedEntity,
    acknowledgeAnnouncement,
    createAnnouncement,
    setActivePage,
  } = usePortal();

  const [now, setNow] = useState(new Date());
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [expandedAnn, setExpandedAnn] = useState<Announcement | null>(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<Announcement['category']>('Company');
  const [newSummary, setNewSummary] = useState('');
  const [newBody, setNewBody] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!expandedAnn && !showPostModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpandedAnn(null);
        setShowPostModal(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expandedAnn, showPostModal]);

  useEffect(() => {
    if (!focusedEntityId) return;
    const match = announcements.find((a) => a.id === focusedEntityId);
    if (match) {
      setExpandedAnn(match);
      clearFocusedEntity();
    }
  }, [focusedEntityId, announcements, clearFocusedEntity]);

  const currentWeek = getMondayOfWeek(new Date());
  const weekDates = useMemo(() => getWeekDates(currentWeek), [currentWeek]);
  const workWeekDates = weekDates.slice(0, 5);
  const weekEntries = useMemo(
    () => timesheetEntries.filter((e) => e.weekStart === currentWeek),
    [timesheetEntries, currentWeek]
  );
  const weekHours = weekEntries.reduce((sum, e) => sum + e.hours, 0);
  const billableHours = weekEntries.filter((e) => e.billable).reduce((sum, e) => sum + e.hours, 0);
  const nonBillableHours = Math.max(0, weekHours - billableHours);
  const remainingTarget = Math.max(0, 40 - weekHours);
  const weekStatus = weekMeta[currentWeek]?.status ?? 'Draft';

  const dailyBreakdown = useMemo(
    () =>
      workWeekDates.map((iso) => {
        const dayEntries = weekEntries.filter((e) => e.date === iso);
        const billable = dayEntries.filter((e) => e.billable).reduce((s, e) => s + e.hours, 0);
        const nonBillable = dayEntries.filter((e) => !e.billable).reduce((s, e) => s + e.hours, 0);
        return {
          iso,
          ...formatDayLabel(iso),
          isToday: isTodayISO(iso),
          billable,
          nonBillable,
          total: billable + nonBillable,
        };
      }),
    [workWeekDates, weekEntries]
  );

  const categories = ['All', 'Company', 'HR', 'Engineering', 'IT & Security', 'Culture'];
  const filteredAnnouncements = announcements.filter(
    (a) => selectedCategory === 'All' || a.category === selectedCategory
  );

  const handlePublishAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;
    createAnnouncement({
      title: newTitle.trim(),
      summary: newSummary.trim(),
      body: newBody.trim() || newSummary.trim(),
      category: newCategory,
      author: `${profile.firstName} ${profile.lastName}`,
      authorRole: profile.jobTitle,
      pinned: false,
    });
    setNewTitle('');
    setNewSummary('');
    setNewBody('');
    setShowPostModal(false);
  };

  const greeting = getGreeting(now.getHours());
  const firstName = profile.preferredName || profile.firstName;
  const fullDateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions Bar */}
      <header className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px] dark:text-white">
            {greeting}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {profile.jobTitle} · {profile.team} · {fullDateLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActivePage('timesheet')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
          >
            <Clock className="h-3.5 w-3.5" strokeWidth={2} />
            Log Time
          </button>
          <button
            onClick={() => setActivePage('leave')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-navy-850 dark:text-slate-200 dark:hover:bg-navy-800"
          >
            <CalendarPlus className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" strokeWidth={2} />
            Request Leave
          </button>
          <button
            onClick={() => setActivePage('payroll')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-navy-850 dark:text-slate-200 dark:hover:bg-navy-800"
          >
            <Receipt className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={2} />
            View Payslip
          </button>
          <button
            onClick={() => setActivePage('helpdesk')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-white/10 dark:bg-navy-850 dark:text-slate-200 dark:hover:bg-navy-800"
          >
            <LifeBuoy className="h-3.5 w-3.5 text-amber-500" strokeWidth={2} />
            Raise Ticket
          </button>
        </div>
      </header>

      {/* Top Hero Bento Row: Live Attendance Clock | SVG PTO Rings | Needs Attention + Masked Pay */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <AttendanceClockCard />
        <PtoRingsCard />
        <InboxPayCard remainingTarget={remainingTarget} weekStatus={weekStatus} />
      </section>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left 8 Columns: Weekly Hours Bento + Company Wall */}
        <div className="space-y-5 lg:col-span-8">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento sm:p-6 dark:border-white/[0.08] dark:bg-navy-850">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Weekly Timesheet
                  </h2>
                  <StatusBadge label={weekStatus} tone={getWeekTone(weekStatus)} />
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {formatWeekRange(currentWeek)} ·{' '}
                  <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                    {formatHours(weekHours)}
                  </span>{' '}
                  / 40.0h logged
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-brand-600 dark:bg-brand-400" />
                  Billable{' '}
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatHours(billableHours)}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
                  Internal{' '}
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                    {formatHours(nonBillableHours)}
                  </span>
                </span>
                <button
                  onClick={() => setActivePage('timesheet')}
                  className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                >
                  Open timesheet →
                </button>
              </div>
            </div>

            <div className="mt-6 pr-10">
              <div className="mb-2 grid grid-cols-5 gap-3">
                {dailyBreakdown.map((day) => (
                  <div
                    key={`${day.iso}-val`}
                    className="text-center text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300"
                  >
                    {day.total > 0 ? formatHours(day.total) : '—'}
                  </div>
                ))}
              </div>

              <div className="relative h-28">
                <div className="pointer-events-none absolute inset-x-0 top-[20%] z-10 flex items-center">
                  <div className="w-full border-t border-dashed border-slate-300 dark:border-white/15" />
                  <span className="absolute -right-10 -translate-y-1/2 text-[11px] font-semibold tabular-nums text-slate-400">
                    8.0h
                  </span>
                </div>

                <div className="grid h-full grid-cols-5 gap-3">
                  {dailyBreakdown.map((day) => {
                    const maxScale = 10;
                    const billablePct = Math.min(100, (day.billable / maxScale) * 100);
                    const nonBillablePct = Math.min(
                      100 - billablePct,
                      (day.nonBillable / maxScale) * 100
                    );
                    return (
                      <div key={day.iso} className="flex h-full justify-center">
                        <div className="flex h-full w-full max-w-[54px] flex-col justify-end overflow-hidden rounded-xl bg-slate-100 dark:bg-navy-900">
                          {day.nonBillable > 0 && (
                            <div
                              className="w-full bg-slate-300 dark:bg-slate-600"
                              style={{ height: `${nonBillablePct}%` }}
                            />
                          )}
                          {day.billable > 0 && (
                            <div
                              className="w-full bg-brand-600 dark:bg-brand-400"
                              style={{ height: `${billablePct}%` }}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-2.5 grid grid-cols-5 gap-3">
                {dailyBreakdown.map((day) => (
                  <div key={`${day.iso}-day`} className="flex items-center justify-center text-xs">
                    <span
                      className={
                        day.isToday
                          ? 'rounded-md bg-brand-50 px-2 py-0.5 font-bold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300'
                          : 'font-medium text-slate-600 dark:text-slate-400'
                      }
                    >
                      {day.dayName} {day.dayNum}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </section>
          {/* Company Wall / Announcements */}
          <section className="rounded-2xl border border-slate-200/80 bg-white shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/[0.08]">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Company Wall
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Announcements, policy updates & team news
                </p>
              </div>
              <button
                onClick={() => setShowPostModal(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:bg-navy-800 dark:text-slate-200 dark:hover:bg-white/10"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                Post update
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-slate-100 px-5 py-3 dark:border-white/[0.06]">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    selectedCategory === cat
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:bg-navy-900 dark:text-slate-300 dark:hover:bg-white/10'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
              {filteredAnnouncements.map((ann) => (
                <article
                  key={ann.id}
                  className="px-5 py-4 transition-colors hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      {ann.pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                          <Pin className="h-3 w-3" strokeWidth={2} />
                          Pinned
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_BADGE[ann.category]}`}
                      >
                        {ann.category}
                      </span>
                      <span className="tabular-nums">{ann.date}</span>
                    </div>
                    {ann.acknowledged ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <Check className="h-3.5 w-3.5" strokeWidth={2} />
                        Read
                      </span>
                    ) : (
                      <button
                        onClick={() => acknowledgeAnnouncement(ann.id)}
                        className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                      >
                        Mark read
                      </button>
                    )}
                  </div>

                  <h3 className="mt-2 text-[15px] font-bold text-slate-900 dark:text-white">
                    {ann.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {ann.summary}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">
                      {ann.author} · {ann.authorRole}
                    </span>
                    <button
                      onClick={() => setExpandedAnn(ann)}
                      className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
                    >
                      Read more →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Right 4 Columns: Team Pulse + Celebrations/Holidays + Peer Kudos */}
        <div className="space-y-5 lg:col-span-4">
          <TeamPulseCard />
          <CelebrationsHolidaysCard />
          <PeerKudosCard />
        </div>
      </div>

      {/* Expanded Announcement Modal */}
      {expandedAnn && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setExpandedAnn(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-float dark:border-white/10 dark:bg-navy-850"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_BADGE[expandedAnn.category]}`}
                  >
                    {expandedAnn.category}
                  </span>
                  <span className="tabular-nums">{expandedAnn.date}</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {expandedAnn.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {expandedAnn.author} ({expandedAnn.authorRole})
                </p>
              </div>
              <button
                onClick={() => setExpandedAnn(null)}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close notice"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {expandedAnn.body}
            </p>
            <div className="mt-6 flex justify-end gap-2">
              {!expandedAnn.acknowledged && (
                <button
                  onClick={() => {
                    acknowledgeAnnouncement(expandedAnn.id);
                    setExpandedAnn({ ...expandedAnn, acknowledged: true });
                  }}
                  className="h-9 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                >
                  Mark as read
                </button>
              )}
              <button
                onClick={() => setExpandedAnn(null)}
                className="h-9 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Post Announcement Modal */}
      {showPostModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setShowPostModal(false)}
        >
          <form
            onSubmit={handlePublishAnnouncement}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-float dark:border-white/10 dark:bg-navy-850"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Post company update
              </h3>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Headline
              </label>
              <input
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Q1 Hackathon registration open"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as Announcement['category'])}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              >
                <option value="Company">Company</option>
                <option value="HR">HR</option>
                <option value="Engineering">Engineering</option>
                <option value="IT & Security">IT & Security</option>
                <option value="Culture">Culture</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Summary
              </label>
              <input
                required
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="One-line overview shown in the Company Wall"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Details
              </label>
              <textarea
                rows={3}
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                placeholder="Additional details, links, or dates"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                className="h-9 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
              >
                Publish
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

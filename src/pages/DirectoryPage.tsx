import React, { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Clock,
  Copy,
  LayoutGrid,
  Mail,
  MapPin,
  Network,
  Phone,
  Search,
  X,
} from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { Colleague, StatusTone } from '../types';
import { Avatar } from '../components/Avatar';
import { StatusBadge } from '../components/StatusBadge';
import { OrgChartView } from '../components/OrgChartView';
import { formatShortDate } from '../utils/dates';

function getColleagueTone(status: string): StatusTone {
  if (status === 'Active') return 'positive';
  if (status === 'Out of Office') return 'danger';
  return 'warning';
}

export const DirectoryPage: React.FC = () => {
  const { colleagues, profile, focusedEntityId, clearFocusedEntity, pushToast } = usePortal();
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('All');
  const [viewMode, setViewMode] = useState<'grid' | 'org'>('grid');
  const [selected, setSelected] = useState<Colleague | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const handleCopyEmail = (email: string) => {
    navigator.clipboard?.writeText(email).catch(() => {});
    pushToast(`Copied ${email}`, 'info');
  };

  useEffect(() => {
    if (!focusedEntityId) return;
    const match = colleagues.find((c) => c.id === focusedEntityId);
    if (match) {
      setSelected(match);
      clearFocusedEntity();
    }
  }, [focusedEntityId, colleagues, clearFocusedEntity]);

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(colleagues.map((c) => c.department)))],
    [colleagues]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return colleagues.filter((c) => {
      const matchesDept = department === 'All' || c.department === department;
      const matchesQ =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.team.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.skills.some((s) => s.toLowerCase().includes(q));
      return matchesDept && matchesQ;
    });
  }, [colleagues, query, department]);

  const isSelectedPhoneHidden =
    selected !== null &&
    selected.id === profile.id &&
    !profile.preferences.showPhoneInDirectory;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            People Directory
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">
              {colleagues.length}
            </span>{' '}
            team members across NexaCore hubs
          </p>
        </div>

        <div className="inline-flex self-start rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-white/10 dark:bg-navy-850">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'grid'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" strokeWidth={2} />
            Grid View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('org')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === 'org'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <Network className="h-3.5 w-3.5" strokeWidth={2} />
            Org Chart
          </button>
        </div>
      </header>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400"
            strokeWidth={1.75}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, role, location, or skill..."
            className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 shadow-sm outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-850 dark:text-white"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {departments.map((d) => (
            <button
              key={d}
              onClick={() => setDepartment(d)}
              className={`h-8 rounded-full px-3.5 text-xs font-semibold transition-colors ${
                department === d
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-white/10 dark:bg-navy-850 dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Grid or Org Chart */}
      {viewMode === 'org' ? (
        <OrgChartView colleagues={filtered} onSelect={setSelected} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((col) => (
          <button
            key={col.id}
            onClick={() => setSelected(col)}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 text-left shadow-bento transition-all hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-bento-hover dark:border-white/[0.08] dark:bg-navy-850 dark:hover:border-brand-500/40"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar name={col.name} gradient={col.avatarColor} status={col.status} size="md" />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-slate-900 dark:text-white">
                      {col.name}
                    </div>
                    <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {col.role}
                    </div>
                  </div>
                </div>
                <StatusBadge label={col.status} tone={getColleagueTone(col.status)} />
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.75} />
                  <span className="truncate">
                    {col.department} · {col.team}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" strokeWidth={1.75} />
                  <span className="truncate">
                    {col.location} · {col.workMode}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {col.skills.slice(0, 3).map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-slate-200/80 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300"
                >
                  {s}
                </span>
              ))}
            </div>
          </button>
        ))}
        </div>
      )}

      {/* Colleague Detail Slide-Over */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="h-full w-full max-w-md space-y-6 overflow-y-auto border-l border-slate-200 bg-white p-6 shadow-float dark:border-white/10 dark:bg-navy-850"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <Avatar
                  name={selected.name}
                  gradient={selected.avatarColor}
                  status={selected.status}
                  size="lg"
                />
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {selected.name}
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{selected.role}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                      {selected.employeeCode}
                    </span>
                    <StatusBadge label={selected.status} tone={getColleagueTone(selected.status)} />
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-white/10"
                aria-label="Close detail"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 text-sm dark:border-white/[0.06] dark:bg-navy-900/60">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-slate-400" strokeWidth={1.75} />
                  <a
                    href={`mailto:${selected.email}`}
                    className="truncate font-medium text-brand-600 hover:underline dark:text-brand-400"
                  >
                    {selected.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyEmail(selected.email)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-700 dark:border-white/10 dark:bg-navy-850 dark:text-slate-300"
                  title="Copy email address"
                >
                  <Copy className="h-3 w-3" strokeWidth={2} />
                  Copy
                </button>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
                <span className={isSelectedPhoneHidden ? 'text-slate-400' : 'text-xs font-medium tabular-nums text-slate-700 dark:text-slate-200'}>
                  {isSelectedPhoneHidden ? 'Hidden by privacy preference' : selected.phone}
                </span>
              </div>
              <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                <MapPin className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
                <span>{selected.location} · {selected.workMode}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
                <Clock className="h-4 w-4 text-slate-400" strokeWidth={1.75} />
                <span>{selected.timezone}</span>
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-sm dark:divide-white/[0.06]">
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500 dark:text-slate-400">Department</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selected.department}</span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500 dark:text-slate-400">Team</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selected.team}</span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500 dark:text-slate-400">Reports to</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selected.manager}</span>
              </div>
              <div className="flex justify-between py-2.5">
                <span className="text-slate-500 dark:text-slate-400">Joined</span>
                <span className="text-xs font-semibold tabular-nums text-slate-900 dark:text-white">
                  {formatShortDate(selected.startDate)}
                </span>
              </div>
            </div>

            <div>
              <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                Skills
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {selected.skills.map((s) => (
                  <span
                    key={s}
                    className="rounded-full border border-slate-200/80 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-navy-900 dark:text-slate-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

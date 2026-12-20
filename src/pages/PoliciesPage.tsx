import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, Search } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { StatusBadge } from '../components/StatusBadge';
import { ProgressRing } from '../components/ProgressRing';

export const PoliciesPage: React.FC = () => {
  const {
    policies,
    focusedEntityId,
    clearFocusedEntity,
    togglePolicyAcknowledge,
    togglePolicyBookmark,
  } = usePortal();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(policies[0]?.id ?? '');

  useEffect(() => {
    if (!focusedEntityId) return;
    if (policies.some((p) => p.id === focusedEntityId)) {
      setSelectedId(focusedEntityId);
      clearFocusedEntity();
    }
  }, [focusedEntityId, policies, clearFocusedEntity]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return policies.filter(
      (p) =>
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [policies, query]);

  const activePolicy =
    filtered.find((p) => p.id === selectedId) ?? filtered[0] ?? policies[0] ?? null;
  const ackCount = policies.filter((p) => p.acknowledged).length;
  const pendingCount = policies.length - ackCount;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Company Policies
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Review and acknowledge official workplace, security, and HR handbook documents
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
          <ProgressRing
            value={ackCount}
            max={policies.length}
            size={50}
            strokeWidth={5}
            indicatorClass={pendingCount === 0 ? 'text-emerald-600' : 'text-brand-600'}
            centerLabel={`${ackCount}/${policies.length}`}
          />
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              Policy Compliance
            </div>
            <StatusBadge
              label={pendingCount > 0 ? `${pendingCount} pending` : 'All acknowledged'}
              tone={pendingCount > 0 ? 'warning' : 'positive'}
              className="mt-1"
            />
          </div>
        </div>
      </header>

      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400"
          strokeWidth={1.75}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search policies..."
          className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 shadow-sm outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-850 dark:text-white"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="space-y-2.5 lg:col-span-4">
          {filtered.map((p) => {
            const active = activePolicy?.id === p.id;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedId(p.id)}
                className={`w-full rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? 'border-brand-500 bg-white shadow-bento ring-1 ring-brand-500/20 dark:border-brand-400 dark:bg-navy-850'
                    : 'border-slate-200/80 bg-white shadow-sm hover:border-slate-300 dark:border-white/[0.08] dark:bg-navy-850 dark:hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-500 dark:text-slate-400">
                    {p.category}{' '}
                    <span className="font-mono text-[11px]">{p.version}</span>
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      p.acknowledged ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    title={p.acknowledged ? 'Acknowledged' : 'Pending acknowledgment'}
                  />
                </div>
                <div className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                  {p.title}
                </div>
                <div className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {p.summary}
                </div>
              </button>
            );
          })}
        </section>

        {activePolicy && (
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5 dark:border-white/[0.08]">
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-brand-600 dark:text-brand-400">
                    {activePolicy.category}
                  </span>
                  <span>·</span>
                  <span className="font-mono">{activePolicy.version}</span>
                  <span>·</span>
                  <span>Updated {activePolicy.lastUpdated}</span>
                </div>
                <h2 className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white">
                  {activePolicy.title}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => togglePolicyBookmark(activePolicy.id)}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                    activePolicy.bookmarked
                      ? 'border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300'
                      : 'border-slate-200 text-slate-400 hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/10'
                  }`}
                  title="Bookmark policy"
                  aria-label="Bookmark policy"
                >
                  <Bookmark
                    className={`h-4 w-4 ${activePolicy.bookmarked ? 'fill-current' : ''}`}
                    strokeWidth={1.75}
                  />
                </button>
                <button
                  onClick={() => togglePolicyAcknowledge(activePolicy.id)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold transition-colors ${
                    activePolicy.acknowledged
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300'
                      : 'bg-brand-600 text-white hover:bg-brand-700'
                  }`}
                >
                  <Check className="h-4 w-4" strokeWidth={2} />
                  {activePolicy.acknowledged ? 'Acknowledged' : 'Acknowledge policy'}
                </button>
              </div>
            </div>

            <p className="mt-5 max-w-prose text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {activePolicy.summary}
            </p>

            <div className="mt-6 space-y-5 border-t border-slate-100 pt-5 dark:border-white/[0.06]">
              {activePolicy.sections.map((sec) => (
                <div key={sec.heading} className="max-w-prose space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {sec.heading}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {sec.content}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

import React from 'react';
import { ChevronRight, Users } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { Avatar } from './Avatar';

export const TeamPulseCard: React.FC = () => {
  const { colleagues, profile, navigateTo, setActivePage } = usePortal();

  const teamMembers = colleagues.filter((c) => c.team === profile.team);
  const displayedTeam = teamMembers.length > 0 ? teamMembers : colleagues.slice(0, 5);
  const outColleagues = colleagues.filter((c) => c.status === 'Out of Office');

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
            <Users className="h-4 w-4" strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              {profile.team}
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {displayedTeam.length} teammates · {outColleagues.length} away today
            </p>
          </div>
        </div>
        <button
          onClick={() => setActivePage('directory')}
          className="inline-flex items-center gap-0.5 text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
        >
          Directory <ChevronRight className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>

      <div className="mt-4 space-y-1.5">
        {displayedTeam.map((col) => (
          <button
            key={col.id}
            type="button"
            onClick={() => navigateTo('directory', col.id)}
            className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.04]"
          >
            <Avatar name={col.name} gradient={col.avatarColor} status={col.status} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                {col.name}
              </div>
              <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                {col.role}
              </div>
            </div>
            <span className="shrink-0 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {col.status}
            </span>
          </button>
        ))}
      </div>

      {outColleagues.length > 0 && (
        <div className="mt-3 rounded-xl border border-rose-100 bg-rose-50/70 px-3 py-2.5 dark:border-rose-500/20 dark:bg-rose-500/10">
          <div className="text-[11px] font-semibold text-rose-700 dark:text-rose-300">
            Out of Office today
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {outColleagues.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => navigateTo('directory', c.id)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 shadow-sm hover:text-brand-600 dark:bg-navy-900 dark:text-slate-200"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

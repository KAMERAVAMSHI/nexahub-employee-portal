import React, { useEffect, useState } from 'react';
import { Award, Heart, Plus, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { KudosCategory } from '../types';
import { Avatar } from './Avatar';

const CATS: KudosCategory[] = ['Teamwork', 'Craft', 'Ownership', 'Mentorship'];
const TAGS: Record<KudosCategory, string> = {
  Teamwork: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  Craft: 'bg-brand-50 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300',
  Ownership: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  Mentorship: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
};

export const PeerKudosCard: React.FC = () => {
  const { kudos, colleagues, profile, giveKudos, toggleKudosCheer } = usePortal();
  const [open, setOpen] = useState(false);
  const peers = colleagues.filter((c) => c.id !== profile.id);
  const [toId, setToId] = useState(peers[0]?.id ?? colleagues[0]?.id ?? '');
  const [cat, setCat] = useState<KudosCategory>('Teamwork');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toId || !msg.trim()) return;
    giveKudos({ toColleagueId: toId, category: cat, message: msg });
    setMsg('');
    setOpen(false);
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <Award className="h-4 w-4" strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Peer Kudos</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Shoutouts from teammates</p>
          </div>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="inline-flex h-8 items-center gap-1 rounded-xl bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700">
          <Plus className="h-3.5 w-3.5" strokeWidth={2} /> Give Kudos
        </button>
      </div>

      <div className="mt-4 space-y-2.5">
        {kudos.slice(0, 3).map((k) => (
          <div key={k.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-white/[0.06] dark:bg-navy-900/50">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <Avatar name={k.toName} gradient={k.toAvatarColor} size="xs" />
                <div className="min-w-0">
                  <div className="truncate text-xs font-bold text-slate-900 dark:text-white">{k.toName}</div>
                  <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">from {k.fromName} · {k.timestamp}</div>
                </div>
              </div>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${TAGS[k.category]}`}>{k.category}</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">“{k.message}”</p>
            <div className="mt-2 flex justify-end">
              <button type="button" onClick={() => toggleKudosCheer(k.id)} className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${k.cheeredByMe ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300' : 'border-slate-200 bg-white text-slate-500 hover:border-rose-200 hover:text-rose-600 dark:border-white/10 dark:bg-navy-850 dark:text-slate-400'}`}>
                <Heart className={`h-3 w-3 ${k.cheeredByMe ? 'fill-current' : ''}`} strokeWidth={2} />
                <span className="tabular-nums">{k.cheers}</span>
              </button>
            </div>
          </div>
        ))}
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <form onSubmit={onSubmit} className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-float dark:border-white/10 dark:bg-navy-850" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Give Kudos</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Recognize a teammate on the portal wall</p>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10" aria-label="Close modal">
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Teammate</label>
              <select value={toId} onChange={(e) => setToId(e.target.value)} className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white">
                {peers.map((c) => <option key={c.id} value={c.id}>{c.name} — {c.role}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Value tag</label>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {CATS.map((c) => (
                  <button key={c} type="button" onClick={() => setCat(c)} className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${cat === c ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-navy-900 dark:text-slate-300'}`}>{c}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Appreciation note</label>
              <textarea required rows={3} value={msg} onChange={(e) => setMsg(e.target.value)} placeholder="Share what made their help or work stand out..." className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className="h-9 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300">Cancel</button>
              <button type="submit" className="h-9 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">Send Kudos</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
};

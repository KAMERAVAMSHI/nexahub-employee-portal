import React, { useEffect, useState } from 'react';
import { Check, LifeBuoy, Plus, Send, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { HelpdeskTicket, StatusTone } from '../types';
import { StatusBadge } from '../components/StatusBadge';

function getTicketTone(status: string): StatusTone {
  if (status === 'Resolved') return 'positive';
  if (status === 'In Progress') return 'info';
  return 'warning';
}

export const HelpdeskPage: React.FC = () => {
  const { tickets, createTicket, replyTicket, resolveTicket } = usePortal();
  const [selectedId, setSelectedId] = useState<string | null>(tickets[0]?.id ?? null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setModalOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);
  const [category, setCategory] = useState<HelpdeskTicket['category']>('IT Support');
  const [priority, setPriority] = useState<HelpdeskTicket['priority']>('Medium');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [replyText, setReplyText] = useState('');

  const selectedTicket = tickets.find((t) => t.id === selectedId) ?? tickets[0] ?? null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) return;
    createTicket({
      category,
      priority,
      subject: subject.trim(),
      description: description.trim(),
    });
    setSubject('');
    setDescription('');
    setModalOpen(false);
  };

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !replyText.trim()) return;
    replyTicket(selectedTicket.id, replyText.trim());
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            IT & HR Helpdesk
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Submit hardware, access, payroll, or facilities requests and follow resolution threads
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center gap-1.5 self-start rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          New request
        </button>
      </header>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Ticket List */}
        <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-bento dark:border-white/[0.08] dark:bg-navy-850 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5 dark:border-white/[0.08]">
            <span className="text-sm font-bold text-slate-900 dark:text-white">My tickets</span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-slate-600 dark:bg-white/10 dark:text-slate-300">
              {tickets.length}
            </span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {tickets.map((t) => {
              const active = selectedTicket?.id === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setSelectedId(t.id)}
                  className={`w-full p-4 text-left transition-colors ${
                    active
                      ? 'bg-brand-50/70 dark:bg-brand-500/10'
                      : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t.ticketNumber}
                    </span>
                    <StatusBadge label={t.status} tone={getTicketTone(t.status)} />
                  </div>
                  <div className="mt-1.5 line-clamp-2 text-sm font-bold text-slate-900 dark:text-white">
                    {t.subject}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{t.category}</span>
                    <span className="text-[11px]">{t.updatedAt}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Ticket Thread */}
        <section className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850 lg:col-span-8">
          {!selectedTicket ? (
            <div className="py-16 text-center text-sm text-slate-500 dark:text-slate-400">
              <LifeBuoy className="mx-auto mb-2 h-6 w-6 text-slate-300 dark:text-slate-600" strokeWidth={1.75} />
              Select a ticket to view conversation history
            </div>
          ) : (
            <>
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-white/[0.08]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono font-semibold text-slate-700 dark:bg-white/10 dark:text-slate-200">
                        {selectedTicket.ticketNumber}
                      </span>
                      <span className="font-semibold text-brand-600 dark:text-brand-400">
                        {selectedTicket.category}
                      </span>
                      <span>·</span>
                      <span>{selectedTicket.priority} priority</span>
                    </div>
                    <h2 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                      {selectedTicket.subject}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Assigned to{' '}
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {selectedTicket.assignedTo}
                      </span>{' '}
                      · Opened {selectedTicket.createdAt}
                    </p>
                  </div>
                  {selectedTicket.status !== 'Resolved' && (
                    <button
                      onClick={() => resolveTicket(selectedTicket.id)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300"
                    >
                      <Check className="h-3.5 w-3.5" strokeWidth={2} />
                      Mark resolved
                    </button>
                  )}
                </div>

                <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
                  {selectedTicket.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`rounded-2xl border p-4 text-sm ${
                        m.role === 'Support'
                          ? 'border-brand-200/70 bg-brand-50/50 dark:border-brand-500/20 dark:bg-brand-500/10'
                          : 'border-slate-100 bg-slate-50/80 dark:border-white/[0.06] dark:bg-navy-900/60'
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {m.sender}
                          {m.role === 'Support' && (
                            <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                              Support
                            </span>
                          )}
                        </span>
                        <span className="text-[11px] text-slate-400">{m.timestamp}</span>
                      </div>
                      <p className="leading-relaxed text-slate-600 dark:text-slate-300">{m.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {selectedTicket.status !== 'Resolved' && (
                <form
                  onSubmit={handleReply}
                  className="mt-5 flex gap-2 border-t border-slate-100 pt-4 dark:border-white/[0.08]"
                >
                  <input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Add a comment or follow-up..."
                    className="h-10 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white transition-colors hover:bg-brand-700"
                  >
                    <Send className="h-3.5 w-3.5" strokeWidth={2} />
                    Reply
                  </button>
                </form>
              )}
            </>
          )}
        </section>
      </div>

      {/* Create Ticket Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleCreate}
            className="w-full max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-float dark:border-white/10 dark:bg-navy-850"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                New support request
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as HelpdeskTicket['category'])}
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
                >
                  <option value="IT Support">IT Support</option>
                  <option value="HR & Payroll">HR & Payroll</option>
                  <option value="Facilities">Facilities</option>
                  <option value="Access & Security">Access & Security</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as HelpdeskTicket['priority'])}
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Subject
              </label>
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your request"
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none focus:border-brand-600 dark:border-white/10 dark:bg-navy-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Details
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue, equipment needed, or question..."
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
                Submit ticket
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

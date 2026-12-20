import React, { useMemo } from 'react';
import { Users } from 'lucide-react';
import { Colleague } from '../types';
import { Avatar } from './Avatar';

interface OrgChartViewProps {
  colleagues: Colleague[];
  onSelect: (colleague: Colleague) => void;
}

interface OrgNode {
  person: Colleague;
  reports: OrgNode[];
}

function buildOrgTree(colleagues: Colleague[]): { roots: OrgNode[]; unlinked: Colleague[] } {
  const byName = new Map<string, OrgNode>();
  colleagues.forEach((c) => byName.set(c.name, { person: c, reports: [] }));

  const roots: OrgNode[] = [];
  const placed = new Set<string>();

  colleagues.forEach((c) => {
    const node = byName.get(c.name)!;
    const managerNode = byName.get(c.manager);
    if (managerNode && managerNode.person.id !== c.id) {
      managerNode.reports.push(node);
      placed.add(c.id);
    }
  });

  colleagues.forEach((c) => {
    if (!placed.has(c.id)) {
      const node = byName.get(c.name)!;
      if (node.reports.length > 0 || /chief|ceo|vp|head/i.test(c.role)) {
        roots.push(node);
      }
    }
  });

  const inTree = new Set<string>();
  const walk = (n: OrgNode) => {
    inTree.add(n.person.id);
    n.reports.forEach(walk);
  };
  roots.forEach(walk);

  const unlinked = colleagues.filter((c) => !inTree.has(c.id));
  return { roots, unlinked };
}

const NodeCard: React.FC<{
  node: OrgNode;
  depth?: number;
  onSelect: (c: Colleague) => void;
}> = ({ node, depth = 0, onSelect }) => {
  const { person, reports } = node;
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={() => onSelect(person)}
        className={`flex w-full max-w-sm items-center gap-3 rounded-2xl border p-3.5 text-left transition-all hover:border-brand-400 hover:shadow-bento-hover ${
          depth === 0
            ? 'border-brand-300 bg-brand-50/40 shadow-bento dark:border-brand-500/40 dark:bg-brand-500/10'
            : 'border-slate-200/80 bg-white shadow-bento dark:border-white/[0.08] dark:bg-navy-850'
        }`}
      >
        <Avatar name={person.name} gradient={person.avatarColor} status={person.status} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-slate-900 dark:text-white">
            {person.name}
          </div>
          <div className="truncate text-xs text-slate-500 dark:text-slate-400">{person.role}</div>
          <div className="mt-0.5 text-[11px] font-medium text-brand-600 dark:text-brand-400">
            {person.department} · {person.team}
          </div>
        </div>
        {reports.length > 0 && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-slate-600 dark:bg-white/10 dark:text-slate-300">
            <Users className="h-3 w-3" strokeWidth={2} />
            {reports.length}
          </span>
        )}
      </button>

      {reports.length > 0 && (
        <div className="ml-5 space-y-3 border-l-2 border-slate-200 pl-5 dark:border-white/10">
          {reports.map((child) => (
            <NodeCard key={child.person.id} node={child} depth={depth + 1} onSelect={onSelect} />
          ))}
        </div>
      )}
    </div>
  );
};

export const OrgChartView: React.FC<OrgChartViewProps> = ({ colleagues, onSelect }) => {
  const { roots, unlinked } = useMemo(() => buildOrgTree(colleagues), [colleagues]);

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-bento dark:border-white/[0.08] dark:bg-navy-850">
      <div>
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Reporting Hierarchy
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Click any team member to inspect contact info, timezone, and skills
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {roots.map((root) => (
          <NodeCard key={root.person.id} node={root} onSelect={onSelect} />
        ))}
      </div>

      {unlinked.length > 0 && (
        <div className="border-t border-slate-100 pt-5 dark:border-white/[0.08]">
          <div className="mb-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
            Other Team Members
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {unlinked.map((p) => (
              <NodeCard key={p.id} node={{ person: p, reports: [] }} depth={1} onSelect={onSelect} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

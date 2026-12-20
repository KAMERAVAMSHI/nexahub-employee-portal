import React from 'react';
import { Colleague } from '../types';

interface AvatarProps {
  name: string;
  avatarUrl?: string;
  gradient?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: Colleague['status'];
  className?: string;
}

const SIZE_MAP = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-lg',
};

const PRESENCE_DOT: Record<Colleague['status'], string> = {
  Active: 'bg-emerald-500',
  'In a Meeting': 'bg-amber-500',
  'Focus Time': 'bg-sky-500',
  'Out of Office': 'bg-rose-500',
};

const TONE_MAP: Record<string, string> = {
  'from-indigo-500 to-violet-600': 'bg-teal-600 text-white',
  'from-emerald-500 to-teal-600': 'bg-emerald-600 text-white',
  'from-rose-500 to-pink-600': 'bg-rose-500 text-white',
  'from-amber-500 to-orange-600': 'bg-amber-500 text-white',
  'from-sky-500 to-blue-600': 'bg-sky-600 text-white',
  'from-sky-500 to-indigo-600': 'bg-blue-600 text-white',
  'from-cyan-500 to-blue-600': 'bg-cyan-600 text-white',
  'from-teal-500 to-emerald-600': 'bg-teal-600 text-white',
  'from-violet-500 to-purple-600': 'bg-slate-700 text-white',
  'from-fuchsia-500 to-purple-600': 'bg-indigo-600 text-white',
  'tone-ink': 'bg-slate-800 text-white',
  'tone-cobalt': 'bg-sky-600 text-white',
  'tone-emerald': 'bg-teal-600 text-white',
  'tone-amber': 'bg-amber-500 text-white',
  'tone-rose': 'bg-rose-500 text-white',
  'tone-stone': 'bg-slate-500 text-white',
};

const FALLBACK_TONES = [
  'bg-teal-600 text-white',
  'bg-sky-600 text-white',
  'bg-emerald-600 text-white',
  'bg-amber-500 text-white',
  'bg-rose-500 text-white',
];

export function getAvatarSurface(seedKey: string, gradient?: string): string {
  if (gradient && TONE_MAP[gradient]) {
    return TONE_MAP[gradient];
  }
  let hash = 0;
  for (let i = 0; i < seedKey.length; i++) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) % FALLBACK_TONES.length;
  }
  return FALLBACK_TONES[Math.abs(hash) % FALLBACK_TONES.length];
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  avatarUrl,
  gradient,
  size = 'md',
  status,
  className = '',
}) => {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const dotSize = size === 'xl' || size === 'lg' ? 'h-3.5 w-3.5' : 'h-2.5 w-2.5';

  const circle = avatarUrl ? (
    <img
      src={avatarUrl}
      alt={name}
      className={`${SIZE_MAP[size]} shrink-0 rounded-full object-cover ring-2 ring-white dark:ring-navy-850 ${className}`}
    />
  ) : (
    <div
      className={`${SIZE_MAP[size]} inline-flex shrink-0 items-center justify-center rounded-full font-semibold shadow-sm ring-1 ring-inset ring-black/10 ${getAvatarSurface(
        name,
        gradient
      )} ${className}`}
    >
      {initials || 'U'}
    </div>
  );

  if (!status) return circle;

  return (
    <span className="relative inline-flex shrink-0">
      {circle}
      <span
        className={`absolute bottom-0 right-0 ${dotSize} rounded-full ring-2 ring-white dark:ring-navy-850 ${PRESENCE_DOT[status]}`}
        title={status}
      />
    </span>
  );
};

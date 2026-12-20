import React from 'react';

interface ProgressRingProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  trackClass?: string;
  indicatorClass?: string;
  centerLabel?: string;
  centerSublabel?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  value,
  max,
  size = 76,
  strokeWidth = 6,
  trackClass = 'text-slate-100 dark:text-slate-800',
  indicatorClass = 'text-brand-600 dark:text-brand-400',
  centerLabel,
  centerSublabel,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className={trackClass}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className={`transition-[stroke-dashoffset] duration-300 ease-smooth ${indicatorClass}`}
        />
      </svg>
      {(centerLabel || centerSublabel) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
          {centerLabel && (
            <span
              className={`${
                size <= 54 ? 'text-[11px]' : 'text-sm'
              } font-bold tabular-nums text-slate-900 dark:text-white`}
            >
              {centerLabel}
            </span>
          )}
          {centerSublabel && (
            <span className="mt-0.5 text-[10px] font-medium text-slate-500 dark:text-slate-400">
              {centerSublabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

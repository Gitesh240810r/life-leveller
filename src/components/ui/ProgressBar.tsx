import React from 'react';

interface ProgressBarProps {
  value: number;
  max?: number;
  colorClass?: string;
  heightClass?: string;
  showLabel?: boolean;
  label?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  colorClass = 'bg-gradient-to-r from-systemCyan to-systemCyan-light',
  heightClass = 'h-2',
  showLabel = false,
  label,
}) => {
  const pct = Math.min(100, Math.max(0, Math.round((value / Math.max(1, max)) * 100)));

  return (
    <div className="w-full">
      {(showLabel || label) && (
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="text-titanium-400">{label ?? 'Progress'}</span>
          <span className="font-mono text-titanium-200 font-medium">{pct}%</span>
        </div>
      )}
      <div className={`w-full bg-titanium-950 border border-slateBorder/80 rounded-full overflow-hidden ${heightClass}`}>
        <div
          className={`h-full rounded-full transition-[width] duration-700 ease-smooth ${colorClass}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

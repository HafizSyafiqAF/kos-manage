import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'neutral' | 'sage' | 'ochre' | 'crimson';
  color?: 'blue' | 'emerald' | 'amber' | 'purple' | 'rose' | 'indigo';
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone,
  color,
  onClick,
}) => {
  const resolvedTone =
    tone ||
    (color === 'emerald'
      ? 'sage'
      : color === 'amber'
      ? 'ochre'
      : color === 'rose'
      ? 'crimson'
      : 'neutral');

  const subtitleToneClass = {
    neutral: 'text-ink-muted',
    sage: 'text-sage font-medium',
    ochre: 'text-ochre font-medium',
    crimson: 'text-crimson font-medium',
  }[resolvedTone];

  return (
    <div
      onClick={onClick}
      className={`surface-card p-5 flex flex-col justify-between gap-3 ${
        onClick ? 'cursor-pointer surface-card-hover' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-ink-muted leading-snug">{title}</p>
        <Icon className="w-[18px] h-[18px] text-ink-muted shrink-0 mt-0.5" strokeWidth={1.5} />
      </div>

      <div>
        <h3 className="font-mono tabular-num text-2xl font-bold text-ink tracking-tight leading-tight">
          {value}
        </h3>
        {subtitle && (
          <p className={`text-xs mt-1.5 leading-snug ${subtitleToneClass}`}>{subtitle}</p>
        )}
      </div>
    </div>
  );
};

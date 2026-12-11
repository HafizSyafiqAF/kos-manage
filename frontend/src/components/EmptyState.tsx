import React from 'react';
import { LucideIcon, Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon: Icon = Inbox,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-10 sm:p-14 text-center rounded-2xl border border-dashed border-hairline-strong bg-ivory/70 my-2">
      <div className="w-12 h-12 rounded-xl bg-linen border border-hairline flex items-center justify-center text-ink-muted mb-4">
        <Icon className="w-6 h-6" strokeWidth={1.5} />
      </div>
      <h4 className="text-[15px] font-semibold text-ink">{title}</h4>
      {description && (
        <p className="text-sm text-ink-muted max-w-md mt-1.5 leading-relaxed">{description}</p>
      )}
      {actionLabel && onAction && (
        <button type="button" onClick={onAction} className="btn-primary mt-5 text-xs px-4 py-2.5">
          {actionLabel}
        </button>
      )}
    </div>
  );
};

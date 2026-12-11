import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  totalPages,
  total,
  itemLabel = 'data',
  onPageChange,
}) => {
  if (total === 0) return null;

  const safeTotalPages = Math.max(1, totalPages);

  return (
    <div className="px-5 py-3 border-t border-hairline bg-linen/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-ink-muted">
      <span>
        Total <strong className="font-mono text-ink">{total}</strong> {itemLabel} &middot; Halaman{' '}
        <strong className="font-mono text-ink">{page}</strong> dari{' '}
        <strong className="font-mono text-ink">{safeTotalPages}</strong>
      </span>

      {safeTotalPages > 1 && (
        <div className="inline-flex items-center gap-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page <= 1}
            className="btn-secondary text-xs px-3 py-1.5"
          >
            <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.7} />
            Sebelumnya
          </button>
          <button
            type="button"
            onClick={() => onPageChange(Math.min(safeTotalPages, page + 1))}
            disabled={page >= safeTotalPages}
            className="btn-secondary text-xs px-3 py-1.5"
          >
            Berikutnya
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.7} />
          </button>
        </div>
      )}
    </div>
  );
};

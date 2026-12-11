import React from 'react';
import { Modal } from './Modal';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'primary';
  loading?: boolean;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  variant = 'primary',
  loading = false,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="md">
      <div className="flex flex-col gap-5">
        <div className="flex items-start gap-3.5">
          {variant === 'danger' && (
            <div className="p-2.5 rounded-xl bg-crimson-soft border border-crimson-border text-crimson shrink-0">
              <AlertTriangle className="w-5 h-5" strokeWidth={1.6} />
            </div>
          )}
          {variant === 'warning' && (
            <div className="p-2.5 rounded-xl bg-ochre-soft border border-ochre-border text-ochre shrink-0">
              <AlertTriangle className="w-5 h-5" strokeWidth={1.6} />
            </div>
          )}
          {variant === 'primary' && (
            <div className="p-2.5 rounded-xl bg-accent-soft border border-accent-border text-accent shrink-0">
              <CheckCircle2 className="w-5 h-5" strokeWidth={1.6} />
            </div>
          )}

          <p className="text-sm text-ink-secondary leading-relaxed pt-0.5">{message}</p>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-hairline">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary text-xs px-4 py-2"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-ivory rounded-[10px] active:scale-[0.98] transition-all disabled:opacity-50 ${
              variant === 'danger'
                ? 'bg-crimson hover:bg-crimson/90'
                : variant === 'warning'
                ? 'bg-ochre hover:bg-ochre/90'
                : 'bg-accent hover:bg-accent-hover'
            }`}
          >
            {loading ? 'Memproses...' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
};

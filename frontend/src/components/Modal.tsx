import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'lg',
}) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const widthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  }[maxWidth];

  return createPortal(
    <div className="fixed inset-0 z-[100] overflow-y-auto">
      {/* Full-Viewport Warm Backdrop */}
      <div
        className="fixed inset-0 bg-ink/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Centered Scrollable Viewport Container */}
      <div className="min-h-[100dvh] flex items-center justify-center p-4 sm:p-6">
        <div
          role="dialog"
          aria-modal="true"
          className={`relative w-full ${widthClasses} bg-ivory border border-hairline rounded-2xl shadow-popover overflow-hidden z-10 animate-fade-up`}
        >
          <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-hairline bg-linen/50">
            <div className="min-w-0">
              <h3 className="text-base font-bold text-ink tracking-tight">{title}</h3>
              {description && (
                <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">{description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-ink-muted hover:text-ink p-1.5 rounded-lg hover:bg-sand transition-colors shrink-0"
              aria-label="Tutup dialog"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="p-6 max-h-[calc(100dvh-10rem)] overflow-y-auto">{children}</div>
        </div>
      </div>
    </div>,
    document.body
  );
};

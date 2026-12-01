import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const ModalContainer: React.FC<{
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? 'Dialog'}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[var(--surface-card)] border border-[var(--outline-variant)] shadow-2xl overflow-hidden`}
      >
        {/* Drag pill on mobile */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1 shrink-0">
          <div className="w-10 h-1 rounded-full bg-[var(--outline)]/40" />
        </div>

        {title && (
          <div className="flex items-start justify-between gap-3 px-5 pt-3 sm:pt-5 pb-3 border-b border-[var(--outline-variant)]/50 shrink-0">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-medium text-[var(--ink)] leading-snug">
                {title}
              </h2>
              {subtitle && (
                <p className="text-xs text-[var(--muted-ink)] mt-0.5">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="w-10 h-10 -mr-1.5 -mt-1 rounded-full flex items-center justify-center text-[var(--muted-ink)] hover:bg-[var(--surface-warm)] transition cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-[var(--primary)]"
            >
              <X size={20} />
            </button>
          </div>
        )}

        <div className="overflow-y-auto px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] flex-1">
          {children}
        </div>
      </div>
    </div>
  );
};

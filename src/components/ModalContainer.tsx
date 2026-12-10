import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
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
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartYRef = useRef<number | null>(null);
  const dragStartTimeRef = useRef<number>(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const backdropPressedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      setDragY(0);
      setIsDragging(false);
      dragStartYRef.current = null;
      return;
    }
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

  const startDrag = (clientY: number, e: React.PointerEvent) => {
    // Only primary mouse button or touch/pen
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragStartYRef.current = clientY;
    dragStartTimeRef.current = performance.now();
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const moveDrag = (clientY: number) => {
    if (dragStartYRef.current === null) return;
    const delta = Math.max(0, clientY - dragStartYRef.current);
    setDragY(delta);
  };

  const endDrag = (clientY: number) => {
    if (dragStartYRef.current === null) return;
    const delta = Math.max(0, clientY - dragStartYRef.current);
    const elapsed = Math.max(1, performance.now() - dragStartTimeRef.current);
    const velocity = delta / elapsed; // px per ms
    dragStartYRef.current = null;
    setIsDragging(false);
    if (delta > 90 || (delta > 36 && velocity > 0.45)) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  // Also support pulling down from the top of the scrollable content area
  const handleContentPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('input, textarea, select, button, a, label')) return;
    if ((scrollRef.current?.scrollTop ?? 0) <= 0) {
      startDrag(e.clientY, e);
    }
  };

  if (!open) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/45 backdrop-blur-[2px]"
      style={{
        opacity: dragY > 0 ? Math.max(0.35, 1 - dragY / 360) : 1,
      }}
      onPointerDown={(e) => {
        backdropPressedRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (backdropPressedRef.current && e.target === e.currentTarget) {
          onClose();
        }
        backdropPressedRef.current = false;
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? 'Dialog'}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
          transition: isDragging ? 'none' : 'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-[var(--surface-card)] border border-[var(--outline-variant)] shadow-2xl overflow-hidden`}
      >
        {/* Interactive Drag Handle */}
        <div
          onPointerDown={(e) => startDrag(e.clientY, e)}
          onPointerMove={(e) => moveDrag(e.clientY)}
          onPointerUp={(e) => endDrag(e.clientY)}
          onPointerCancel={() => {
            dragStartYRef.current = null;
            setIsDragging(false);
            setDragY(0);
          }}
          title="Drag down to close"
          className="flex justify-center pt-3 pb-2 shrink-0 cursor-grab active:cursor-grabbing touch-none select-none"
        >
          <div className="w-11 h-1.5 rounded-full bg-[var(--outline)]/45" />
        </div>

        {title && (
          <div
            onPointerDown={(e) => {
              if ((e.target as HTMLElement).closest('button')) return;
              startDrag(e.clientY, e);
            }}
            onPointerMove={(e) => moveDrag(e.clientY)}
            onPointerUp={(e) => endDrag(e.clientY)}
            onPointerCancel={() => {
              dragStartYRef.current = null;
              setIsDragging(false);
              setDragY(0);
            }}
            className="flex items-start justify-between gap-3 px-5 pt-1 sm:pt-2 pb-3 border-b border-[var(--outline-variant)]/50 shrink-0 cursor-grab active:cursor-grabbing touch-none select-none"
          >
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

        <div
          ref={scrollRef}
          onPointerDown={handleContentPointerDown}
          onPointerMove={(e) => moveDrag(e.clientY)}
          onPointerUp={(e) => endDrag(e.clientY)}
          onPointerCancel={() => {
            dragStartYRef.current = null;
            setIsDragging(false);
            setDragY(0);
          }}
          className="overflow-y-auto px-5 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))] flex-1"
        >
          {children}
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};

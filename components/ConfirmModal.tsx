'use client';

import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const previousActive = document.activeElement as HTMLElement | null;
    cancelButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousActive?.focus();
    };
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      aria-describedby="confirm-modal-description"
    >
      <button
        type="button"
        aria-label="Close confirmation dialog"
        onClick={onCancel}
        className="fixed inset-0 bg-[#09090B]/40 backdrop-blur-[2px] transition-opacity dark:bg-black/60"
      />

      <div className="popover-enter relative z-10 w-full max-w-md rounded-2xl border border-zinc-950/[0.08] bg-white p-6 shadow-[0_20px_50px_rgba(0,0,0,0.12)] dark:border-white/[0.1] dark:bg-[#141416] dark:shadow-[0_20px_50px_rgba(0,0,0,0.6)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/50 dark:text-red-400">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="confirm-modal-title"
                className="text-[15px] font-semibold tracking-[-0.01em] text-[#09090B] dark:text-[#FAFAFA]"
              >
                {title}
              </h2>
              <p
                id="confirm-modal-description"
                className="mt-1.5 text-[13px] leading-relaxed text-[#71717A] dark:text-[#A1A1AA]"
              >
                {description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close modal"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-zinc-100 hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:text-[#A1A1AA] dark:hover:bg-zinc-800 dark:hover:text-[#FAFAFA]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelButtonRef}
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full border border-zinc-950/[0.08] bg-white px-4 text-xs font-medium text-[#09090B] transition-colors hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:border-white/[0.1] dark:bg-zinc-900 dark:text-[#FAFAFA] dark:hover:bg-zinc-800"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex h-9 items-center justify-center whitespace-nowrap rounded-full bg-red-600 px-4 text-xs font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/50"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

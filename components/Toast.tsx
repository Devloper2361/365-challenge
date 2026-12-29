'use client';

import type { CSSProperties } from 'react';
import { Sparkles, Undo2, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  message: string;
  sublabel?: string;
  canUndo?: boolean;
  celebrate?: boolean;
}

interface ToastProps {
  toast: ToastMessage | null;
  onUndo: () => void;
  onDismiss: () => void;
}

const BURST_PARTICLES: ReadonlyArray<{ bx: string; by: string; color: string }> = [
  { bx: '-52px', by: '-34px', color: 'bg-emerald-500' },
  { bx: '-34px', by: '-52px', color: 'bg-emerald-400' },
  { bx: '-12px', by: '-58px', color: 'bg-zinc-400 dark:bg-zinc-300' },
  { bx: '14px', by: '-56px', color: 'bg-emerald-500' },
  { bx: '36px', by: '-48px', color: 'bg-emerald-300' },
  { bx: '54px', by: '-30px', color: 'bg-emerald-500' },
  { bx: '-62px', by: '-12px', color: 'bg-emerald-300' },
  { bx: '62px', by: '-10px', color: 'bg-zinc-400 dark:bg-zinc-300' },
  { bx: '-24px', by: '-40px', color: 'bg-emerald-600' },
  { bx: '26px', by: '-40px', color: 'bg-emerald-400' },
];

export function Toast({ toast, onUndo, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4"
    >
      <div
        key={toast.id}
        className="toast-enter pointer-events-auto relative flex w-auto max-w-md items-center gap-3 rounded-full border border-zinc-950/[0.08] bg-white/85 py-2 pr-2 pl-4 shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur-md dark:border-white/[0.12] dark:bg-[#141416]/85 dark:shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
      >
        {/* Pure CSS sparkle/confetti burst on milestone */}
        {toast.celebrate && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            {BURST_PARTICLES.map((particle, idx) => (
              <span
                key={idx}
                style={
                  {
                    '--bx': particle.bx,
                    '--by': particle.by,
                    animationDelay: `${idx * 18}ms`,
                  } as CSSProperties
                }
                className={`milestone-particle absolute h-1.5 w-1.5 rounded-full ${particle.color}`}
              />
            ))}
          </div>
        )}

        {toast.celebrate && (
          <Sparkles
            className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
        )}

        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-[#09090B] tabular-nums dark:text-[#FAFAFA]">
            {toast.message}
          </p>
          {toast.sublabel && (
            <p className="truncate text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
              {toast.sublabel}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {toast.canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="inline-flex h-7 items-center gap-1 whitespace-nowrap rounded-full bg-[#09090B] px-3 text-xs font-semibold text-[#FAFAFA] transition-transform duration-150 hover:opacity-90 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:bg-[#FAFAFA] dark:text-[#09090B]"
            >
              <Undo2 className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>Undo</span>
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-zinc-950/[0.06] hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:text-[#A1A1AA] dark:hover:bg-white/[0.08] dark:hover:text-[#FAFAFA]"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}

'use client';

import { Check, Shuffle, Sparkles, Trophy, X } from 'lucide-react';
import { CURRENCIES, TOTAL_DAYS, TOTAL_GOAL, formatCurrency, formatNumber } from '@/lib/challenge';
import type { CurrencyCode } from '@/types/challenge';

interface SurpriseBannerProps {
  pickedDay: number | null;
  allComplete: boolean;
  currency: CurrencyCode;
  onMarkPaid: (day: number) => void;
  onPickAnother: () => void;
  onDismiss: () => void;
}

export function SurpriseBanner({
  pickedDay,
  allComplete,
  currency,
  onMarkPaid,
  onPickAnother,
  onDismiss,
}: SurpriseBannerProps) {
  const symbol = CURRENCIES[currency].symbol;

  if (allComplete) {
    return (
      <section
        aria-live="polite"
        className="popover-enter flex flex-col gap-4 rounded-2xl border border-emerald-500/25 bg-emerald-50/70 p-5 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-500/25 dark:bg-emerald-950/25"
      >
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#059669] text-white">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#09090B] dark:text-[#FAFAFA]">
              All {TOTAL_DAYS} days completed
            </h2>
            <p className="mt-0.5 text-xs text-[#71717A] dark:text-[#A1A1AA]">
              Full goal of{' '}
              <span className="font-semibold text-[#09090B] tabular-nums dark:text-[#FAFAFA]">
                {formatCurrency(TOTAL_GOAL, currency)}
              </span>{' '}
              reached. Save a backup anytime from the top menu.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss completion banner"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center self-end rounded-full text-[#71717A] transition-colors hover:bg-zinc-950/[0.06] hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 sm:self-center dark:text-[#A1A1AA] dark:hover:bg-white/[0.08] dark:hover:text-[#FAFAFA]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    );
  }

  if (pickedDay === null) return null;

  return (
    <section
      aria-live="polite"
      className="popover-enter flex flex-col gap-4 rounded-2xl border border-zinc-950/[0.08] bg-white p-5 shadow-[0_4px_20px_rgba(0,0,0,0.04)] sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.1] dark:bg-[#111113]"
    >
      <div className="flex items-center gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <p className="text-[11px] font-medium tracking-[0.08em] text-[#71717A] uppercase dark:text-[#A1A1AA]">
            Random unpaid pick · Day {pickedDay}
          </p>
          <div className="mt-0.5 flex items-baseline gap-1">
            <span className="text-lg font-normal text-[#71717A] dark:text-[#A1A1AA]">
              {symbol}
            </span>
            <span className="text-2xl font-semibold tracking-[-0.03em] text-[#09090B] tabular-nums dark:text-[#FAFAFA]">
              {formatNumber(pickedDay, currency)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onMarkPaid(pickedDay)}
          className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#059669] px-4 text-xs font-medium text-white transition-all duration-150 hover:bg-emerald-700 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
        >
          <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          <span>Mark as Paid</span>
        </button>
        <button
          type="button"
          onClick={onPickAnother}
          className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-medium text-[#71717A] transition-colors hover:bg-zinc-100 hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:text-[#A1A1AA] dark:hover:bg-zinc-800/80 dark:hover:text-[#FAFAFA]"
        >
          <Shuffle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Pick Another</span>
        </button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss random pick"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-zinc-100 hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:text-[#A1A1AA] dark:hover:bg-zinc-800/80 dark:hover:text-[#FAFAFA]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

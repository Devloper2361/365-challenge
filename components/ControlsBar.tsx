'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { TOTAL_DAYS, parseQuickDayInput } from '@/lib/challenge';
import type { FilterMode, OverallStats } from '@/types/challenge';

interface ControlsBarProps {
  filterMode: FilterMode;
  onFilterModeChange: (mode: FilterMode) => void;
  stats: OverallStats;
  onQuickMark: (day: number) => void;
  onSurpriseMe: () => void;
}

export function ControlsBar({
  filterMode,
  onFilterModeChange,
  stats,
  onQuickMark,
  onSurpriseMe,
}: ControlsBarProps) {
  const [quickInput, setQuickInput] = useState('');
  const [quickError, setQuickError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = parseQuickDayInput(quickInput);
    if (!result.ok) {
      setQuickError(result.error);
      return;
    }
    setQuickError(null);
    onQuickMark(result.day);
    setQuickInput('');
  };

  const filters: ReadonlyArray<{ id: FilterMode; label: string; count: number }> = [
    { id: 'all', label: 'All', count: TOTAL_DAYS },
    { id: 'unpaid', label: 'Unpaid', count: stats.unpaidDaysCount },
    { id: 'paid', label: 'Paid', count: stats.paidDaysCount },
  ];

  return (
    <section
      aria-label="Calendar controls"
      className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"
    >
      {/* Left: Minimal Filter Pills */}
      <div
        role="group"
        aria-label="Filter days by status"
        className="flex flex-wrap items-center gap-1.5"
      >
        {filters.map((filter) => {
          const active = filterMode === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              onClick={() => onFilterModeChange(filter.id)}
              aria-pressed={active}
              className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
                active
                  ? 'border-[#09090B] bg-[#09090B] text-[#FAFAFA] dark:border-[#FAFAFA] dark:bg-[#FAFAFA] dark:text-[#09090B]'
                  : 'border-zinc-950/[0.06] bg-white text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-zinc-950/[0.14] dark:border-white/[0.08] dark:bg-[#111113] dark:text-[#FAFAFA] dark:hover:border-white/[0.18]'
              }`}
            >
              <span>{filter.label}</span>
              <span
                className={`tabular-nums ${
                  active
                    ? 'text-zinc-300 dark:text-zinc-600'
                    : 'text-[#71717A] dark:text-[#A1A1AA]'
                }`}
              >
                {filter.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right: Compact Quick Mark Capsule + Surprise Me */}
      <div className="flex flex-col gap-1.5 sm:items-end">
        <div className="flex items-center gap-2">
          <form onSubmit={handleSubmit} noValidate className="flex-1 sm:flex-none">
            <label htmlFor="quick-mark-input" className="sr-only">
              Quick mark day number (1 to 365)
            </label>
            <div
              className={`flex h-9 items-center rounded-full border bg-white pl-3.5 pr-1 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors dark:bg-[#111113] ${
                quickError
                  ? 'border-red-400 focus-within:ring-2 focus-within:ring-red-500/30 dark:border-red-500/70'
                  : 'border-zinc-950/[0.08] focus-within:border-emerald-500/60 focus-within:ring-2 focus-within:ring-emerald-500/20 dark:border-white/[0.1]'
              }`}
            >
              <input
                id="quick-mark-input"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                suppressHydrationWarning
                value={quickInput}
                onChange={(event) => {
                  setQuickInput(event.target.value);
                  if (quickError) setQuickError(null);
                }}
                placeholder="Day 1–365"
                aria-invalid={quickError ? true : undefined}
                aria-describedby={quickError ? 'quick-mark-error' : undefined}
                className="min-w-0 flex-1 bg-transparent text-xs font-medium text-[#09090B] tabular-nums placeholder:font-normal placeholder:text-[#71717A] focus:outline-none sm:w-28 sm:flex-none dark:text-[#FAFAFA] dark:placeholder:text-[#A1A1AA]"
              />
              <button
                type="submit"
                aria-label="Toggle day"
                title="Toggle day"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#09090B] text-white transition-transform duration-150 hover:scale-[1.04] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:bg-[#FAFAFA] dark:text-[#09090B]"
              >
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </form>

          <button
            type="button"
            onClick={onSurpriseMe}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-zinc-950/[0.08] bg-white px-3.5 text-xs font-medium text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-all duration-150 hover:border-emerald-500/40 hover:bg-emerald-50/50 hover:text-emerald-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:border-white/[0.1] dark:bg-[#111113] dark:text-[#FAFAFA] dark:hover:border-emerald-500/40 dark:hover:bg-emerald-950/30 dark:hover:text-emerald-300"
          >
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>Surprise Me</span>
          </button>
        </div>

        {quickError && (
          <p
            id="quick-mark-error"
            role="alert"
            className="pl-2 text-[11px] font-medium text-red-600 dark:text-red-400"
          >
            {quickError}
          </p>
        )}
      </div>
    </section>
  );
}

'use client';

import { Check } from 'lucide-react';
import { MONTHS, computeMonthStats, formatCurrency } from '@/lib/challenge';
import type { CurrencyCode, FilterMode, ProgressMap } from '@/types/challenge';
import { DayTile } from './DayTile';

interface MonthlyViewProps {
  progress: ProgressMap;
  currency: CurrencyCode;
  filterMode: FilterMode;
  highlightedDay: number | null;
  poppingDay: number | null;
  onToggleDay: (day: number) => void;
}

export function MonthlyView({
  progress,
  currency,
  filterMode,
  highlightedDay,
  poppingDay,
  onToggleDay,
}: MonthlyViewProps) {
  const monthEntries = MONTHS.map((month) => {
    const stats = computeMonthStats(progress, month);
    const days: number[] = [];
    for (let day = month.startDay; day <= month.endDay; day += 1) {
      const isPaid = Boolean(progress[day]?.paid);
      if (
        filterMode === 'all' ||
        (filterMode === 'paid' && isPaid) ||
        (filterMode === 'unpaid' && !isPaid)
      ) {
        days.push(day);
      }
    }
    return { month, stats, days };
  });

  const visibleMonths =
    filterMode === 'all'
      ? monthEntries
      : monthEntries.filter((entry) => entry.days.length > 0);

  if (visibleMonths.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-950/[0.06] bg-white px-6 py-16 text-center shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/[0.08] dark:bg-[#111113]">
        <p className="text-sm font-semibold text-[#09090B] dark:text-[#FAFAFA]">
          {filterMode === 'paid'
            ? 'No days marked paid yet'
            : 'All 12 months completed'}
        </p>
        <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
          {filterMode === 'paid'
            ? 'Switch to All or Unpaid to mark your first investment day.'
            : 'Every day across the year is invested.'}
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="monthly-view-grid"
      className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      {visibleMonths.map(({ month, stats, days }) => {
        const pct = Math.min(100, Math.max(0, stats.percentComplete));
        const isMonthComplete = stats.paidCount === month.dayCount;

        return (
          <article
            key={month.name}
            data-month-card={month.shortName}
            className={`flex flex-col rounded-2xl border bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors dark:bg-[#111113] ${
              isMonthComplete
                ? 'border-emerald-500/30 dark:border-emerald-500/25'
                : 'border-zinc-950/[0.06] dark:border-white/[0.08]'
            }`}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-[#09090B] dark:text-[#FAFAFA]">
                    {month.name}
                  </h3>
                  {isMonthComplete && (
                    <span
                      aria-label={`${month.name} completed`}
                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#059669] text-white"
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </div>
                <p className="mt-1 inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-[#71717A] tabular-nums dark:bg-zinc-900 dark:text-[#A1A1AA]">
                  {stats.paidCount} / {month.dayCount} days
                </p>
              </div>
              <div className="text-right">
                <p
                  className={`text-sm font-semibold tabular-nums ${
                    isMonthComplete
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-[#09090B] dark:text-[#FAFAFA]'
                  }`}
                >
                  {formatCurrency(stats.investedAmount, currency)}
                </p>
                <p className="mt-0.5 text-[11px] text-[#71717A] tabular-nums dark:text-[#A1A1AA]">
                  of {formatCurrency(month.targetTotal, currency)}
                </p>
              </div>
            </div>

            {/* Slim 3px Emerald Progress Bar */}
            <div className="mt-4">
              <div
                role="progressbar"
                aria-valuenow={Math.round(pct)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${month.name} progress`}
                className="h-[3px] w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
              >
                <div
                  className="h-full w-full origin-left rounded-full bg-[#10B981] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ transform: `scaleX(${pct / 100})` }}
                />
              </div>
            </div>

            {/* Mini Day Grid */}
            <div className="mt-4 grid grid-cols-6 gap-1.5 sm:grid-cols-7">
              {days.map((day) => (
                <DayTile
                  key={day}
                  day={day}
                  entry={progress[day] ?? { paid: false, paidAt: null }}
                  currency={currency}
                  isHighlighted={highlightedDay === day}
                  isPopping={poppingDay === day}
                  compact
                  onToggle={onToggleDay}
                />
              ))}
            </div>
          </article>
        );
      })}
    </div>
  );
}

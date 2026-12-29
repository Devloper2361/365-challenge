'use client';

import {
  CURRENCIES,
  TOTAL_DAYS,
  TOTAL_GOAL,
  formatCurrency,
  formatNumber,
  getNextMilestoneInfo,
} from '@/lib/challenge';
import type { CurrencyCode, OverallStats } from '@/types/challenge';

interface StatsHeaderProps {
  stats: OverallStats;
  currency: CurrencyCode;
  isOnline?: boolean;
  ringReady?: boolean;
}

const RING_SIZE = 108;
const RING_STROKE = 6;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const MILESTONE_TICKS = [25, 50, 75, 100] as const;

export function StatsHeader({
  stats,
  currency,
  isOnline = true,
  ringReady = true,
}: StatsHeaderProps) {
  const symbol = CURRENCIES[currency].symbol;
  const clampedPct = Math.min(100, Math.max(0, stats.percentComplete));
  const animatedPct = ringReady ? clampedPct : 0;
  const formattedPct = stats.percentComplete.toFixed(1);
  const strokeDashoffset =
    RING_CIRCUMFERENCE * (1 - animatedPct / 100);
  const milestone = getNextMilestoneInfo(stats);

  return (
    <section
      aria-label="Investment progress summary"
      className="overflow-hidden rounded-2xl border border-zinc-950/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/[0.08] dark:bg-[#111113]"
    >
      {/* Editorial Hero Body */}
      <div className="flex items-center justify-between gap-4 p-5 sm:gap-6 sm:p-8">
        {/* Left: Giant Total Invested figure */}
        <div className="min-w-0 flex-1">
          <div className="flex min-h-[20px] flex-wrap items-center gap-x-2.5 gap-y-1">
            <p className="text-[11px] font-medium tracking-[0.12em] text-[#71717A] uppercase dark:text-[#A1A1AA]">
              Total Invested
            </p>
            {!isOnline && (
              <span
                role="status"
                data-testid="offline-pill"
                className="inline-flex items-center rounded-full border border-zinc-950/[0.08] bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-[#71717A] dark:border-white/[0.1] dark:bg-zinc-900 dark:text-[#A1A1AA]"
              >
                Offline · Saved locally
              </span>
            )}
          </div>
          <div className="mt-2 flex items-baseline gap-1 sm:mt-2.5 sm:gap-1.5">
            <span
              aria-hidden="true"
              className="text-2xl font-normal text-[#71717A] sm:text-4xl dark:text-[#A1A1AA]"
            >
              {symbol}
            </span>
            <span
              data-testid="stat-total-invested"
              aria-label={`Total invested: ${formatCurrency(stats.totalInvested, currency)}`}
              className="text-4xl font-semibold tracking-[-0.04em] text-[#09090B] tabular-nums sm:text-6xl dark:text-[#FAFAFA]"
            >
              {formatNumber(stats.totalInvested, currency)}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-[#71717A] sm:mt-2 sm:text-sm dark:text-[#A1A1AA]">
            of{' '}
            <span className="font-medium text-[#09090B]/80 tabular-nums dark:text-[#FAFAFA]/80">
              {formatCurrency(TOTAL_GOAL, currency)}
            </span>{' '}
            goal
          </p>
        </div>

        {/* Right: Sleek Circular SVG Progress Ring */}
        <div className="flex shrink-0 items-center justify-end">
          <div className="relative inline-flex h-[88px] w-[88px] items-center justify-center sm:h-[108px] sm:w-[108px]">
            <svg
              viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
              aria-hidden="true"
              className="h-full w-full -rotate-90"
            >
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                strokeWidth={RING_STROKE}
                className="stroke-zinc-100 dark:stroke-zinc-800/90"
              />
              <circle
                cx={RING_SIZE / 2}
                cy={RING_SIZE / 2}
                r={RING_RADIUS}
                fill="none"
                strokeWidth={RING_STROKE}
                strokeLinecap="round"
                strokeDasharray={RING_CIRCUMFERENCE}
                strokeDashoffset={strokeDashoffset}
                className="stroke-[#10B981] transition-[stroke-dashoffset] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                data-testid="stat-percent-complete"
                className="text-base font-semibold tracking-[-0.02em] text-[#09090B] tabular-nums sm:text-xl dark:text-[#FAFAFA]"
              >
                {formattedPct}%
              </span>
              <span className="text-[9px] font-medium tracking-[0.06em] text-[#71717A] uppercase sm:text-[10px] dark:text-[#A1A1AA]">
                Done
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Hairline-Divided Footer Strip */}
      <div className="border-t border-zinc-950/[0.06] dark:border-white/[0.08]">
        <div className="grid grid-cols-1 divide-y divide-zinc-950/[0.06] sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-white/[0.08]">
          {/* Remaining */}
          <div className="flex items-center justify-between px-6 py-3.5 sm:block sm:px-8 sm:py-4">
            <p className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
              Remaining
            </p>
            <p
              data-testid="stat-remaining"
              className="text-sm font-semibold text-[#09090B] tabular-nums sm:mt-1 sm:text-[15px] dark:text-[#FAFAFA]"
            >
              {formatCurrency(stats.remainingAmount, currency)}
            </p>
          </div>

          {/* Days Paid */}
          <div className="flex items-center justify-between px-6 py-3.5 sm:block sm:px-8 sm:py-4">
            <p className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
              Days Paid
            </p>
            <p className="text-sm font-semibold text-[#09090B] tabular-nums sm:mt-1 sm:text-[15px] dark:text-[#FAFAFA]">
              <span data-testid="stat-days-completed">
                {stats.paidDaysCount}
              </span>
              <span className="font-normal text-[#71717A] dark:text-[#A1A1AA]">
                {' '}
                / {TOTAL_DAYS}
              </span>
            </p>
          </div>

          {/* Next Milestone */}
          <div className="flex items-center justify-between px-6 py-3.5 sm:block sm:px-8 sm:py-4">
            <p className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
              Milestone
            </p>
            <p
              className={`text-sm font-semibold tabular-nums sm:mt-1 sm:text-[15px] ${
                stats.isAllComplete
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-[#09090B] dark:text-[#FAFAFA]'
              }`}
            >
              {milestone.label}
            </p>
          </div>
        </div>

        {/* 4px Full-Width Progress Track with Milestone Ticks */}
        <div className="px-6 pt-1 pb-5 sm:px-8 sm:pb-6">
          <div
            role="progressbar"
            aria-valuenow={Number(formattedPct)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="365-day investment challenge completion progress"
            className="relative h-1 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
          >
            <div
              className="h-full w-full origin-left rounded-full bg-[#10B981] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: `scaleX(${animatedPct / 100})` }}
            />
            {MILESTONE_TICKS.slice(0, 3).map((tick) => (
              <span
                key={tick}
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-px bg-white/90 dark:bg-[#111113]/90"
                style={{ left: `${tick}%` }}
              />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="relative mt-1.5 flex h-3 items-center text-[10px] font-medium text-[#71717A]/80 tabular-nums dark:text-[#A1A1AA]/70"
          >
            <span>0%</span>
            {MILESTONE_TICKS.slice(0, 3).map((tick) => (
              <span
                key={tick}
                className="absolute -translate-x-1/2"
                style={{ left: `${tick}%` }}
              >
                {tick}%
              </span>
            ))}
            <span className="ml-auto">100%</span>
          </div>
        </div>
      </div>
    </section>
  );
}

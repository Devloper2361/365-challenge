'use client';

import { memo } from 'react';
import { Check } from 'lucide-react';
import { formatCurrency, formatPaidDate } from '@/lib/challenge';
import type { CurrencyCode, DayEntry } from '@/types/challenge';

interface DayTileProps {
  day: number;
  entry: DayEntry;
  currency: CurrencyCode;
  isHighlighted: boolean;
  isPopping: boolean;
  compact?: boolean;
  onToggle: (day: number) => void;
}

export const DayTile = memo(function DayTile({
  day,
  entry,
  currency,
  isHighlighted,
  isPopping,
  compact = false,
  onToggle,
}: DayTileProps) {
  const formattedAmount = formatCurrency(day, currency);
  const paidDateFull = entry.paid ? formatPaidDate(entry.paidAt, currency) : '';

  const ariaLabel = entry.paid
    ? `Day ${day}, ${formattedAmount}, paid${paidDateFull ? ` on ${paidDateFull}` : ''}. Click to mark unpaid.`
    : `Day ${day}, ${formattedAmount}, unpaid. Click to mark paid.`;

  const tooltipText = entry.paid
    ? paidDateFull
      ? `Paid ${paidDateFull}`
      : `Paid · ${formattedAmount}`
    : `+${formattedAmount}`;

  if (compact) {
    return (
      <button
        type="button"
        data-day-tile={day}
        data-paid={entry.paid ? 'true' : 'false'}
        onClick={() => onToggle(day)}
        aria-pressed={entry.paid}
        aria-label={ariaLabel}
        title={
          entry.paid
            ? paidDateFull
              ? `Day ${day} · Paid on ${paidDateFull}`
              : `Day ${day} · Paid`
            : `Day ${day} · +${formattedAmount}`
        }
        className={`group relative flex min-h-[40px] w-full items-center justify-center rounded-lg border text-xs font-medium tabular-nums transition-all duration-150 active:scale-[0.94] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
          isPopping ? 'tile-pop' : ''
        } ${
          isHighlighted
            ? 'tile-highlight ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-[#111113]'
            : ''
        } ${
          entry.paid
            ? 'border-transparent bg-[#059669] text-white hover:bg-emerald-700'
            : 'border-zinc-950/[0.06] bg-zinc-50 text-[#09090B] hover:border-zinc-950/[0.16] hover:bg-zinc-100/80 dark:border-white/[0.07] dark:bg-zinc-900/70 dark:text-[#FAFAFA] dark:hover:border-white/[0.2] dark:hover:bg-zinc-800/80'
        }`}
      >
        {entry.paid && (
          <Check
            className="absolute top-1 right-1 h-2.5 w-2.5 text-emerald-100"
            strokeWidth={3}
            aria-hidden="true"
          />
        )}
        <span>{day}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      data-day-tile={day}
      data-paid={entry.paid ? 'true' : 'false'}
      onClick={() => onToggle(day)}
      aria-pressed={entry.paid}
      aria-label={ariaLabel}
      title={
        entry.paid
          ? paidDateFull
            ? `Day ${day} · Paid on ${paidDateFull}`
            : `Day ${day} · Paid`
          : `Day ${day} · +${formattedAmount}`
      }
      className={`group relative flex min-h-[46px] w-full items-center justify-center rounded-xl border text-[13px] font-medium tabular-nums transition-all duration-150 active:scale-[0.94] focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 sm:min-h-[50px] sm:text-sm ${
        isPopping ? 'tile-pop' : ''
      } ${
        isHighlighted
          ? 'tile-highlight ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-[#111113]'
          : ''
      } ${
        entry.paid
          ? 'border-transparent bg-[#059669] text-white shadow-[0_1px_2px_rgba(5,150,105,0.2)] hover:bg-emerald-700'
          : 'border-zinc-950/[0.06] bg-zinc-50 text-[#09090B] hover:border-zinc-950/[0.18] hover:bg-white dark:border-white/[0.07] dark:bg-zinc-900/70 dark:text-[#FAFAFA] dark:hover:border-white/[0.22] dark:hover:bg-zinc-800/80'
      }`}
    >
      {entry.paid && (
        <Check
          className="absolute top-1.5 right-1.5 h-2.5 w-2.5 text-emerald-100"
          strokeWidth={3}
          aria-hidden="true"
        />
      )}

      <span>{day}</span>

      {/* Desktop hover tooltip previewing +amount (unpaid) or paid date (paid) */}
      <span
        role="tooltip"
        className="pointer-events-none absolute -top-8 left-1/2 z-40 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#09090B] px-2 py-1 text-[11px] font-medium text-[#FAFAFA] opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block dark:bg-[#FAFAFA] dark:text-[#09090B]"
      >
        {tooltipText}
      </span>
    </button>
  );
});

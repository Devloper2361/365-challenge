'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { TOTAL_DAYS, TOTAL_GOAL, formatCurrency } from '@/lib/challenge';
import type { CurrencyCode } from '@/types/challenge';

interface LaunchIntroProps {
  currency: CurrencyCode;
  forceMotion?: boolean;
  onRevealStart: () => void;
  onComplete: () => void;
}

const EXIT_START_MS = 1400;
const AUTO_UNMOUNT_MS = 1840;
const SKIP_UNMOUNT_MS = 240;
const COUNTER_START_MS = 350;
const COUNTER_DURATION_MS = 620;

// 3x3 calendar cells arranged with diagonal wave index (row + col: 0..4)
const GRID_CELLS = [
  { key: '0-0', x: 10, y: 10, wave: 0 },
  { key: '0-1', x: 25, y: 10, wave: 1 },
  { key: '0-2', x: 40, y: 10, wave: 2 },
  { key: '1-0', x: 10, y: 25, wave: 1 },
  { key: '1-1', x: 25, y: 25, wave: 2 },
  { key: '1-2', x: 40, y: 25, wave: 3 },
  { key: '2-0', x: 10, y: 40, wave: 2 },
  { key: '2-1', x: 25, y: 40, wave: 3 },
  { key: '2-2', x: 40, y: 40, wave: 4 },
] as const;

export function LaunchIntro({
  currency,
  forceMotion = false,
  onRevealStart,
  onComplete,
}: LaunchIntroProps) {
  const [exiting, setExiting] = useState(false);
  const [skipFast, setSkipFast] = useState(false);
  const [displayDay, setDisplayDay] = useState(1);

  const hasExitedRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);
  const completeTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
  }, [onRevealStart]);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const triggerExit = useCallback((isSkip: boolean) => {
    if (hasExitedRef.current) return;
    hasExitedRef.current = true;

    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (isSkip) {
      setDisplayDay(TOTAL_DAYS);
      setSkipFast(true);
    }

    setExiting(true);
    onRevealStartRef.current();

    const duration = isSkip ? SKIP_UNMOUNT_MS : AUTO_UNMOUNT_MS - EXIT_START_MS;
    completeTimerRef.current = window.setTimeout(() => {
      onCompleteRef.current();
    }, duration);
  }, []);

  // Main choreography timers & rAF 1 -> 365 concept counter (isolated to mount only)
  useEffect(() => {
    hasExitedRef.current = false;
    const startTime = performance.now();

    const tick = (now: number) => {
      if (hasExitedRef.current) return;
      const elapsed = now - startTime;
      if (elapsed < COUNTER_START_MS) {
        rafRef.current = window.requestAnimationFrame(tick);
        return;
      }

      const progress = Math.min(1, (elapsed - COUNTER_START_MS) / COUNTER_DURATION_MS);
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextDay = Math.min(TOTAL_DAYS, Math.max(1, Math.round(1 + (TOTAL_DAYS - 1) * eased)));
      setDisplayDay(nextDay);

      if (progress < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);

    exitTimerRef.current = window.setTimeout(() => {
      triggerExit(false);
    }, EXIT_START_MS);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
      if (completeTimerRef.current !== null) {
        window.clearTimeout(completeTimerRef.current);
        completeTimerRef.current = null;
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard skip: Escape / Space / Enter
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        triggerExit(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [triggerExit]);

  const formattedGoal = formatCurrency(TOTAL_GOAL, currency);

  return (
    <div
      data-testid="launch-intro"
      data-force-motion={forceMotion ? 'true' : undefined}
      role="dialog"
      aria-modal="true"
      aria-label="365 Challenge launch animation. Tap or press Escape to skip."
      onClick={() => triggerExit(true)}
      className={`fixed inset-0 z-[9999] flex min-h-[100dvh] cursor-pointer touch-manipulation select-none flex-col items-center justify-center bg-[#FAFAF9] px-6 opacity-100 text-[#09090B] dark:bg-[#09090B] dark:text-[#FAFAFA] ${
        exiting
          ? skipFast
            ? 'pointer-events-none intro-overlay-skip'
            : 'pointer-events-none intro-overlay-exit'
          : ''
      }`}
      style={{
        paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
        paddingBottom: 'max(1.75rem, env(safe-area-inset-bottom))',
        paddingLeft: 'max(1.25rem, env(safe-area-inset-left))',
        paddingRight: 'max(1.25rem, env(safe-area-inset-right))',
      }}
    >
      {/* Centerpiece: Grid Mark + Masked Wordmark + Concept Cue */}
      <div className="flex flex-col items-center">
        {/* 0.00s - 0.55s: Grid Mark Ignition */}
        <div
          aria-hidden="true"
          className="intro-mark-settle flex h-[72px] w-[72px] items-center justify-center rounded-[22px] border border-zinc-950/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:h-[76px] sm:w-[76px] dark:border-white/[0.08] dark:bg-[#111113]"
        >
          <svg
            viewBox="0 0 60 60"
            className="h-[52px] w-[52px] sm:h-[56px] sm:w-[56px]"
            fill="none"
          >
            {GRID_CELLS.map((cell) => (
              <g key={cell.key}>
                {/* Base neutral ink cell */}
                <rect
                  x={cell.x}
                  y={cell.y}
                  width="10"
                  height="10"
                  rx="2.6"
                  className="fill-zinc-950/[0.08] dark:fill-white/[0.11]"
                />
                {/* Emerald lit cell fading in diagonally */}
                <rect
                  x={cell.x}
                  y={cell.y}
                  width="10"
                  height="10"
                  rx="2.6"
                  className="intro-cell-ignite fill-[#059669] dark:fill-[#10B981]"
                  style={{
                    transformOrigin: `${cell.x + 5}px ${cell.y + 5}px`,
                    animationDelay: `${cell.wave * 68}ms`,
                  }}
                />
              </g>
            ))}
          </svg>
        </div>

        {/* 0.35s - 1.00s: Masked Wordmark */}
        <div className="mt-5 overflow-hidden py-0.5">
          <h2 className="intro-wordmark-rise text-[26px] font-semibold tracking-[-0.035em] text-[#09090B] sm:text-[30px] dark:text-[#FAFAFA]">
            365 Challenge
          </h2>
        </div>

        {/* Concept Cue: Day 1 -> 365 · formattedGoal */}
        <div className="mt-1.5 overflow-hidden py-0.5">
          <p className="intro-cue-rise text-[13px] font-medium text-[#71717A] tabular-nums sm:text-sm dark:text-[#A1A1AA]">
            <span>Day 1 → </span>
            <span className="inline-block w-[3ch] text-right font-semibold text-[#09090B]/85 dark:text-[#FAFAFA]/85">
              {displayDay}
            </span>
            <span aria-hidden="true" className="mx-1.5 text-zinc-400 dark:text-zinc-500">
              ·
            </span>
            <span>{formattedGoal}</span>
          </p>
        </div>
      </div>

      {/* 0.55s - 1.25s: Subtle Monochrome Publisher Signature */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 text-[#71717A] dark:text-[#A1A1AA]"
        style={{
          paddingBottom: 'max(1.75rem, env(safe-area-inset-bottom))',
        }}
      >
        <svg
          viewBox="0 0 24 14"
          className="h-[11px] w-[18px] shrink-0 opacity-75"
          fill="none"
        >
          <path
            d="M2 2 L7 12 L12 4.5 L17 12 L22 2"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="intro-w-stroke"
          />
        </svg>
        <span className="intro-signature-rise text-[10px] font-medium tracking-[0.22em] uppercase opacity-75">
          The Wizer Co.
        </span>
      </div>
    </div>
  );
}

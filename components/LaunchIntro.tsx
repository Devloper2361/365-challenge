'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { TOTAL_DAYS, TOTAL_GOAL, formatCurrency } from '@/lib/challenge';
import type { CurrencyCode } from '@/types/challenge';
import { BrandMark } from './BrandMark';

interface LaunchIntroProps {
  currency: CurrencyCode;
  forceMotion?: boolean;
  onRevealStart: () => void;
  onComplete: () => void;
}

const EXIT_START_MS = 1480;
const AUTO_UNMOUNT_MS = 1920;
const SKIP_UNMOUNT_MS = 240;
const COUNTER_START_MS = 520;
const COUNTER_DURATION_MS = 640;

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
      {/* Centerpiece: Official Brand Emblem (80x80) + Masked Typography + Concept Cue */}
      <div className="flex flex-col items-center">
        {/* 0.00s - 0.88s: Grid ignites first, then 3 ascending compound ribbons sweep in */}
        <div
          aria-hidden="true"
          className="intro-mark-settle flex items-center justify-center drop-shadow-[0_6px_18px_rgba(2,76,52,0.14)] dark:drop-shadow-[0_8px_22px_rgba(16,185,129,0.16)]"
        >
          <BrandMark size={80} animated idPrefix="intro-brand" />
        </div>

        {/* 0.55s - 1.10s: Masked Wordmark */}
        <div className="mt-6 overflow-hidden py-0.5">
          <h2
            className="intro-wordmark-rise text-[20px] font-semibold tracking-[0.12em] uppercase text-[#09090B] sm:text-[22px] dark:text-[#FAFAFA]"
            style={{ animationDelay: '520ms' }}
          >
            365 Challenge
          </h2>
        </div>

        {/* Concept Cue: Day 1 -> 365 · formattedGoal */}
        <div className="mt-1.5 overflow-hidden py-0.5">
          <p
            className="intro-cue-rise text-[13px] font-medium text-[#71717A] tabular-nums sm:text-sm dark:text-[#A1A1AA]"
            style={{ animationDelay: '620ms' }}
          >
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

      {/* 0.70s - 1.35s: Subtle Monochrome Publisher Signature */}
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
            style={{ animationDelay: '700ms' }}
          />
        </svg>
        <span
          className="intro-signature-rise text-[10px] font-medium tracking-[0.22em] uppercase opacity-75"
          style={{ animationDelay: '760ms' }}
        >
          The Wizer Co.
        </span>
      </div>
    </div>
  );
}

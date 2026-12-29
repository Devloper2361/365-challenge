'use client';

import { useSyncExternalStore } from 'react';
import { ChallengeApp } from './ChallengeApp';

const emptySubscribe = () => () => {};
const SKELETON_TILES = Array.from({ length: 45 }, (_, index) => index);

function ChallengeSkeleton() {
  return (
    <div
      suppressHydrationWarning
      aria-busy="true"
      aria-label="Loading 365 Challenge"
      className="min-h-screen bg-[#FAFAF9] dark:bg-[#09090B]"
    >
      {/* Minimal Header Skeleton */}
      <div className="safe-top border-b border-zinc-950/[0.06] bg-[#FAFAF9]/85 dark:border-white/[0.08] dark:bg-[#09090B]/85">
        <div className="safe-x mx-auto flex max-w-6xl items-center justify-between gap-3 py-3 sm:py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="skeleton-pulse h-8 w-8 rounded-xl bg-zinc-200/80 dark:bg-zinc-800" />
            <div className="space-y-1.5">
              <div className="skeleton-pulse h-4 w-28 rounded-md bg-zinc-200/80 dark:bg-zinc-800" />
              <div className="skeleton-pulse hidden h-2.5 w-16 rounded bg-zinc-200/60 sm:block dark:bg-zinc-800/70" />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="skeleton-pulse hidden h-9 w-32 rounded-full bg-zinc-200/70 md:block dark:bg-zinc-800/80" />
            <div className="skeleton-pulse h-9 w-[74px] rounded-full bg-zinc-200/70 dark:bg-zinc-800/80" />
            <div className="skeleton-pulse h-9 w-9 rounded-full bg-zinc-200/70 dark:bg-zinc-800/80" />
            <div className="skeleton-pulse h-9 w-9 rounded-full bg-zinc-200/70 dark:bg-zinc-800/80" />
          </div>
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="safe-x safe-bottom mx-auto max-w-6xl space-y-6 pt-6 sm:space-y-7 sm:pt-8">
        {/* Editorial Hero Card Skeleton */}
        <div className="overflow-hidden rounded-2xl border border-zinc-950/[0.06] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] dark:border-white/[0.08] dark:bg-[#111113]">
          <div className="flex items-center justify-between gap-4 p-5 sm:gap-6 sm:p-8">
            <div className="space-y-2.5 sm:space-y-3">
              <div className="skeleton-pulse h-3 w-24 rounded bg-zinc-200/70 sm:w-28 dark:bg-zinc-800" />
              <div className="skeleton-pulse h-10 w-36 rounded-lg bg-zinc-200/90 sm:h-14 sm:w-56 dark:bg-zinc-800" />
              <div className="skeleton-pulse h-3 w-24 rounded bg-zinc-200/60 sm:h-3.5 sm:w-32 dark:bg-zinc-800/70" />
            </div>
            <div className="skeleton-pulse h-[88px] w-[88px] shrink-0 rounded-full border-[6px] border-zinc-100 bg-transparent sm:h-[108px] sm:w-[108px] dark:border-zinc-800/90" />
          </div>

          <div className="border-t border-zinc-950/[0.06] dark:border-white/[0.08]">
            <div className="grid grid-cols-1 divide-y divide-zinc-950/[0.06] sm:grid-cols-3 sm:divide-x sm:divide-y-0 dark:divide-white/[0.08]">
              {[0, 1, 2].map((col) => (
                <div
                  key={col}
                  className="flex items-center justify-between px-6 py-3.5 sm:block sm:space-y-2 sm:px-8 sm:py-4"
                >
                  <div className="skeleton-pulse h-3 w-16 rounded bg-zinc-200/70 dark:bg-zinc-800" />
                  <div className="skeleton-pulse h-4 w-24 rounded bg-zinc-200/80 dark:bg-zinc-800" />
                </div>
              ))}
            </div>
            <div className="space-y-2 px-6 pt-1 pb-5 sm:px-8 sm:pb-6">
              <div className="skeleton-pulse h-1 w-full rounded-full bg-zinc-100 dark:bg-zinc-800" />
              <div className="flex justify-between">
                <div className="skeleton-pulse h-2.5 w-6 rounded bg-zinc-200/60 dark:bg-zinc-800/60" />
                <div className="skeleton-pulse h-2.5 w-6 rounded bg-zinc-200/60 dark:bg-zinc-800/60" />
                <div className="skeleton-pulse h-2.5 w-6 rounded bg-zinc-200/60 dark:bg-zinc-800/60" />
                <div className="skeleton-pulse h-2.5 w-6 rounded bg-zinc-200/60 dark:bg-zinc-800/60" />
                <div className="skeleton-pulse h-2.5 w-8 rounded bg-zinc-200/60 dark:bg-zinc-800/60" />
              </div>
            </div>
          </div>
        </div>

        {/* Controls Bar Skeleton */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5">
            <div className="skeleton-pulse h-9 w-[74px] rounded-full bg-zinc-200/80 dark:bg-zinc-800" />
            <div className="skeleton-pulse h-9 w-[90px] rounded-full bg-zinc-200/60 dark:bg-zinc-800/70" />
            <div className="skeleton-pulse h-9 w-[74px] rounded-full bg-zinc-200/60 dark:bg-zinc-800/70" />
          </div>
          <div className="flex items-center gap-2">
            <div className="skeleton-pulse h-9 w-36 rounded-full bg-zinc-200/70 dark:bg-zinc-800/80" />
            <div className="skeleton-pulse h-9 w-28 rounded-full bg-zinc-200/70 dark:bg-zinc-800/80" />
          </div>
        </div>

        {/* Spacious Rounded Grid Card Skeleton */}
        <div className="rounded-2xl border border-zinc-950/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6 dark:border-white/[0.08] dark:bg-[#111113]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="skeleton-pulse h-3.5 w-44 rounded bg-zinc-200/70 dark:bg-zinc-800" />
            <div className="skeleton-pulse h-3.5 w-28 rounded bg-zinc-200/60 dark:bg-zinc-800/70" />
          </div>
          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-8 sm:gap-2 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-[repeat(15,minmax(0,1fr))]">
            {SKELETON_TILES.map((idx) => (
              <div
                key={idx}
                className="skeleton-pulse h-[46px] rounded-xl border border-zinc-950/[0.04] bg-zinc-50 sm:h-[50px] dark:border-white/[0.05] dark:bg-zinc-900/70"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ChallengeClientShell() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return <ChallengeSkeleton />;
  }

  return <ChallengeApp />;
}

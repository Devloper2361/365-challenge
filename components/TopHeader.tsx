'use client';

import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Moon,
  MoreHorizontal,
  Play,
  RotateCcw,
  Smartphone,
  Sun,
  Upload,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { CURRENCY_LIST } from '@/lib/challenge';
import type { OfflineStatus } from '@/hooks/usePwa';
import type { CurrencyCode, ThemeMode, ViewMode } from '@/types/challenge';

interface TopHeaderProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  theme: ThemeMode;
  onThemeToggle: () => void;
  onExport: () => void;
  onImport: () => void;
  onResetClick: () => void;
  onReplayIntro: () => void;
  offlineStatus: OfflineStatus;
  canInstall: boolean;
  onInstall: () => void;
  revealClassName?: string;
}

export function TopHeader({
  viewMode,
  onViewModeChange,
  currency,
  onCurrencyChange,
  theme,
  onThemeToggle,
  onExport,
  onImport,
  onResetClick,
  onReplayIntro,
  offlineStatus,
  canInstall,
  onInstall,
  revealClassName = '',
}: TopHeaderProps) {
  const offlineLabel =
    offlineStatus === 'ready'
      ? 'Ready offline'
      : offlineStatus === 'caching'
        ? 'Caching…'
        : 'Available in production';
  const [menuOpen, setMenuOpen] = useState(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        menuTriggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="safe-top sticky top-0 z-30 border-b border-zinc-950/[0.06] bg-[#FAFAF9]/85 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#09090B]/85">
      <div
        className={`safe-x mx-auto flex max-w-6xl items-center justify-between gap-3 py-3 sm:py-3.5 ${revealClassName}`}
      >
        {/* Left: official 365 Challenge brand mark + crisp stacked title */}
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <BrandMark
            size={36}
            idPrefix="header-brand"
            className="h-9 w-9 shrink-0 drop-shadow-[0_1px_2px_rgba(2,76,52,0.12)]"
          />
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-[15px] font-semibold tracking-[-0.025em] text-[#09090B] sm:text-base dark:text-[#FAFAFA]">
              365 Challenge
            </h1>
            <p className="truncate text-[10.5px] font-medium text-[#71717A] sm:text-[11px] dark:text-[#A1A1AA]">
              <span className="hidden sm:inline">Day 1 to 365</span>
              <span aria-hidden="true" className="mx-1.5 hidden text-zinc-300 sm:inline dark:text-zinc-700">
                ·
              </span>
              <span className="text-[#71717A]/90 dark:text-[#A1A1AA]/90">
                By The Wizer Co.
              </span>
            </p>
          </div>
        </div>

        {/* Right: Segmented toggle (md+), Currency, Theme, Overflow menu */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Segmented View Toggle (desktop/tablet in header) */}
          <div
            role="group"
            aria-label="Calendar view mode"
            className="hidden items-center rounded-full border border-zinc-950/[0.06] bg-zinc-100/90 p-0.5 md:inline-flex dark:border-white/[0.08] dark:bg-zinc-900"
          >
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex h-8 items-center whitespace-nowrap rounded-full px-3.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
                viewMode === 'grid'
                  ? 'bg-white text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-zinc-800 dark:text-[#FAFAFA]'
                  : 'text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]'
              }`}
            >
              Grid
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('monthly')}
              aria-pressed={viewMode === 'monthly'}
              className={`inline-flex h-8 items-center whitespace-nowrap rounded-full px-3.5 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
                viewMode === 'monthly'
                  ? 'bg-white text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-zinc-800 dark:text-[#FAFAFA]'
                  : 'text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]'
              }`}
            >
              Monthly
            </button>
          </div>

          {/* Minimal Currency Selector */}
          <label htmlFor="currency-select" className="sr-only">
            Select currency
          </label>
          <select
            id="currency-select"
            value={currency}
            onChange={(event) =>
              onCurrencyChange(event.target.value as CurrencyCode)
            }
            className="h-9 cursor-pointer rounded-full border border-zinc-950/[0.06] bg-white px-2.5 text-xs font-medium text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-zinc-950/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 sm:px-3 dark:border-white/[0.08] dark:bg-[#111113] dark:text-[#FAFAFA] dark:hover:border-white/[0.18]"
          >
            {CURRENCY_LIST.map((item) => (
              <option key={item.code} value={item.code}>
                {`${item.symbol} ${item.label}`}
              </option>
            ))}
          </select>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onThemeToggle}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            title={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-zinc-950/[0.06] bg-white text-[#71717A] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-zinc-950/[0.14] hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:border-white/[0.08] dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-white/[0.18] dark:hover:text-[#FAFAFA]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {/* Overflow Menu (...) */}
          <div ref={menuContainerRef} className="relative">
            <button
              ref={menuTriggerRef}
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="More options"
              title="Backup & reset options"
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border bg-white text-[#71717A] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-zinc-950/[0.14] hover:text-[#09090B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:bg-[#111113] dark:text-[#A1A1AA] dark:hover:border-white/[0.18] dark:hover:text-[#FAFAFA] ${
                menuOpen
                  ? 'border-zinc-950/[0.18] text-[#09090B] dark:border-white/[0.22] dark:text-[#FAFAFA]'
                  : 'border-zinc-950/[0.06] dark:border-white/[0.08]'
              }`}
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Data backup and reset actions"
                className="popover-enter absolute right-0 z-50 mt-2 w-52 origin-top-right overflow-hidden rounded-2xl border border-zinc-950/[0.08] bg-white p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.08)] dark:border-white/[0.1] dark:bg-[#141416] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onExport();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#09090B] transition-colors hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:outline-none dark:text-[#FAFAFA] dark:hover:bg-zinc-800/80 dark:focus-visible:bg-zinc-800/80"
                >
                  <Download
                    className="h-3.5 w-3.5 shrink-0 text-[#71717A] dark:text-[#A1A1AA]"
                    aria-hidden="true"
                  />
                  <span>Export JSON</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onImport();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#09090B] transition-colors hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:outline-none dark:text-[#FAFAFA] dark:hover:bg-zinc-800/80 dark:focus-visible:bg-zinc-800/80"
                >
                  <Upload
                    className="h-3.5 w-3.5 shrink-0 text-[#71717A] dark:text-[#A1A1AA]"
                    aria-hidden="true"
                  />
                  <span>Import JSON</span>
                </button>

                <div className="my-1 border-t border-zinc-950/[0.06] dark:border-white/[0.08]" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onResetClick();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-red-600 transition-colors hover:bg-red-50 focus-visible:bg-red-50 focus-visible:outline-none dark:text-red-400 dark:hover:bg-red-950/40 dark:focus-visible:bg-red-950/40"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Reset Progress</span>
                </button>

                <div className="my-1 border-t border-zinc-950/[0.06] dark:border-white/[0.08]" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onReplayIntro();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-[#09090B] transition-colors hover:bg-zinc-100 focus-visible:bg-zinc-100 focus-visible:outline-none dark:text-[#FAFAFA] dark:hover:bg-zinc-800/80 dark:focus-visible:bg-zinc-800/80"
                >
                  <Play
                    className="h-3.5 w-3.5 shrink-0 text-[#71717A] dark:text-[#A1A1AA]"
                    aria-hidden="true"
                  />
                  <span>Replay intro</span>
                </button>

                {canInstall && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onInstall();
                    }}
                    className="mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium text-emerald-700 transition-colors hover:bg-emerald-50 focus-visible:bg-emerald-50 focus-visible:outline-none dark:text-emerald-400 dark:hover:bg-emerald-950/40 dark:focus-visible:bg-emerald-950/40"
                  >
                    <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Install App</span>
                  </button>
                )}

                <div className="my-1 border-t border-zinc-950/[0.06] dark:border-white/[0.08]" />

                <div className="px-3 py-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2
                        className={`h-3 w-3 shrink-0 ${
                          offlineStatus === 'ready'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[#71717A] dark:text-[#A1A1AA]'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{offlineLabel}</span>
                    </span>
                    <span className="text-[10px] font-medium tabular-nums text-[#71717A]/65 dark:text-[#A1A1AA]/60">
                      v4
                    </span>
                  </div>
                  <p className="mt-1 text-[10px] leading-snug text-[#71717A]/80 dark:text-[#A1A1AA]/75">
                    Data stays on this device. Export JSON occasionally to back up.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

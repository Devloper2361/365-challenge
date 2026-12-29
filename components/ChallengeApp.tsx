'use client';

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import {
  ALL_DAYS,
  TOTAL_DAYS,
  computeOverallStats,
  createEmptyProgress,
  detectMilestoneCrossed,
  formatCurrency,
  formatPaidDate,
  pickRandomUnpaidDay,
  setDayInProgress,
  toggleDayInProgress,
  validateAndParseBackup,
} from '@/lib/challenge';
import {
  downloadBackupJson,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from '@/lib/storage';
import type {
  ChallengeSettings,
  CurrencyCode,
  DayEntry,
  FilterMode,
  ProgressMap,
  ViewMode,
} from '@/types/challenge';
import { ConfirmModal } from './ConfirmModal';
import { ControlsBar } from './ControlsBar';
import { DayTile } from './DayTile';
import { LaunchIntro } from './LaunchIntro';
import { MonthlyView } from './MonthlyView';
import { StatsHeader } from './StatsHeader';
import { SurpriseBanner } from './SurpriseBanner';
import { usePwa } from '@/hooks/usePwa';
import { Toast, type ToastMessage } from './Toast';
import { TopHeader } from './TopHeader';

const INTRO_SESSION_KEY = 'challenge365_intro_seen';

function shouldPlayIntroOnMount(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return window.sessionStorage.getItem(INTRO_SESSION_KEY) !== '1';
  } catch {
    return false;
  }
}

interface UndoRecord {
  day: number;
  previous: DayEntry;
}

interface FeedbackNotice {
  type: 'success' | 'error';
  message: string;
}

export function ChallengeApp() {
  const { isOnline, offlineStatus, canInstall, promptInstall } = usePwa();
  const [progress, setProgress] = useState<ProgressMap>(() => loadProgress());
  const [settings, setSettings] = useState<ChallengeSettings>(() => loadSettings());
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [highlightedDay, setHighlightedDay] = useState<number | null>(null);
  const [poppingDay, setPoppingDay] = useState<number | null>(null);
  const [surpriseDay, setSurpriseDay] = useState<number | null>(null);
  const [showCompleteBanner, setShowCompleteBanner] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [feedback, setFeedback] = useState<FeedbackNotice | null>(null);
  const [introState, setIntroState] = useState(() => {
    const play = shouldPlayIntroOnMount();
    return {
      visible: play,
      revealed: !play,
      staggering: false,
      instanceKey: 0,
    };
  });

  const undoRef = useRef<UndoRecord | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);
  const popTimerRef = useRef<number | null>(null);
  const staggerTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastCounterRef = useRef(0);

  // Sync dark mode class on <html> before browser paint
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist sessionStorage flag once intro has been shown (Strict Mode safe)
  useEffect(() => {
    if (!introState.visible) return;
    try {
      window.sessionStorage.setItem(INTRO_SESSION_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
  }, [introState.visible]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (highlightTimerRef.current !== null) window.clearTimeout(highlightTimerRef.current);
      if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
      if (staggerTimerRef.current !== null) window.clearTimeout(staggerTimerRef.current);
    };
  }, []);

  const stats = useMemo(() => computeOverallStats(progress), [progress]);

  const latestPaidRecord = useMemo(() => {
    let best: { day: number; paidAt: string } | null = null;
    for (let day = 1; day <= TOTAL_DAYS; day += 1) {
      const entry = progress[day];
      if (entry?.paid && entry.paidAt) {
        if (!best || entry.paidAt > best.paidAt) {
          best = { day, paidAt: entry.paidAt };
        }
      }
    }
    return best;
  }, [progress]);

  const showToast = useCallback(
    (
      message: string,
      options?: { canUndo?: boolean; sublabel?: string; celebrate?: boolean }
    ) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      toastCounterRef.current += 1;
      setToast({
        id: toastCounterRef.current,
        message,
        sublabel: options?.sublabel,
        canUndo: options?.canUndo ?? false,
        celebrate: options?.celebrate ?? false,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, options?.celebrate ? 6000 : 4800);
    },
    []
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const triggerTilePop = useCallback((day: number) => {
    if (popTimerRef.current !== null) {
      window.clearTimeout(popTimerRef.current);
    }
    setPoppingDay(day);
    popTimerRef.current = window.setTimeout(() => {
      setPoppingDay((current) => (current === day ? null : current));
    }, 360);
  }, []);

  const scrollToAndHighlightDay = useCallback((day: number) => {
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    setHighlightedDay(day);

    window.requestAnimationFrame(() => {
      const target = document.querySelector<HTMLButtonElement>(
        `[data-day-tile="${day}"]`
      );
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        target.focus({ preventScroll: true });
      }
    });

    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedDay((current) => (current === day ? null : current));
    }, 2200);
  }, []);

  const applyDayToggle = useCallback(
    (day: number) => {
      setFeedback(null);
      const { next, entry, previous } = toggleDayInProgress(progress, day);
      undoRef.current = { day, previous };
      setProgress(next);

      if (entry.paid) {
        triggerTilePop(day);
      }
      if (entry.paid && surpriseDay === day) {
        setSurpriseDay(null);
      }

      const amountLabel = formatCurrency(day, settings.currency);
      const milestone = entry.paid
        ? detectMilestoneCrossed(progress, next, day)
        : null;

      if (milestone) {
        const nextStats = computeOverallStats(next);
        if (nextStats.isAllComplete) {
          setShowCompleteBanner(true);
        }
        showToast(milestone.label, {
          sublabel: `Day ${day} paid · +${amountLabel}`,
          canUndo: true,
          celebrate: true,
        });
        return;
      }

      if (entry.paid) {
        const paidDate = formatPaidDate(entry.paidAt, settings.currency);
        showToast(`Day ${day} paid · +${amountLabel}`, {
          sublabel: paidDate ? `Recorded ${paidDate}` : undefined,
          canUndo: true,
        });
      } else {
        const prevDate = formatPaidDate(previous.paidAt, settings.currency);
        showToast(`Day ${day} unpaid · -${amountLabel}`, {
          sublabel: prevDate ? `Was paid ${prevDate}` : undefined,
          canUndo: true,
        });
      }
    },
    [progress, settings.currency, showToast, surpriseDay, triggerTilePop]
  );

  const handleUndo = useCallback(() => {
    const record = undoRef.current;
    if (!record) return;
    undoRef.current = null;
    setProgress((prev) => setDayInProgress(prev, record.day, record.previous));
    const statusText = record.previous.paid ? 'restored as paid' : 'restored as unpaid';
    showToast(`Day ${record.day} ${statusText}`, { canUndo: false });
  }, [showToast]);

  const handleQuickMark = useCallback(
    (day: number) => {
      const currentlyPaid = Boolean(progress[day]?.paid);
      const willBePaid = !currentlyPaid;

      if (
        (filterMode === 'paid' && !willBePaid) ||
        (filterMode === 'unpaid' && willBePaid)
      ) {
        setFilterMode('all');
      }

      applyDayToggle(day);

      window.setTimeout(() => {
        scrollToAndHighlightDay(day);
      }, 60);
    },
    [applyDayToggle, filterMode, progress, scrollToAndHighlightDay]
  );

  const handleSurpriseMe = useCallback(() => {
    const picked = pickRandomUnpaidDay(progress, surpriseDay);
    if (picked === null) {
      setSurpriseDay(null);
      setShowCompleteBanner(true);
      return;
    }
    setShowCompleteBanner(false);
    setSurpriseDay(picked);
  }, [progress, surpriseDay]);

  const handleMarkSurprisePaid = useCallback(
    (day: number) => {
      if (progress[day]?.paid) {
        setSurpriseDay(null);
        return;
      }
      applyDayToggle(day);
      setSurpriseDay(null);
    },
    [applyDayToggle, progress]
  );

  const handleCurrencyChange = useCallback(
    (currency: CurrencyCode) => {
      setSettings((prev) => ({ ...prev, currency }));
      dismissToast();
    },
    [dismissToast]
  );

  const handleThemeToggle = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const handleViewModeChange = useCallback((viewMode: ViewMode) => {
    setSettings((prev) => ({ ...prev, viewMode }));
  }, []);

  const handleExport = useCallback(() => {
    try {
      downloadBackupJson(progress, settings);
      setFeedback({
        type: 'success',
        message: 'Backup downloaded as 365-investment-challenge-backup.json.',
      });
    } catch {
      setFeedback({
        type: 'error',
        message: 'Could not generate backup file. Please try again.',
      });
    }
  }, [progress, settings]);

  const handleImportClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleImportFile = useCallback(
    async (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      if (file.size > 2 * 1024 * 1024) {
        setFeedback({
          type: 'error',
          message: 'Import failed: Backup file is unexpectedly large (max 2 MB).',
        });
        return;
      }

      try {
        const text = await file.text();
        const result = validateAndParseBackup(text);
        if (!result.ok) {
          setFeedback({ type: 'error', message: result.error });
          return;
        }
        undoRef.current = null;
        setProgress(result.data.progress);
        setSettings(result.data.settings);
        setSurpriseDay(null);
        setShowCompleteBanner(result.paidCount === TOTAL_DAYS);
        setFeedback({
          type: 'success',
          message: `Backup imported successfully (${result.paidCount} paid ${
            result.paidCount === 1 ? 'day' : 'days'
          } restored).`,
        });
        showToast('Progress restored from backup JSON', { canUndo: false });
      } catch {
        setFeedback({
          type: 'error',
          message: 'Could not read the selected file. Please choose a valid JSON backup.',
        });
      }
    },
    [showToast]
  );

  const handleConfirmReset = useCallback(() => {
    undoRef.current = null;
    setProgress(createEmptyProgress());
    setSurpriseDay(null);
    setShowCompleteBanner(false);
    setFilterMode('all');
    setIsResetModalOpen(false);
    setFeedback({
      type: 'success',
      message: 'All progress has been cleared. Ready to start fresh.',
    });
    showToast('Progress reset to 0 / 365 days', { canUndo: false });
  }, [showToast]);

  const filteredDays = useMemo(() => {
    if (filterMode === 'all') return ALL_DAYS;
    if (filterMode === 'paid') {
      return ALL_DAYS.filter((day) => Boolean(progress[day]?.paid));
    }
    return ALL_DAYS.filter((day) => !progress[day]?.paid);
  }, [filterMode, progress]);

  const handleIntroRevealStart = useCallback(() => {
    if (staggerTimerRef.current !== null) {
      window.clearTimeout(staggerTimerRef.current);
    }
    setIntroState((prev) => ({
      ...prev,
      revealed: true,
      staggering: true,
    }));
    staggerTimerRef.current = window.setTimeout(() => {
      setIntroState((prev) => ({
        ...prev,
        staggering: false,
      }));
    }, 700);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroState((prev) => ({
      ...prev,
      visible: false,
      revealed: true,
    }));
  }, []);

  const handleReplayIntro = useCallback(() => {
    if (staggerTimerRef.current !== null) {
      window.clearTimeout(staggerTimerRef.current);
      staggerTimerRef.current = null;
    }
    dismissToast();
    setIntroState((prev) => ({
      visible: true,
      revealed: false,
      staggering: false,
      instanceKey: prev.instanceKey + 1,
    }));
  }, [dismissToast]);

  const isAllCompleteVisible = showCompleteBanner && stats.isAllComplete;
  const hiddenWhileIntro = !introState.revealed ? 'opacity-0' : '';
  const staggerClass = introState.staggering ? 'reveal-stagger' : '';

  return (
    <div className="min-h-screen bg-[#FAFAF9] text-[#09090B] transition-colors duration-200 dark:bg-[#09090B] dark:text-[#FAFAFA]">
      {/* Hidden file input for Import JSON (triggered from header overflow menu) */}
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportFile}
        aria-label="Import backup JSON file"
        className="hidden"
      />

      {/* Calm Minimal Single-Row Header */}
      <TopHeader
        viewMode={settings.viewMode}
        onViewModeChange={handleViewModeChange}
        currency={settings.currency}
        onCurrencyChange={handleCurrencyChange}
        theme={settings.theme}
        onThemeToggle={handleThemeToggle}
        onExport={handleExport}
        onImport={handleImportClick}
        onResetClick={() => setIsResetModalOpen(true)}
        onReplayIntro={handleReplayIntro}
        offlineStatus={offlineStatus}
        canInstall={canInstall}
        onInstall={promptInstall}
        revealClassName={`${hiddenWhileIntro} ${staggerClass}`}
      />

      {/* Main Content */}
      <main className="safe-x safe-bottom mx-auto max-w-6xl space-y-6 pt-6 pb-24 sm:space-y-7 sm:pt-8 sm:pb-28">
        {/* Editorial Hero Progress Card */}
        <div
          className={`${hiddenWhileIntro} ${staggerClass}`}
          style={introState.staggering ? { animationDelay: '55ms' } : undefined}
        >
          <StatsHeader
            stats={stats}
            currency={settings.currency}
            isOnline={isOnline}
            ringReady={introState.revealed}
          />
        </div>

        {/* Import / Export / Reset Feedback Banner */}
        {feedback && (
          <div
            role={feedback.type === 'error' ? 'alert' : 'status'}
            className={`popover-enter flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-[13px] ${
              feedback.type === 'error'
                ? 'border-red-200 bg-red-50/90 text-red-800 dark:border-red-900/60 dark:bg-red-950/35 dark:text-red-200'
                : 'border-emerald-500/25 bg-emerald-50/80 text-emerald-900 dark:border-emerald-500/25 dark:bg-emerald-950/30 dark:text-emerald-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {feedback.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              aria-label="Dismiss message"
              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Controls group (mobile toggle + pill controls bar) */}
        <div
          className={`space-y-6 sm:space-y-7 ${hiddenWhileIntro} ${staggerClass}`}
          style={introState.staggering ? { animationDelay: '110ms' } : undefined}
        >
          {/* Mobile-only Grid | Monthly toggle so header title never truncates */}
          <div className="flex justify-center md:hidden">
            <div
              role="group"
              aria-label="Calendar view mode"
              className="inline-flex w-full max-w-xs items-center rounded-full border border-zinc-950/[0.06] bg-zinc-100/90 p-0.5 dark:border-white/[0.08] dark:bg-zinc-900"
            >
              <button
                type="button"
                onClick={() => handleViewModeChange('grid')}
                aria-pressed={settings.viewMode === 'grid'}
                className={`inline-flex h-8 flex-1 items-center justify-center whitespace-nowrap rounded-full px-4 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
                  settings.viewMode === 'grid'
                    ? 'bg-white text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-zinc-800 dark:text-[#FAFAFA]'
                    : 'text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]'
                }`}
              >
                Grid
              </button>
              <button
                type="button"
                onClick={() => handleViewModeChange('monthly')}
                aria-pressed={settings.viewMode === 'monthly'}
                className={`inline-flex h-8 flex-1 items-center justify-center whitespace-nowrap rounded-full px-4 text-xs font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 ${
                  settings.viewMode === 'monthly'
                    ? 'bg-white text-[#09090B] shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-zinc-800 dark:text-[#FAFAFA]'
                    : 'text-[#71717A] hover:text-[#09090B] dark:text-[#A1A1AA] dark:hover:text-[#FAFAFA]'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          {/* Refined Single-Line Pill Controls Bar */}
          <ControlsBar
            filterMode={filterMode}
            onFilterModeChange={setFilterMode}
            stats={stats}
            onQuickMark={handleQuickMark}
            onSurpriseMe={handleSurpriseMe}
          />
        </div>

        {/* Surprise Me / All Complete Floating Card */}
        <SurpriseBanner
          pickedDay={surpriseDay}
          allComplete={isAllCompleteVisible}
          currency={settings.currency}
          onMarkPaid={handleMarkSurprisePaid}
          onPickAnother={handleSurpriseMe}
          onDismiss={() => {
            setSurpriseDay(null);
            setShowCompleteBanner(false);
          }}
        />

        {/* Active Calendar View */}
        <div
          className={`${hiddenWhileIntro} ${staggerClass}`}
          style={introState.staggering ? { animationDelay: '165ms' } : undefined}
        >
        {settings.viewMode === 'grid' ? (
          <section
            aria-label="365-day investment grid"
            className="rounded-2xl border border-zinc-950/[0.06] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:p-6 dark:border-white/[0.08] dark:bg-[#111113]"
          >
            {/* Subtle Micro-Legend & Last Paid info */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-[4px] border border-zinc-950/[0.1] bg-zinc-50 dark:border-white/[0.12] dark:bg-zinc-900"
                  />
                  <span>Unpaid</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-[4px] bg-[#059669]"
                  />
                  <span>Paid</span>
                </span>
                <span aria-hidden="true" className="hidden text-zinc-300 sm:inline dark:text-zinc-700">
                  ·
                </span>
                <span className="hidden sm:inline">
                  Day N = {formatCurrency(1, settings.currency).replace('1', 'N')}
                </span>
              </div>

              {latestPaidRecord && (
                <p className="tabular-nums">
                  Last paid: Day {latestPaidRecord.day} ·{' '}
                  {formatPaidDate(latestPaidRecord.paidAt, settings.currency)}
                </p>
              )}
            </div>

            {filteredDays.length === 0 ? (
              <div className="px-4 py-14 text-center">
                <p className="text-sm font-semibold text-[#09090B] dark:text-[#FAFAFA]">
                  {filterMode === 'paid'
                    ? 'No days marked paid yet'
                    : 'All 365 days completed'}
                </p>
                <p className="mt-1 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                  {filterMode === 'paid'
                    ? 'Tap any day in All or Unpaid to record your first investment.'
                    : 'Congratulations on finishing the entire 365-day challenge.'}
                </p>
                {filterMode === 'paid' && (
                  <button
                    type="button"
                    onClick={() => setFilterMode('all')}
                    className="mt-4 inline-flex h-9 items-center justify-center rounded-full bg-[#09090B] px-4 text-xs font-medium text-[#FAFAFA] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50 dark:bg-[#FAFAFA] dark:text-[#09090B]"
                  >
                    Show All 365 Days
                  </button>
                )}
              </div>
            ) : (
              <div
                data-testid="full-grid"
                className="grid grid-cols-5 gap-1.5 sm:grid-cols-8 sm:gap-2 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-[repeat(15,minmax(0,1fr))]"
              >
                {filteredDays.map((day) => (
                  <DayTile
                    key={day}
                    day={day}
                    entry={progress[day] ?? { paid: false, paidAt: null }}
                    currency={settings.currency}
                    isHighlighted={highlightedDay === day}
                    isPopping={poppingDay === day}
                    onToggle={applyDayToggle}
                  />
                ))}
              </div>
            )}
          </section>
        ) : (
          <section aria-label="Monthly investment calendar">
            <MonthlyView
              progress={progress}
              currency={settings.currency}
              filterMode={filterMode}
              highlightedDay={highlightedDay}
              poppingDay={poppingDay}
              onToggleDay={applyDayToggle}
            />
          </section>
        )}
        </div>

        {/* Quiet minimal footer note */}
        <p className="text-center text-[11px] text-[#71717A]/80 dark:text-[#A1A1AA]/70">
          Saved locally in this browser · Backup & reset options live in the{' '}
          <span className="font-medium text-[#09090B]/70 dark:text-[#FAFAFA]/70">⋯</span>{' '}
          menu above
        </p>
      </main>

      {/* Custom In-App Confirmation Modal */}
      <ConfirmModal
        open={isResetModalOpen}
        title="Reset all progress?"
        description={
          stats.paidDaysCount > 0
            ? `This will clear ${stats.paidDaysCount} paid ${
                stats.paidDaysCount === 1 ? 'day' : 'days'
              } (${formatCurrency(
                stats.totalInvested,
                settings.currency
              )}). Your currency, theme, and view settings will stay the same. Export a JSON backup first if you want to keep your history.`
            : 'There are currently no paid days recorded. Confirming will reset your saved progress back to empty.'
        }
        confirmLabel="Reset Progress"
        onConfirm={handleConfirmReset}
        onCancel={() => setIsResetModalOpen(false)}
      />

      {/* Frosted Glass Undo & Milestone Toast */}
      <Toast toast={toast} onUndo={handleUndo} onDismiss={dismissToast} />

      {/* Minimal Launch Intro Animation Overlay */}
      {introState.visible && (
        <LaunchIntro
          key={introState.instanceKey}
          currency={settings.currency}
          onRevealStart={handleIntroRevealStart}
          onComplete={handleIntroComplete}
        />
      )}
    </div>
  );
}

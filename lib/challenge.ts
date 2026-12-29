import type {
  BackupParseResult,
  BackupPayload,
  ChallengeSettings,
  CurrencyCode,
  CurrencyConfig,
  DayEntry,
  MonthDefinition,
  MonthStats,
  OverallStats,
  ProgressMap,
  QuickDayResult,
  ThemeMode,
  ViewMode,
} from '@/types/challenge';

export const TOTAL_DAYS = 365;
export const TOTAL_GOAL = (TOTAL_DAYS * (TOTAL_DAYS + 1)) / 2; // 66,795

export const PROGRESS_STORAGE_KEY = 'investment_challenge_365_progress_v1';
export const SETTINGS_STORAGE_KEY = 'investment_challenge_365_settings_v1';
export const BACKUP_FILENAME = '365-investment-challenge-backup.json';

export const DEFAULT_SETTINGS: ChallengeSettings = {
  currency: 'INR',
  theme: 'light',
  viewMode: 'grid',
};

export const CURRENCY_LIST: readonly CurrencyConfig[] = [
  { code: 'INR', symbol: '₹', label: 'INR', locale: 'en-IN' },
  { code: 'USD', symbol: '$', label: 'USD', locale: 'en-US' },
  { code: 'EUR', symbol: '€', label: 'EUR', locale: 'en-US' },
  { code: 'GBP', symbol: '£', label: 'GBP', locale: 'en-US' },
];

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: CURRENCY_LIST[0],
  USD: CURRENCY_LIST[1],
  EUR: CURRENCY_LIST[2],
  GBP: CURRENCY_LIST[3],
};

const VALID_CURRENCIES = new Set<string>(['INR', 'USD', 'EUR', 'GBP']);
const VALID_THEMES = new Set<string>(['light', 'dark']);
const VALID_VIEWS = new Set<string>(['grid', 'monthly']);

const RAW_MONTHS: ReadonlyArray<{ name: string; shortName: string; days: number }> = [
  { name: 'January', shortName: 'Jan', days: 31 },
  { name: 'February', shortName: 'Feb', days: 28 },
  { name: 'March', shortName: 'Mar', days: 31 },
  { name: 'April', shortName: 'Apr', days: 30 },
  { name: 'May', shortName: 'May', days: 31 },
  { name: 'June', shortName: 'Jun', days: 30 },
  { name: 'July', shortName: 'Jul', days: 31 },
  { name: 'August', shortName: 'Aug', days: 31 },
  { name: 'September', shortName: 'Sep', days: 30 },
  { name: 'October', shortName: 'Oct', days: 31 },
  { name: 'November', shortName: 'Nov', days: 30 },
  { name: 'December', shortName: 'Dec', days: 31 },
];

export const MONTHS: readonly MonthDefinition[] = (() => {
  let cursor = 1;
  return RAW_MONTHS.map((raw, index) => {
    const startDay = cursor;
    const endDay = cursor + raw.days - 1;
    const targetTotal = ((endDay - startDay + 1) * (startDay + endDay)) / 2;
    cursor = endDay + 1;
    return {
      index,
      name: raw.name,
      shortName: raw.shortName,
      startDay,
      endDay,
      dayCount: raw.days,
      targetTotal,
    };
  });
})();

export const ALL_DAYS: readonly number[] = Array.from(
  { length: TOTAL_DAYS },
  (_, i) => i + 1
);

export function createEmptyProgress(): ProgressMap {
  const map: ProgressMap = {};
  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    map[day] = { paid: false, paidAt: null };
  }
  return map;
}

export function formatNumber(value: number, currency: CurrencyCode): string {
  const config = CURRENCIES[currency] ?? CURRENCIES.INR;
  return new Intl.NumberFormat(config.locale, {
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const config = CURRENCIES[currency] ?? CURRENCIES.INR;
  return `${config.symbol}${formatNumber(amount, currency)}`;
}

export function formatPaidDate(isoString: string | null, currency: CurrencyCode): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatPaidDateTime(isoString: string | null, currency: CurrencyCode): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const locale = currency === 'INR' ? 'en-IN' : 'en-US';
  return new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function computeOverallStats(progress: ProgressMap): OverallStats {
  let totalInvested = 0;
  let paidDaysCount = 0;

  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    if (progress[day]?.paid) {
      totalInvested += day;
      paidDaysCount += 1;
    }
  }

  const remainingAmount = TOTAL_GOAL - totalInvested;
  const unpaidDaysCount = TOTAL_DAYS - paidDaysCount;
  const percentComplete = (paidDaysCount / TOTAL_DAYS) * 100;

  return {
    totalInvested,
    remainingAmount,
    paidDaysCount,
    unpaidDaysCount,
    percentComplete,
    isAllComplete: paidDaysCount === TOTAL_DAYS,
  };
}

export function computeMonthStats(
  progress: ProgressMap,
  month: MonthDefinition
): MonthStats {
  let paidCount = 0;
  let investedAmount = 0;

  for (let day = month.startDay; day <= month.endDay; day += 1) {
    if (progress[day]?.paid) {
      paidCount += 1;
      investedAmount += day;
    }
  }

  const remainingAmount = month.targetTotal - investedAmount;
  const percentComplete =
    month.dayCount > 0 ? (paidCount / month.dayCount) * 100 : 0;

  return {
    month,
    paidCount,
    investedAmount,
    remainingAmount,
    percentComplete,
  };
}

export interface NextMilestoneInfo {
  targetPercent: number;
  targetDays: number;
  daysRemaining: number;
  label: string;
}

const MILESTONE_THRESHOLDS: readonly number[] = [25, 50, 75, 100];

export function getNextMilestoneInfo(stats: OverallStats): NextMilestoneInfo {
  if (stats.isAllComplete) {
    return {
      targetPercent: 100,
      targetDays: TOTAL_DAYS,
      daysRemaining: 0,
      label: 'Completed',
    };
  }

  for (const pct of MILESTONE_THRESHOLDS) {
    const targetDays = Math.ceil((pct / 100) * TOTAL_DAYS);
    if (stats.paidDaysCount < targetDays) {
      const daysRemaining = targetDays - stats.paidDaysCount;
      return {
        targetPercent: pct,
        targetDays,
        daysRemaining,
        label: `${daysRemaining} ${daysRemaining === 1 ? 'day' : 'days'} to ${pct}%`,
      };
    }
  }

  return {
    targetPercent: 100,
    targetDays: TOTAL_DAYS,
    daysRemaining: 0,
    label: 'Completed',
  };
}

export interface MilestoneCrossed {
  kind: 'challenge' | 'month';
  label: string;
}

export function detectMilestoneCrossed(
  prevProgress: ProgressMap,
  nextProgress: ProgressMap,
  toggledDay: number
): MilestoneCrossed | null {
  const prevStats = computeOverallStats(prevProgress);
  const nextStats = computeOverallStats(nextProgress);

  if (nextStats.paidDaysCount <= prevStats.paidDaysCount) {
    return null;
  }

  for (let i = MILESTONE_THRESHOLDS.length - 1; i >= 0; i -= 1) {
    const pct = MILESTONE_THRESHOLDS[i];
    const targetDays = Math.ceil((pct / 100) * TOTAL_DAYS);
    if (prevStats.paidDaysCount < targetDays && nextStats.paidDaysCount >= targetDays) {
      return {
        kind: 'challenge',
        label:
          pct === 100
            ? '100% complete — all 365 days invested!'
            : `${pct}% milestone reached (${nextStats.paidDaysCount} / ${TOTAL_DAYS} days)`,
      };
    }
  }

  const month = MONTHS.find((m) => toggledDay >= m.startDay && toggledDay <= m.endDay);
  if (month) {
    const prevMonth = computeMonthStats(prevProgress, month);
    const nextMonth = computeMonthStats(nextProgress, month);
    if (prevMonth.paidCount < month.dayCount && nextMonth.paidCount === month.dayCount) {
      return {
        kind: 'month',
        label: `${month.name} complete — ${month.dayCount}/${month.dayCount} days paid`,
      };
    }
  }

  return null;
}

export function toggleDayInProgress(
  progress: ProgressMap,
  day: number,
  nowIso: string = new Date().toISOString()
): { next: ProgressMap; entry: DayEntry; previous: DayEntry } {
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) {
    throw new RangeError(`Day must be an integer between 1 and ${TOTAL_DAYS}`);
  }
  const previous: DayEntry = progress[day]
    ? { paid: Boolean(progress[day].paid), paidAt: progress[day].paidAt ?? null }
    : { paid: false, paidAt: null };
  const nextPaid = !previous.paid;
  const entry: DayEntry = {
    paid: nextPaid,
    paidAt: nextPaid ? nowIso : null,
  };
  return {
    next: {
      ...progress,
      [day]: entry,
    },
    entry,
    previous,
  };
}

export function setDayInProgress(
  progress: ProgressMap,
  day: number,
  entry: DayEntry
): ProgressMap {
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) {
    return progress;
  }
  return {
    ...progress,
    [day]: {
      paid: Boolean(entry.paid),
      paidAt: entry.paid ? entry.paidAt : null,
    },
  };
}

export function getUnpaidDays(progress: ProgressMap): number[] {
  const unpaid: number[] = [];
  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    if (!progress[day]?.paid) {
      unpaid.push(day);
    }
  }
  return unpaid;
}

export function pickRandomUnpaidDay(
  progress: ProgressMap,
  excludeDay?: number | null,
  rng: () => number = Math.random
): number | null {
  const unpaid = getUnpaidDays(progress);
  if (unpaid.length === 0) return null;
  if (unpaid.length === 1) return unpaid[0];

  const candidates =
    typeof excludeDay === 'number'
      ? unpaid.filter((d) => d !== excludeDay)
      : unpaid;
  const pool = candidates.length > 0 ? candidates : unpaid;
  const index = Math.min(pool.length - 1, Math.max(0, Math.floor(rng() * pool.length)));
  return pool[index];
}

export function parseQuickDayInput(raw: string): QuickDayResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter a day number from 1 to 365.' };
  }
  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, error: 'Enter a whole number between 1 and 365.' };
  }
  const day = Number(trimmed);
  if (!Number.isInteger(day) || day < 1 || day > TOTAL_DAYS) {
    return { ok: false, error: 'Day must be between 1 and 365.' };
  }
  return { ok: true, day };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidIsoOrNull(value: unknown): value is string | null {
  if (value === null) return true;
  if (typeof value !== 'string') return false;
  if (value.trim().length === 0) return false;
  return !Number.isNaN(Date.parse(value));
}

export function normalizeProgress(raw: unknown): ProgressMap {
  const clean = createEmptyProgress();
  if (!isPlainObject(raw)) return clean;

  for (let day = 1; day <= TOTAL_DAYS; day += 1) {
    const entry = raw[String(day)];
    if (!isPlainObject(entry)) continue;
    const paid = entry.paid === true;
    const paidAt =
      paid && isValidIsoOrNull(entry.paidAt) && typeof entry.paidAt === 'string'
        ? entry.paidAt
        : null;
    clean[day] = { paid, paidAt };
  }
  return clean;
}

export function normalizeSettings(raw: unknown): ChallengeSettings {
  if (!isPlainObject(raw)) return { ...DEFAULT_SETTINGS };
  const currency =
    typeof raw.currency === 'string' && VALID_CURRENCIES.has(raw.currency)
      ? (raw.currency as CurrencyCode)
      : DEFAULT_SETTINGS.currency;
  const theme =
    typeof raw.theme === 'string' && VALID_THEMES.has(raw.theme)
      ? (raw.theme as ThemeMode)
      : DEFAULT_SETTINGS.theme;
  const viewMode =
    typeof raw.viewMode === 'string' && VALID_VIEWS.has(raw.viewMode)
      ? (raw.viewMode as ViewMode)
      : DEFAULT_SETTINGS.viewMode;

  return { currency, theme, viewMode };
}

export function createBackupPayload(
  progress: ProgressMap,
  settings: ChallengeSettings,
  exportedAt: string = new Date().toISOString()
): BackupPayload {
  return {
    version: 1,
    exportedAt,
    progress: normalizeProgress(progress),
    settings: normalizeSettings(settings),
  };
}

export function validateAndParseBackup(rawJson: string): BackupParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON file. Please select a valid backup export.',
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      ok: false,
      error: 'Backup file format is invalid. Expected a JSON object.',
    };
  }

  if (!isPlainObject(parsed.progress)) {
    return {
      ok: false,
      error: 'Backup file is missing a valid "progress" map.',
    };
  }

  const progressKeys = Object.keys(parsed.progress);
  for (const key of progressKeys) {
    if (!/^\d+$/.test(key)) {
      return {
        ok: false,
        error: `Invalid day key "${key}" found in backup progress data.`,
      };
    }
    const dayNum = Number(key);
    if (!Number.isInteger(dayNum) || dayNum < 1 || dayNum > TOTAL_DAYS) {
      return {
        ok: false,
        error: `Day "${key}" is out of range (must be 1 to ${TOTAL_DAYS}).`,
      };
    }
    const entry = parsed.progress[key];
    if (!isPlainObject(entry)) {
      return {
        ok: false,
        error: `Invalid record for Day ${dayNum}. Expected an object with "paid" and "paidAt".`,
      };
    }
    if (typeof entry.paid !== 'boolean') {
      return {
        ok: false,
        error: `Invalid "paid" status for Day ${dayNum}. Expected true or false.`,
      };
    }
    if (entry.paidAt !== undefined && !isValidIsoOrNull(entry.paidAt)) {
      return {
        ok: false,
        error: `Invalid timestamp for Day ${dayNum}. Expected an ISO date string or null.`,
      };
    }
  }

  let settings: ChallengeSettings = { ...DEFAULT_SETTINGS };
  if (parsed.settings !== undefined) {
    if (!isPlainObject(parsed.settings)) {
      return {
        ok: false,
        error: 'Backup "settings" field must be an object.',
      };
    }
    if (
      parsed.settings.currency !== undefined &&
      (typeof parsed.settings.currency !== 'string' ||
        !VALID_CURRENCIES.has(parsed.settings.currency))
    ) {
      return {
        ok: false,
        error: 'Backup contains an unsupported currency setting.',
      };
    }
    if (
      parsed.settings.theme !== undefined &&
      (typeof parsed.settings.theme !== 'string' ||
        !VALID_THEMES.has(parsed.settings.theme))
    ) {
      return {
        ok: false,
        error: 'Backup contains an invalid theme setting.',
      };
    }
    if (
      parsed.settings.viewMode !== undefined &&
      (typeof parsed.settings.viewMode !== 'string' ||
        !VALID_VIEWS.has(parsed.settings.viewMode))
    ) {
      return {
        ok: false,
        error: 'Backup contains an invalid view mode setting.',
      };
    }
    settings = normalizeSettings(parsed.settings);
  }

  const normalizedProgress = normalizeProgress(parsed.progress);
  const { paidDaysCount } = computeOverallStats(normalizedProgress);

  const exportedAt =
    typeof parsed.exportedAt === 'string' && !Number.isNaN(Date.parse(parsed.exportedAt))
      ? parsed.exportedAt
      : new Date().toISOString();

  return {
    ok: true,
    paidCount: paidDaysCount,
    data: {
      version: 1,
      exportedAt,
      progress: normalizedProgress,
      settings,
    },
  };
}

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export type ThemeMode = 'light' | 'dark';

export type ViewMode = 'grid' | 'monthly';

export type FilterMode = 'all' | 'unpaid' | 'paid';

export interface DayEntry {
  paid: boolean;
  paidAt: string | null;
}

export type ProgressMap = Record<number, DayEntry>;

export interface ChallengeSettings {
  currency: CurrencyCode;
  theme: ThemeMode;
  viewMode: ViewMode;
}

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  locale: string;
}

export interface MonthDefinition {
  index: number;
  name: string;
  shortName: string;
  startDay: number;
  endDay: number;
  dayCount: number;
  targetTotal: number;
}

export interface MonthStats {
  month: MonthDefinition;
  paidCount: number;
  investedAmount: number;
  remainingAmount: number;
  percentComplete: number;
}

export interface OverallStats {
  totalInvested: number;
  remainingAmount: number;
  paidDaysCount: number;
  unpaidDaysCount: number;
  percentComplete: number;
  isAllComplete: boolean;
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  progress: ProgressMap;
  settings: ChallengeSettings;
}

export type BackupParseResult =
  | { ok: true; data: BackupPayload; paidCount: number }
  | { ok: false; error: string };

export type QuickDayResult =
  | { ok: true; day: number }
  | { ok: false; error: string };

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS,
  MONTHS,
  TOTAL_DAYS,
  TOTAL_GOAL,
  computeMonthStats,
  computeOverallStats,
  createBackupPayload,
  createEmptyProgress,
  detectMilestoneCrossed,
  formatCurrency,
  getNextMilestoneInfo,
  parseQuickDayInput,
  pickRandomUnpaidDay,
  toggleDayInProgress,
  validateAndParseBackup,
} from './challenge';

test('total days and goal match triangular sum formula', () => {
  assert.equal(TOTAL_DAYS, 365);
  assert.equal(TOTAL_GOAL, 66795);
});

test('12 months partition days 1 through 365 cleanly and sum to 66,795', () => {
  assert.equal(MONTHS.length, 12);
  assert.equal(MONTHS[0].startDay, 1);
  assert.equal(MONTHS[0].endDay, 31);
  assert.equal(MONTHS[0].targetTotal, 496);
  assert.equal(MONTHS[1].startDay, 32);
  assert.equal(MONTHS[1].endDay, 59);
  assert.equal(MONTHS[1].dayCount, 28);
  assert.equal(MONTHS[11].startDay, 335);
  assert.equal(MONTHS[11].endDay, 365);

  const daySum = MONTHS.reduce((acc, m) => acc + m.dayCount, 0);
  const targetSum = MONTHS.reduce((acc, m) => acc + m.targetTotal, 0);
  assert.equal(daySum, 365);
  assert.equal(targetSum, TOTAL_GOAL);
});

test('currency formatting applies en-IN for INR and standard grouping for others', () => {
  assert.equal(formatCurrency(66795, 'INR'), '₹66,795');
  assert.equal(formatCurrency(100000, 'INR'), '₹1,00,000');
  assert.equal(formatCurrency(66795, 'USD'), '$66,795');
  assert.equal(formatCurrency(66795, 'EUR'), '€66,795');
  assert.equal(formatCurrency(66795, 'GBP'), '£66,795');
});

test('toggleDayInProgress sets and clears paidAt timestamp accurately', () => {
  const initial = createEmptyProgress();
  const stamp = '2026-12-28T10:00:00.000Z';

  const paidResult = toggleDayInProgress(initial, 365, stamp);
  assert.equal(paidResult.next[365].paid, true);
  assert.equal(paidResult.next[365].paidAt, stamp);

  const stats = computeOverallStats(paidResult.next);
  assert.equal(stats.totalInvested, 365);
  assert.equal(stats.remainingAmount, 66795 - 365);
  assert.equal(stats.paidDaysCount, 1);
  assert.equal(stats.unpaidDaysCount, 364);

  const unpaidResult = toggleDayInProgress(paidResult.next, 365, stamp);
  assert.equal(unpaidResult.next[365].paid, false);
  assert.equal(unpaidResult.next[365].paidAt, null);
});

test('computeMonthStats tracks monthly progress accurately', () => {
  let progress = createEmptyProgress();
  progress = toggleDayInProgress(progress, 1, '2026-01-01T00:00:00.000Z').next;
  progress = toggleDayInProgress(progress, 31, '2026-01-31T00:00:00.000Z').next;
  progress = toggleDayInProgress(progress, 32, '2026-02-01T00:00:00.000Z').next;

  const jan = computeMonthStats(progress, MONTHS[0]);
  assert.equal(jan.paidCount, 2);
  assert.equal(jan.investedAmount, 32);
  assert.equal(jan.remainingAmount, 496 - 32);

  const feb = computeMonthStats(progress, MONTHS[1]);
  assert.equal(feb.paidCount, 1);
  assert.equal(feb.investedAmount, 32);
});

test('parseQuickDayInput validates integers from 1 to 365 strictly', () => {
  assert.deepEqual(parseQuickDayInput('1'), { ok: true, day: 1 });
  assert.deepEqual(parseQuickDayInput(' 365 '), { ok: true, day: 365 });
  assert.equal(parseQuickDayInput('').ok, false);
  assert.equal(parseQuickDayInput('0').ok, false);
  assert.equal(parseQuickDayInput('366').ok, false);
  assert.equal(parseQuickDayInput('-5').ok, false);
  assert.equal(parseQuickDayInput('12.5').ok, false);
  assert.equal(parseQuickDayInput('abc').ok, false);
});

test('pickRandomUnpaidDay skips paid days, excludes previous pick when possible, and returns null when complete', () => {
  const progress = createEmptyProgress();
  for (let d = 1; d <= 363; d += 1) {
    progress[d] = { paid: true, paidAt: '2026-01-01T00:00:00.000Z' };
  }
  const picked = pickRandomUnpaidDay(progress, 364, () => 0);
  assert.equal(picked, 365);

  progress[364] = { paid: true, paidAt: '2026-01-01T00:00:00.000Z' };
  progress[365] = { paid: true, paidAt: '2026-01-01T00:00:00.000Z' };
  assert.equal(pickRandomUnpaidDay(progress), null);
});

test('validateAndParseBackup accepts valid exports and rejects malformed payloads', () => {
  let progress = createEmptyProgress();
  progress = toggleDayInProgress(progress, 42, '2026-06-01T08:30:00.000Z').next;
  const payload = createBackupPayload(progress, {
    ...DEFAULT_SETTINGS,
    currency: 'USD',
    theme: 'dark',
  });

  const parsed = validateAndParseBackup(JSON.stringify(payload));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.paidCount, 1);
    assert.equal(parsed.data.progress[42].paid, true);
    assert.equal(parsed.data.settings.currency, 'USD');
    assert.equal(parsed.data.settings.theme, 'dark');
  }

  assert.equal(validateAndParseBackup('not-json').ok, false);
  assert.equal(validateAndParseBackup('[]').ok, false);
  assert.equal(validateAndParseBackup('{}').ok, false);
  assert.equal(
    validateAndParseBackup(JSON.stringify({ progress: { 366: { paid: true, paidAt: null } } }))
      .ok,
    false
  );
  assert.equal(
    validateAndParseBackup(JSON.stringify({ progress: { 1: { paid: 'yes', paidAt: null } } }))
      .ok,
    false
  );
  assert.equal(
    validateAndParseBackup(
      JSON.stringify({ progress: { 1: { paid: true, paidAt: 'invalid-date' } } })
    ).ok,
    false
  );
  assert.equal(
    validateAndParseBackup(
      JSON.stringify({ progress: {}, settings: { currency: 'JPY' } })
    ).ok,
    false
  );
});

test('getNextMilestoneInfo reports next milestone threshold and Completed state', () => {
  const empty = createEmptyProgress();
  const m0 = getNextMilestoneInfo(computeOverallStats(empty));
  assert.equal(m0.targetPercent, 25);
  assert.equal(m0.targetDays, 92);
  assert.equal(m0.label, '92 days to 25%');

  const full = createEmptyProgress();
  for (let d = 1; d <= TOTAL_DAYS; d += 1) {
    full[d] = { paid: true, paidAt: '2026-12-28T00:00:00.000Z' };
  }
  const mFull = getNextMilestoneInfo(computeOverallStats(full));
  assert.equal(mFull.label, 'Completed');
  assert.equal(mFull.daysRemaining, 0);
});

test('detectMilestoneCrossed triggers on 25/50/75/100% and full month completion', () => {
  const almostJan = createEmptyProgress();
  for (let d = 1; d <= 30; d += 1) {
    almostJan[d] = { paid: true, paidAt: '2026-01-01T00:00:00.000Z' };
  }
  const fullJan = toggleDayInProgress(almostJan, 31, '2026-01-31T00:00:00.000Z').next;
  const janEvent = detectMilestoneCrossed(almostJan, fullJan, 31);
  assert.equal(janEvent?.kind, 'month');

  const almost25 = createEmptyProgress();
  for (let d = 1; d <= 91; d += 1) {
    almost25[d] = { paid: true, paidAt: '2026-04-01T00:00:00.000Z' };
  }
  const at25 = toggleDayInProgress(almost25, 92, '2026-04-02T00:00:00.000Z').next;
  const pctEvent = detectMilestoneCrossed(almost25, at25, 92);
  assert.equal(pctEvent?.kind, 'challenge');
  assert.ok(pctEvent?.label.includes('25%'));

  // Unpaying does not trigger celebration
  assert.equal(detectMilestoneCrossed(at25, almost25, 92), null);
});


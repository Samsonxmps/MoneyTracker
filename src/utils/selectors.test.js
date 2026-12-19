import { describe, expect, it } from 'vitest';
import {
  selectAvailableBalance,
  selectCategoryBreakdown,
  selectDailySpending,
  selectFilteredExpenses,
  selectSavingsLedger,
  selectSummaryStats,
  selectTotalSavingsBalance,
} from './selectors';
import { formatCurrency, formatDate } from './formatters';

const sampleState = {
  settings: {
    openingBalance: 10000,
    currency: '₹',
  },
  categories: [
    { id: 'food', name: 'Food', color: '#f59e0b' },
    { id: 'bills', name: 'Bills', color: '#ef4444' },
    { id: 'custom-travel', name: 'Travel', color: '#10b981' },
  ],
  income: [
    { id: 'i1', amount: 50000, source: 'Salary', date: '2026-11-01' },
    { id: 'i2', amount: 5000, source: 'Freelance', date: '2026-10-15' },
  ],
  savings: [
    { id: 's0', type: 'add', amount: 3000, date: '2026-10-20', note: 'Oct saving', createdAt: 1 },
    { id: 's1', type: 'add', amount: 8000, date: '2026-11-05', note: 'Emergency Fund', createdAt: 2 },
    { id: 's2', type: 'withdraw', amount: 2000, date: '2026-11-18', note: 'Repair', createdAt: 3 },
  ],
  expenses: [
    { id: 'e1', title: 'Groceries', amount: 2450.5, category: 'food', date: '2026-11-10', notes: '', createdAt: 1 },
    { id: 'e2', title: 'Electricity', amount: 1800, category: 'bills', date: '2026-11-12', notes: 'Nov bill', createdAt: 2 },
    { id: 'e3', title: 'Dinner', amount: 950, category: 'food', date: '2026-11-12', notes: '', createdAt: 3 },
    { id: 'e4', title: 'Flight', amount: 4500, category: 'custom-travel', date: '2026-10-20', notes: '', createdAt: 4 },
  ],
};

describe('MyMoney Single Source of Truth Selectors', () => {
  it('produces identical totals, category sums, and daily sums for Dashboard 1 and Report Generator when nothing is excluded', () => {
    const novFilter = { mode: 'month', month: '2026-11' };

    // Dashboard 1 calls
    const dash1Expenses = selectFilteredExpenses(sampleState, novFilter);
    const dash1Stats = selectSummaryStats(sampleState, novFilter);
    const dash1Breakdown = selectCategoryBreakdown(dash1Expenses, sampleState.categories);
    const dash1Daily = selectDailySpending(dash1Expenses, false);

    // Dashboard 2 / Report Generator calls (same month, empty exclusion set)
    const emptyExclusions = new Set();
    const reportExpenses = selectFilteredExpenses(sampleState, novFilter, emptyExclusions);
    const reportStats = selectSummaryStats(sampleState, novFilter, emptyExclusions);
    const reportBreakdown = selectCategoryBreakdown(reportExpenses, sampleState.categories);
    const reportDaily = selectDailySpending(reportExpenses, false);

    expect(reportStats).toEqual(dash1Stats);
    expect(reportExpenses).toEqual(dash1Expenses);
    expect(reportBreakdown).toEqual(dash1Breakdown);
    expect(reportDaily).toEqual(dash1Daily);

    // Exact math checks for November 2026
    expect(reportStats.totalExpenses).toBe(5200.5); // 2450.5 + 1800 + 950
    expect(reportStats.totalIncome).toBe(50000);
    expect(reportStats.totalSavings).toBe(6000); // 8000 added - 2000 withdrawn in Nov
    expect(reportStats.totalSavingsBalance).toBe(9000); // 3000 + 8000 - 2000 all-time
    expect(reportStats.expenseCount).toBe(3);
    expect(reportStats.excludedCount).toBe(0);
  });

  it('computes Available Balance and running Savings Ledger across additions and withdrawals', () => {
    // Total Savings Balance = 3000 + 8000 - 2000 = 9000
    expect(selectTotalSavingsBalance(sampleState)).toBe(9000);

    // Available Balance = 10000 + (50000 + 5000) - (2450.5 + 1800 + 950 + 4500) - 9000 = 46299.5
    expect(selectAvailableBalance(sampleState)).toBe(46299.5);

    // Ledger sorted newest-first with chronological running balance
    const ledger = selectSavingsLedger(sampleState);
    expect(ledger.map((e) => ({ id: e.id, runningBalance: e.runningBalance }))).toEqual([
      { id: 's2', runningBalance: 9000 },
      { id: 's1', runningBalance: 11000 },
      { id: 's0', runningBalance: 3000 },
    ]);
  });

  it('recalculates report totals and drops empty categories on exclusion without affecting Available Balance or Savings', () => {
    const novFilter = { mode: 'month', month: '2026-11' };
    const excluded = new Set(['e2']); // Exclude Electricity (1800, Bills)

    const reportExpenses = selectFilteredExpenses(sampleState, novFilter, excluded);
    const reportStats = selectSummaryStats(sampleState, novFilter, excluded);
    const reportBreakdown = selectCategoryBreakdown(reportExpenses, sampleState.categories);

    expect(reportStats.totalExpenses).toBe(3400.5); // 2450.5 + 950
    expect(reportStats.expenseCount).toBe(2);
    expect(reportStats.excludedCount).toBe(1);
    expect(reportStats.excludedAmount).toBe(1800);

    // Real live balances remain unaffected by report exclusions
    expect(reportStats.availableBalance).toBe(46299.5);
    expect(reportStats.totalSavings).toBe(6000);

    // Bills category had only e2, so it disappears from breakdown automatically
    expect(reportBreakdown).toHaveLength(1);
    expect(reportBreakdown[0].id).toBe('food');
  });

  it('formats Indian currency and AED with proper grouping and 2 decimals, and dates as "27 Nov 2026"', () => {
    expect(formatCurrency(123456.5, '₹')).toBe('₹1,23,456.50');
    expect(formatCurrency(100000, '₹')).toBe('₹1,00,000.00');
    expect(formatCurrency(1250.5, 'AED')).toBe('AED 1,250.50');
    expect(formatCurrency(100000, 'AED')).toBe('AED 100,000.00');
    expect(formatCurrency(-250, 'AED')).toBe('-AED 250.00');
    expect(formatDate('2026-11-27')).toBe('27 Nov 2026');
  });
});

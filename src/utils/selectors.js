/**
 * Shared selector functions for MyMoney (Single Source of Truth).
 * Both Dashboard 1 (Tracker), Savings Page, and Dashboard 2 (Report Generator + PDF)
 * call these exact functions so every total, balance, category sum, and daily sum matches.
 */

/**
 * Filter a list of dated entries ({ date: 'YYYY-MM-DD', ... }) by month or custom date range.
 */
export function filterByDateRange(items, filter) {
  if (!Array.isArray(items)) return [];
  if (!filter || filter.mode === 'all') return items;

  if (filter.mode === 'month' && filter.month) {
    return items.filter((item) => item.date && item.date.startsWith(filter.month));
  }

  if (filter.mode === 'range') {
    const { startDate, endDate } = filter;
    return items.filter((item) => {
      if (!item.date) return false;
      if (startDate && item.date < startDate) return false;
      if (endDate && item.date > endDate) return false;
      return true;
    });
  }

  return items;
}

/**
 * Return filtered expenses sorted newest-first (by date desc, then createdAt desc).
 * Optionally excludes individual expense IDs (used by Report Generator).
 */
export function selectFilteredExpenses(state, filter, excludedExpenseIds = null) {
  let list = filterByDateRange(state.expenses, filter);
  if (excludedExpenseIds) {
    const excluded =
      excludedExpenseIds instanceof Set ? excludedExpenseIds : new Set(excludedExpenseIds);
    if (excluded.size > 0) {
      list = list.filter((exp) => !excluded.has(exp.id));
    }
  }
  return [...list].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
}

/**
 * Return filtered income entries sorted newest-first.
 */
export function selectFilteredIncome(state, filter) {
  const list = filterByDateRange(state.income, filter);
  return [...list].sort((a, b) => b.date.localeCompare(a.date));
}

/**
 * Signed delta for a savings transfer entry:
 * 'add' => +amount, 'withdraw' => -amount.
 */
export function getSavingsSignedAmount(entry) {
  const amt = Number(entry?.amount) || 0;
  return entry?.type === 'withdraw' ? -amt : amt;
}

/**
 * All-time running Total Savings Balance:
 * total added to savings - total withdrawn from savings.
 */
export function selectTotalSavingsBalance(state) {
  return (state.savings || []).reduce((sum, item) => sum + getSavingsSignedAmount(item), 0);
}

/**
 * Net savings for the selected month/range (added - withdrawn).
 */
export function selectNetSavingsForFilter(state, filter) {
  const filtered = filterByDateRange(state.savings, filter);
  return filtered.reduce((sum, item) => sum + getSavingsSignedAmount(item), 0);
}

/**
 * Return savings history ledger with running savings balance after each entry.
 * Running balance is always computed chronologically across all-time entries,
 * then filtered by `filter` (if given) and sorted newest-first for display.
 */
export function selectSavingsLedger(state, filter = null) {
  const chronological = [...(state.savings || [])].sort((a, b) => {
    if (a.date !== b.date) return a.date.localeCompare(b.date);
    return (a.createdAt || 0) - (b.createdAt || 0);
  });

  let running = 0;
  const withRunning = chronological.map((entry) => {
    const type = entry.type === 'withdraw' ? 'withdraw' : 'add';
    running += getSavingsSignedAmount(entry);
    return {
      ...entry,
      type,
      runningBalance: running,
    };
  });

  const filtered = filter ? filterByDateRange(withRunning, filter) : withRunning;
  return [...filtered].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
}

/**
 * Return filtered savings entries sorted newest-first (with runningBalance).
 */
export function selectFilteredSavings(state, filter) {
  return selectSavingsLedger(state, filter);
}

/**
 * Calculate live Available Balance across the store:
 * Available Balance = openingBalance + totalIncome - totalExpenses - (total added to savings - total withdrawn from savings)
 */
export function selectAvailableBalance(state) {
  const opening = Number(state.settings?.openingBalance) || 0;
  const allIncome = state.income.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const allExpenses = state.expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const netSavings = selectTotalSavingsBalance(state);
  return opening + allIncome - allExpenses - netSavings;
}

/**
 * Compute all summary stat card values for a given period filter.
 * When `excludedExpenseIds` is provided (Report Generator), `totalExpenses` reflects
 * only included expenses while `availableBalance` and `totalSavings` / `totalSavingsBalance`
 * always reflect the real live values from the main store.
 */
export function selectSummaryStats(state, filter, excludedExpenseIds = null) {
  const allPeriodExpenses = selectFilteredExpenses(state, filter, null);
  const includedExpenses = excludedExpenseIds
    ? selectFilteredExpenses(state, filter, excludedExpenseIds)
    : allPeriodExpenses;

  const income = selectFilteredIncome(state, filter);
  const savings = selectFilteredSavings(state, filter);

  const totalExpenses = includedExpenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const allPeriodExpensesTotal = allPeriodExpenses.reduce(
    (sum, e) => sum + (Number(e.amount) || 0),
    0
  );
  const totalIncome = income.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
  const totalSavings = selectNetSavingsForFilter(state, filter);
  const totalSavingsBalance = selectTotalSavingsBalance(state);
  const availableBalance = selectAvailableBalance(state);

  return {
    totalExpenses,
    totalIncome,
    totalSavings,
    totalSavingsBalance,
    availableBalance,
    expenseCount: includedExpenses.length,
    incomeCount: income.length,
    savingsCount: savings.length,
    excludedCount: allPeriodExpenses.length - includedExpenses.length,
    excludedAmount: allPeriodExpensesTotal - totalExpenses,
  };
}

/**
 * Compute spending breakdown by category for a list of filtered expenses.
 * Returns categories with spending > 0 sorted by amount descending.
 */
export function selectCategoryBreakdown(expenses, categories) {
  const total = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const sums = new Map();

  for (const exp of expenses) {
    const prev = sums.get(exp.category) || { amount: 0, count: 0 };
    sums.set(exp.category, {
      amount: prev.amount + (Number(exp.amount) || 0),
      count: prev.count + 1,
    });
  }

  const breakdown = [];
  for (const [catId, data] of sums.entries()) {
    const cat = catMap.get(catId) || {
      id: catId,
      name: 'Uncategorized',
      color: '#64748b',
    };
    const percentage = total > 0 ? (data.amount / total) * 100 : 0;
    breakdown.push({
      id: cat.id,
      name: cat.name,
      color: cat.color,
      amount: data.amount,
      count: data.count,
      percentage,
    });
  }

  return breakdown.sort((a, b) => b.amount - a.amount);
}

/**
 * Compute daily spending sums for days that have spending, sorted chronologically.
 * Labels are formatted as "Day 10", "Day 12" (or "10 Nov" when spanning multiple months).
 */
export function selectDailySpending(expenses, isMultiMonth = false) {
  const byDate = new Map();
  for (const exp of expenses) {
    if (!exp.date) continue;
    byDate.set(exp.date, (byDate.get(exp.date) || 0) + (Number(exp.amount) || 0));
  }

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => {
      const [, m, d] = date.split('-');
      const dayNum = parseInt(d, 10);
      const monthIdx = parseInt(m, 10) - 1;
      const label = isMultiMonth
        ? `${dayNum} ${monthNames[monthIdx] || ''}`.trim()
        : `Day ${dayNum}`;
      return {
        date,
        label,
        amount,
      };
    });
}

/**
 * Collect all unique YYYY-MM month keys from expenses, income, and savings,
 * always including the current month, sorted newest first.
 */
export function selectAvailableMonths(state, currentMonthKey) {
  const months = new Set([currentMonthKey]);
  for (const e of state.expenses) if (e.date) months.add(e.date.slice(0, 7));
  for (const i of state.income) if (i.date) months.add(i.date.slice(0, 7));
  for (const s of state.savings) if (s.date) months.add(s.date.slice(0, 7));
  return Array.from(months).sort((a, b) => b.localeCompare(a));
}

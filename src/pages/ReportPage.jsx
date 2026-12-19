import React, { useMemo, useRef, useState } from 'react';
import {
  Calendar,
  Download,
  FileText,
  Loader2,
  Search,
} from 'lucide-react';
import { useMoney } from '../store/MoneyContext';
import {
  formatCurrency,
  formatDate,
  formatMonthYear,
  formatPeriodLabel,
  getCurrentMonthKey,
  getTodayISO,
} from '../utils/formatters';
import {
  selectAvailableMonths,
  selectCategoryBreakdown,
  selectDailySpending,
  selectFilteredExpenses,
  selectFilteredIncome,
  selectFilteredSavings,
  selectSummaryStats,
} from '../utils/selectors';
import { THEME } from '../utils/theme';
import StatCards from '../components/StatCards';
import { CategoryDonutChart, DailyTrendBarChart } from '../components/SpendingCharts';
import CategoryPill from '../components/CategoryPill';
import { exportReportToPDF } from '../utils/pdfExport';

const DEFAULT_SECTIONS = {
  summary: true,
  donut: true,
  dailyTrend: true,
  breakdown: true,
  expensesTable: true,
  savingsHistory: true,
  incomeList: true,
};

const SECTION_LABELS = [
  { key: 'summary', label: 'Summary stat cards (Total Expenses, Income, Savings, Available Balance)' },
  { key: 'donut', label: 'Spending by Category (donut chart)' },
  { key: 'dailyTrend', label: 'Daily Spending Trend (bar chart)' },
  { key: 'breakdown', label: 'Category Breakdown (progress bars)' },
  { key: 'expensesTable', label: 'All Expenses table' },
  { key: 'savingsHistory', label: 'Savings history' },
  { key: 'incomeList', label: 'Income list' },
];

/**
 * Dashboard 2: Report Generator
 * Uses the exact same central store, shared selectors, and pastel fintech design system.
 */
export default function ReportPage({ selectedMonth, onMonthChange }) {
  const { state } = useMoney();
  const currency = state.settings.currency;
  const currentMonth = getCurrentMonthKey();
  const todayISO = getTodayISO();
  const reportRef = useRef(null);

  const [filterMode, setFilterMode] = useState('month'); // 'month' | 'range'
  const [startDate, setStartDate] = useState(`${selectedMonth}-01`);
  const [endDate, setEndDate] = useState(todayISO);
  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [excludedIds, setExcludedIds] = useState(() => new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  const availableMonths = useMemo(
    () => selectAvailableMonths(state, currentMonth),
    [state, currentMonth]
  );

  const filter = useMemo(() => {
    if (filterMode === 'month') {
      return { mode: 'month', month: selectedMonth };
    }
    return { mode: 'range', startDate, endDate };
  }, [filterMode, selectedMonth, startDate, endDate]);

  const isMultiMonth = useMemo(() => {
    if (filterMode === 'month') return false;
    if (!startDate || !endDate) return false;
    return startDate.slice(0, 7) !== endDate.slice(0, 7);
  }, [filterMode, startDate, endDate]);

  const catMap = useMemo(
    () => new Map(state.categories.map((c) => [c.id, c])),
    [state.categories]
  );

  const allPeriodExpenses = useMemo(
    () => selectFilteredExpenses(state, filter, null),
    [state, filter]
  );

  const searchableExpenses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allPeriodExpenses;
    return allPeriodExpenses.filter((exp) => {
      const catName = catMap.get(exp.category)?.name?.toLowerCase() || '';
      return (
        exp.title.toLowerCase().includes(q) ||
        catName.includes(q) ||
        (exp.notes || '').toLowerCase().includes(q)
      );
    });
  }, [allPeriodExpenses, searchQuery, catMap]);

  const expenses = useMemo(
    () => selectFilteredExpenses(state, filter, excludedIds),
    [state, filter, excludedIds]
  );
  const incomeEntries = useMemo(() => selectFilteredIncome(state, filter), [state, filter]);
  const savingsEntries = useMemo(() => selectFilteredSavings(state, filter), [state, filter]);
  const stats = useMemo(
    () => selectSummaryStats(state, filter, excludedIds),
    [state, filter, excludedIds]
  );
  const breakdown = useMemo(
    () => selectCategoryBreakdown(expenses, state.categories),
    [expenses, state.categories]
  );
  const dailySpending = useMemo(
    () => selectDailySpending(expenses, isMultiMonth),
    [expenses, isMultiMonth]
  );

  const periodTitle = formatPeriodLabel(filter);

  const toggleSection = (key) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleExcludeExpense = (id) => {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleExcludeAll = () => {
    setExcludedIds((prev) => {
      const next = new Set(prev);
      for (const exp of searchableExpenses) {
        next.add(exp.id);
      }
      return next;
    });
  };

  const handleClearExclusions = () => {
    if (!searchQuery.trim()) {
      setExcludedIds(new Set());
      return;
    }
    setExcludedIds((prev) => {
      const next = new Set(prev);
      for (const exp of searchableExpenses) {
        next.delete(exp.id);
      }
      return next;
    });
  };

  const handleDownloadPDF = async () => {
    setExporting(true);
    setExportError('');
    try {
      const safeName = periodTitle.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
      await exportReportToPDF(reportRef.current, `MyMoney-Expense-Report-${safeName}.pdf`);
    } catch (err) {
      setExportError(err?.message || 'Failed to export PDF.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuration Controls */}
      <div className="mm-card overflow-hidden">
        <div className="mm-card-header flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-bold text-[#253141] flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#6355B5]" />
              Report Generator
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Exclude individual items or toggle sections. Live preview matches your exported PDF 1:1.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={exporting}
            className="mm-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {exporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Generating PDF...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" /> Download PDF
              </>
            )}
          </button>
        </div>

        <div className="p-5 space-y-5">
          {exportError && (
            <p className="rounded-[10px] border border-[#FECDD3] bg-[#FFF5F6] px-3 py-2 text-xs font-medium text-[#BE123C]">
              {exportError}
            </p>
          )}

          {/* Date Filter Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] p-1">
              <button
                type="button"
                onClick={() => {
                  setFilterMode('month');
                  setExcludedIds(new Set());
                }}
                className={`rounded-[10px] px-3 py-1.5 text-xs font-semibold transition duration-150 ${
                  filterMode === 'month'
                    ? 'bg-[#EFEBFD] text-[#6355B5]'
                    : 'text-[#64748B] hover:text-[#253141]'
                }`}
              >
                By Month
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterMode('range');
                  setExcludedIds(new Set());
                }}
                className={`rounded-[10px] px-3 py-1.5 text-xs font-semibold transition duration-150 ${
                  filterMode === 'range'
                    ? 'bg-[#EFEBFD] text-[#6355B5]'
                    : 'text-[#64748B] hover:text-[#253141]'
                }`}
              >
                Custom Date Range
              </button>
            </div>

            {filterMode === 'month' ? (
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#6355B5]" />
                <select
                  value={selectedMonth}
                  onChange={(e) => {
                    onMonthChange(e.target.value);
                    setExcludedIds(new Set());
                  }}
                  className="mm-input bg-[#F8FAFC] px-3 py-1.5 text-sm font-medium"
                >
                  {availableMonths.map((m) => (
                    <option key={m} value={m}>
                      {formatMonthYear(m)}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mm-input px-3 py-1.5 text-xs"
                />
                <span className="text-xs text-[#64748B]">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="mm-input px-3 py-1.5 text-xs"
                />
              </div>
            )}
          </div>

          {/* Section Checkboxes + Individual Expense Exclusions */}
          <div className="grid grid-cols-1 gap-6 border-t border-[#E2E8F0] pt-4 lg:grid-cols-12">
            {/* Section Checkboxes */}
            <div className="lg:col-span-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Include Sections
              </h3>
              <div className="mt-2.5 space-y-2">
                {SECTION_LABELS.map(({ key, label }) => (
                  <label
                    key={key}
                    className="flex items-start gap-2 text-xs text-[#253141] cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={sections[key]}
                      onChange={() => toggleSection(key)}
                      className="mt-0.5 rounded border-[#CBD5E1] text-[#6355B5] focus:ring-[#6355B5]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Individual Expense Exclusion List */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Exclude Individual Expenses
                  </h3>
                  <p className="text-[11px] text-[#64748B]">
                    Tick items to exclude them from this report only (Dashboard 1 stays unchanged).
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExcludeAll}
                    className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-xs font-medium text-[#64748B] transition duration-150 hover:bg-[#F4F6F8] hover:text-[#253141]"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    onClick={handleClearExclusions}
                    className="rounded-lg border border-[#DDD6FE] bg-[#EFEBFD] px-2.5 py-1 text-xs font-medium text-[#6355B5] transition duration-150 hover:bg-[#E4DDFB]"
                  >
                    Clear all
                  </button>
                </div>
              </div>

              {/* Search box */}
              <div className="relative mt-2.5">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#64748B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search expenses by title, category, or notes..."
                  className="mm-input w-full pl-8 pr-3 py-1.5 text-xs"
                />
              </div>

              {/* Selectable expense rows */}
              <div className="mt-2.5 max-h-56 overflow-y-auto rounded-[10px] border border-[#E2E8F0] divide-y divide-[#E2E8F0]/70">
                {searchableExpenses.length === 0 ? (
                  <p className="p-4 text-center text-xs text-[#64748B]">
                    No expenses match this period or search.
                  </p>
                ) : (
                  searchableExpenses.map((exp, idx) => {
                    const isExcluded = excludedIds.has(exp.id);
                    const cat = catMap.get(exp.category) || {
                      name: 'Uncategorized',
                      color: '#64748B',
                    };
                    return (
                      <label
                        key={exp.id}
                        className={`flex items-center justify-between gap-3 px-3 py-2 text-xs cursor-pointer transition duration-150 ${
                          isExcluded
                            ? 'bg-[#F4F6F8] opacity-55'
                            : idx % 2 === 1
                            ? 'bg-[#F8FAFC] hover:bg-[#EFEBFD]/35'
                            : 'bg-white hover:bg-[#EFEBFD]/35'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type="checkbox"
                            checked={isExcluded}
                            onChange={() => toggleExcludeExpense(exp.id)}
                            className="rounded border-[#CBD5E1] text-[#BE123C] focus:ring-[#BE123C]"
                          />
                          <div className="min-w-0">
                            <div
                              className={`font-medium truncate ${
                                isExcluded ? 'line-through text-[#64748B]' : 'text-[#253141]'
                              }`}
                            >
                              {exp.title}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-[#64748B]">
                              <span>{formatDate(exp.date)}</span>
                              <span>·</span>
                              <span style={{ color: isExcluded ? '#94A3B8' : cat.color }}>
                                {cat.name}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span
                          className={`font-semibold whitespace-nowrap ${
                            isExcluded ? 'line-through text-[#64748B]' : 'text-[#BE123C]'
                          }`}
                        >
                          {formatCurrency(exp.amount, currency)}
                        </span>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Report Preview (uses explicit hex tokens from THEME for html2canvas compatibility) */}
      <div className="overflow-x-auto pb-4">
        <div
          ref={reportRef}
          id="report-pdf-root"
          className="mx-auto w-full max-w-4xl overflow-hidden rounded-[16px]"
          style={{
            backgroundColor: THEME.surface,
            border: `1px solid ${THEME.border}`,
            boxShadow: '0 2px 8px rgba(37, 49, 65, 0.06)',
            color: THEME.text,
          }}
        >
          {/* 1. Clean Purple Fintech Header */}
          <div
            className="px-8 py-7"
            style={{
              background: 'linear-gradient(135deg, #6355B5 0%, #4F4695 100%)',
              color: '#FFFFFF',
            }}
          >
            <div
              className="text-xs font-bold uppercase tracking-widest"
              style={{ color: '#DDD6FE' }}
            >
              MYMONEY
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight" style={{ color: '#FFFFFF' }}>
              Expense Report — {periodTitle}
            </h1>
            <p className="mt-1 text-sm" style={{ color: '#EDE9FE' }}>
              Generated on {formatDate(todayISO)} · {expenses.length}{' '}
              {expenses.length === 1 ? 'expense' : 'expenses'}
            </p>
          </div>

          {/* Report Body */}
          <div className="space-y-6 p-6 sm:p-8" style={{ backgroundColor: THEME.surface }}>
            {/* 2. Row of 4 Pastel Stat Cards */}
            {sections.summary && (
              <div>
                <StatCards stats={stats} currency={currency} compact />
                {stats.excludedCount > 0 && (
                  <p className="mt-2 text-xs font-medium" style={{ color: THEME.textMuted }}>
                    Report excludes {stats.excludedCount}{' '}
                    {stats.excludedCount === 1 ? 'item' : 'items'} (
                    {formatCurrency(stats.excludedAmount, currency)})
                  </p>
                )}
              </div>
            )}

            {/* 3. Two Charts Side by Side */}
            {(sections.donut || sections.dailyTrend) && (
              <div
                className={`grid grid-cols-1 gap-5 ${
                  sections.donut && sections.dailyTrend ? 'md:grid-cols-2' : ''
                }`}
              >
                {sections.donut && (
                  <CategoryDonutChart
                    breakdown={breakdown}
                    currency={currency}
                    disableAnimation
                  />
                )}
                {sections.dailyTrend && (
                  <DailyTrendBarChart
                    dailyData={dailySpending}
                    currency={currency}
                    disableAnimation
                  />
                )}
              </div>
            )}

            {/* 4. Category Breakdown */}
            {sections.breakdown && (
              <div
                className="overflow-hidden rounded-[14px]"
                style={{ backgroundColor: THEME.surface, border: `1px solid ${THEME.border}` }}
              >
                <div
                  className="px-5 py-3.5"
                  style={{
                    backgroundColor: THEME.surfaceTinted,
                    borderBottom: `1px solid ${THEME.border}`,
                  }}
                >
                  <h3 className="text-sm font-semibold" style={{ color: THEME.text }}>
                    Category Breakdown
                  </h3>
                </div>
                <div className="p-5">
                  {breakdown.length === 0 ? (
                    <p className="text-sm" style={{ color: THEME.textMuted }}>
                      No expenses recorded for this period.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {breakdown.map((item) => (
                        <div key={item.id}>
                          <div className="flex items-center justify-between text-sm">
                            <CategoryPill name={item.name} color={item.color} />
                            <div className="font-medium" style={{ color: THEME.text }}>
                              <span>{formatCurrency(item.amount, currency)}</span>{' '}
                              <span className="text-xs" style={{ color: THEME.textMuted }}>
                                ({item.percentage.toFixed(1)}%)
                              </span>
                            </div>
                          </div>
                          <div
                            className="mt-1.5 h-2 w-full overflow-hidden rounded-full"
                            style={{ backgroundColor: '#F1F5F9' }}
                          >
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(100, Math.max(2, item.percentage))}%`,
                                backgroundColor: item.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 5. All Expenses — N items table */}
            {sections.expensesTable && (
              <div
                className="rounded-[14px] overflow-hidden"
                style={{ backgroundColor: THEME.surface, border: `1px solid ${THEME.border}` }}
              >
                <div
                  className="px-5 py-3.5"
                  style={{
                    borderBottom: `1px solid ${THEME.border}`,
                    backgroundColor: THEME.surfaceTinted,
                  }}
                >
                  <h3 className="text-sm font-semibold" style={{ color: THEME.text }}>
                    All Expenses — {expenses.length} {expenses.length === 1 ? 'item' : 'items'}
                  </h3>
                </div>

                {expenses.length === 0 ? (
                  <p className="p-5 text-sm" style={{ color: THEME.textMuted }}>
                    No expenses to display.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr
                          style={{
                            borderBottom: `1px solid ${THEME.border}`,
                            backgroundColor: THEME.surfaceTinted,
                            color: THEME.textMuted,
                          }}
                        >
                          <th className="px-4 py-2.5 font-semibold text-xs uppercase">#</th>
                          <th className="px-4 py-2.5 font-semibold text-xs uppercase">Date</th>
                          <th className="px-4 py-2.5 font-semibold text-xs uppercase">Title</th>
                          <th className="px-4 py-2.5 font-semibold text-xs uppercase">Category</th>
                          <th className="px-4 py-2.5 font-semibold text-xs uppercase">Notes</th>
                          <th className="px-4 py-2.5 font-semibold text-xs uppercase text-right">
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {expenses.map((exp, idx) => {
                          const cat = catMap.get(exp.category) || {
                            name: 'Uncategorized',
                            color: '#64748B',
                          };
                          return (
                            <tr
                              key={exp.id}
                              style={{
                                borderBottom: '1px solid #F1F5F9',
                                backgroundColor: idx % 2 === 1 ? THEME.surfaceTinted : THEME.surface,
                              }}
                            >
                              <td className="px-4 py-2.5 text-xs" style={{ color: THEME.textMuted }}>
                                {idx + 1}
                              </td>
                              <td
                                className="px-4 py-2.5 whitespace-nowrap text-xs"
                                style={{ color: THEME.textMuted }}
                              >
                                {formatDate(exp.date)}
                              </td>
                              <td className="px-4 py-2.5 font-medium" style={{ color: THEME.text }}>
                                {exp.title}
                              </td>
                              <td className="px-4 py-2.5">
                                <CategoryPill name={cat.name} color={cat.color} size="xs" />
                              </td>
                              <td className="px-4 py-2.5 text-xs" style={{ color: THEME.textMuted }}>
                                {exp.notes ? exp.notes : '—'}
                              </td>
                              <td
                                className="px-4 py-2.5 text-right font-bold whitespace-nowrap"
                                style={{ color: THEME.cards.expenses.text }}
                              >
                                {formatCurrency(exp.amount, currency)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot>
                        <tr
                          style={{
                            backgroundColor: THEME.surfaceTinted,
                            borderTop: '2px solid #CBD5E1',
                          }}
                        >
                          <td
                            colSpan={5}
                            className="px-4 py-3 text-right text-sm font-bold"
                            style={{ color: THEME.text }}
                          >
                            Total
                          </td>
                          <td
                            className="px-4 py-3 text-right text-sm font-bold whitespace-nowrap"
                            style={{ color: THEME.cards.expenses.text }}
                          >
                            {formatCurrency(stats.totalExpenses, currency)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Savings History (optional) */}
            {sections.savingsHistory && (
              <div
                className="overflow-hidden rounded-[14px]"
                style={{ backgroundColor: THEME.surface, border: `1px solid ${THEME.border}` }}
              >
                <div
                  className="flex items-center justify-between px-5 py-3.5"
                  style={{
                    backgroundColor: THEME.surfaceTinted,
                    borderBottom: `1px solid ${THEME.border}`,
                  }}
                >
                  <h3 className="text-sm font-semibold" style={{ color: THEME.text }}>
                    Savings History ({savingsEntries.length})
                  </h3>
                  <span className="text-sm font-bold" style={{ color: THEME.cards.savings.text }}>
                    Net: {formatCurrency(stats.totalSavings, currency)}
                  </span>
                </div>
                <div className="p-5">
                  {savingsEntries.length === 0 ? (
                    <p className="text-xs" style={{ color: THEME.textMuted }}>
                      No savings transfers in this period.
                    </p>
                  ) : (
                    <div className="divide-y" style={{ borderColor: '#F1F5F9' }}>
                      {savingsEntries.map((item) => {
                        const isWithdraw = item.type === 'withdraw';
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between py-2 text-sm"
                          >
                            <div>
                              <span
                                className="mr-2 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold"
                                style={{
                                  backgroundColor: isWithdraw
                                    ? '#FEF3C7'
                                    : THEME.cards.savings.iconBg,
                                  color: isWithdraw ? '#92400E' : THEME.cards.savings.text,
                                }}
                              >
                                {isWithdraw ? 'Withdrawn' : 'Added'}
                              </span>
                              <span className="font-medium" style={{ color: THEME.text }}>
                                {item.note || (isWithdraw ? 'Withdrawal' : 'Savings Addition')}
                              </span>
                              <span className="ml-2 text-xs" style={{ color: THEME.textMuted }}>
                                · {formatDate(item.date)}
                              </span>
                            </div>
                            <span
                              className="font-semibold"
                              style={{ color: isWithdraw ? '#B45309' : THEME.cards.savings.text }}
                            >
                              {isWithdraw ? '-' : '+'}
                              {formatCurrency(item.amount, currency)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Income List (optional) */}
            {sections.incomeList && (
              <div
                className="overflow-hidden rounded-[14px]"
                style={{ backgroundColor: THEME.surface, border: `1px solid ${THEME.border}` }}
              >
                <div
                  className="flex items-center justify-between px-5 py-3.5"
                  style={{
                    backgroundColor: THEME.surfaceTinted,
                    borderBottom: `1px solid ${THEME.border}`,
                  }}
                >
                  <h3 className="text-sm font-semibold" style={{ color: THEME.text }}>
                    Income List ({incomeEntries.length})
                  </h3>
                  <span className="text-sm font-bold" style={{ color: THEME.cards.income.text }}>
                    Total: {formatCurrency(stats.totalIncome, currency)}
                  </span>
                </div>
                <div className="p-5">
                  {incomeEntries.length === 0 ? (
                    <p className="text-xs" style={{ color: THEME.textMuted }}>
                      No income recorded in this period.
                    </p>
                  ) : (
                    <div className="divide-y" style={{ borderColor: '#F1F5F9' }}>
                      {incomeEntries.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between py-2 text-sm"
                        >
                          <div>
                            <span className="font-medium" style={{ color: THEME.text }}>
                              {item.source}
                            </span>
                            <span className="ml-2 text-xs" style={{ color: THEME.textMuted }}>
                              · {formatDate(item.date)}
                            </span>
                          </div>
                          <span
                            className="font-semibold"
                            style={{ color: THEME.cards.income.text }}
                          >
                            +{formatCurrency(item.amount, currency)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 6. Footer */}
          <div
            className="flex flex-col gap-1 px-8 py-4 text-xs sm:flex-row sm:items-center sm:justify-between"
            style={{
              backgroundColor: THEME.surfaceTinted,
              borderTop: `1px solid ${THEME.border}`,
              color: THEME.textMuted,
            }}
          >
            <span>MyMoney · Personal Finance Tracker</span>
            <span>
              Expense Report — {periodTitle} · {expenses.length} transactions · Total:{' '}
              {formatCurrency(stats.totalExpenses, currency)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

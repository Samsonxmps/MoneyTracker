import React, { useMemo, useState } from 'react';
import { Calendar, Settings2 } from 'lucide-react';
import { useMoney } from '../store/MoneyContext';
import {
  formatCurrency,
  formatMonthYear,
  getCurrentMonthKey,
} from '../utils/formatters';
import {
  selectAvailableMonths,
  selectCategoryBreakdown,
  selectDailySpending,
  selectFilteredExpenses,
  selectFilteredIncome,
  selectSummaryStats,
} from '../utils/selectors';
import StatCards from '../components/StatCards';
import ExpenseForm from '../components/ExpenseForm';
import ExpenseList from '../components/ExpenseList';
import { CategoryDonutChart, DailyTrendBarChart } from '../components/SpendingCharts';
import CategoryBreakdownCard from '../components/CategoryBreakdownCard';
import IncomeAndSavingsSummary from '../components/IncomeAndSavingsSummary';

/**
 * Dashboard 1: Tracker (Home)
 * Reads all data from the single central store via shared selectors.
 */
export default function TrackerPage({ selectedMonth, onMonthChange, onOpenSavingsPage }) {
  const { state, dispatch } = useMoney();
  const currency = state.settings.currency;
  const currentMonth = getCurrentMonthKey();

  const [activeCategoryFilter, setActiveCategoryFilter] = useState(null);
  const [editingExpense, setEditingExpense] = useState(null);
  const [editingBalance, setEditingBalance] = useState(false);
  const [balanceInput, setBalanceInput] = useState(String(state.settings.openingBalance || 0));

  const filter = useMemo(() => ({ mode: 'month', month: selectedMonth }), [selectedMonth]);

  const availableMonths = useMemo(
    () => selectAvailableMonths(state, currentMonth),
    [state, currentMonth]
  );

  const expenses = useMemo(() => selectFilteredExpenses(state, filter), [state, filter]);
  const incomeEntries = useMemo(() => selectFilteredIncome(state, filter), [state, filter]);
  const stats = useMemo(() => selectSummaryStats(state, filter), [state, filter]);
  const breakdown = useMemo(
    () => selectCategoryBreakdown(expenses, state.categories),
    [expenses, state.categories]
  );
  const dailySpending = useMemo(() => selectDailySpending(expenses, false), [expenses]);

  const handleSaveOpeningBalance = (e) => {
    e.preventDefault();
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: { openingBalance: Number(balanceInput) || 0 },
    });
    setEditingBalance(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Controls: Month selector + Opening balance */}
      <div className="mm-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-medium text-[#253141]">
            <Calendar className="h-4 w-4 text-[#6355B5]" />
            <span>Month:</span>
          </div>
          <select
            aria-label="Select month"
            value={selectedMonth}
            onChange={(e) => {
              onMonthChange(e.target.value);
              setActiveCategoryFilter(null);
            }}
            className="mm-input bg-[#F8FAFC] px-3 py-1.5 text-sm font-medium"
          >
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthYear(m)}
              </option>
            ))}
          </select>
          <input
            aria-label="Jump to month"
            type="month"
            value={selectedMonth}
            onChange={(e) => {
              if (e.target.value) {
                onMonthChange(e.target.value);
                setActiveCategoryFilter(null);
              }
            }}
            className="mm-input px-2.5 py-1.5 text-xs text-[#64748B]"
            title="Jump to any month"
          />
        </div>

        <div className="flex items-center gap-2">
          {editingBalance ? (
            <form onSubmit={handleSaveOpeningBalance} className="flex items-center gap-2">
              <label className="text-xs font-medium text-[#64748B]">Opening ({currency}):</label>
              <input
                type="number"
                step="0.01"
                value={balanceInput}
                onChange={(e) => setBalanceInput(e.target.value)}
                className="mm-input w-28 px-2.5 py-1 text-sm"
                autoFocus
              />
              <button
                type="submit"
                className="mm-btn-primary px-3 py-1 text-xs font-medium"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditingBalance(false)}
                className="rounded-[10px] border border-[#E2E8F0] px-2.5 py-1 text-xs text-[#64748B] transition duration-150 hover:bg-[#F4F6F8]"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setBalanceInput(String(state.settings.openingBalance || 0));
                setEditingBalance(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-medium text-[#253141] transition duration-150 hover:border-[#6355B5]/40 hover:bg-[#EFEBFD]/50"
            >
              <Settings2 className="h-3.5 w-3.5 text-[#6355B5]" />
              Opening Balance: {formatCurrency(state.settings.openingBalance, currency)}
            </button>
          )}
        </div>
      </div>

      {/* 1. Top 4 Stat Cards */}
      <StatCards stats={stats} currency={currency} />

      {/* 2. Add Expense Form + Expense List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ExpenseForm
            editingExpense={editingExpense}
            onCancelEdit={() => setEditingExpense(null)}
          />
        </div>
        <div className="lg:col-span-7">
          <ExpenseList
            expenses={expenses}
            activeCategoryFilter={activeCategoryFilter}
            onSelectCategoryFilter={setActiveCategoryFilter}
            onEditExpense={(exp) => {
              setEditingExpense(exp);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      </div>

      {/* 3. Charts & Category Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <CategoryDonutChart breakdown={breakdown} currency={currency} />
        <DailyTrendBarChart dailyData={dailySpending} currency={currency} />
      </div>

      <CategoryBreakdownCard breakdown={breakdown} currency={currency} />

      {/* 4. Income Management & Savings Summary Card */}
      <IncomeAndSavingsSummary
        incomeEntries={incomeEntries}
        monthlySavingsNet={stats.totalSavings}
        totalSavingsBalance={stats.totalSavingsBalance}
        onOpenSavingsPage={onOpenSavingsPage}
      />
    </div>
  );
}

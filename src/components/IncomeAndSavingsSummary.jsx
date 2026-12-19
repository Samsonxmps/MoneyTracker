import React, { useState } from 'react';
import { ArrowRight, Pencil, PiggyBank, Plus, Trash2, TrendingUp } from 'lucide-react';
import { useMoney } from '../store/MoneyContext';
import { formatCurrency, formatDate, getTodayISO } from '../utils/formatters';
import { THEME } from '../utils/theme';
import ConfirmDialog from './ConfirmDialog';

/**
 * Dashboard 1 bottom section:
 * - Income management (white surface, tinted header, alternating rows)
 * - Soft lavender Savings summary card linking to the dedicated Savings page
 */
export default function IncomeAndSavingsSummary({
  incomeEntries,
  monthlySavingsNet,
  totalSavingsBalance,
  onOpenSavingsPage,
}) {
  const { state, dispatch } = useMoney();
  const currency = state.settings.currency;
  const today = getTodayISO();

  const [incSource, setIncSource] = useState('');
  const [incAmount, setIncAmount] = useState('');
  const [incDate, setIncDate] = useState(today);
  const [incError, setIncError] = useState('');
  const [editingIncomeId, setEditingIncomeId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleIncomeSubmit = (e) => {
    e.preventDefault();
    const num = Number(incAmount);
    if (!incSource.trim()) {
      setIncError('Income source is required.');
      return;
    }
    if (!num || Number.isNaN(num) || num <= 0) {
      setIncError('Amount must be greater than 0.');
      return;
    }
    if (!incDate) {
      setIncError('Date is required.');
      return;
    }

    if (editingIncomeId) {
      dispatch({
        type: 'UPDATE_INCOME',
        payload: { id: editingIncomeId, updates: { source: incSource, amount: num, date: incDate } },
      });
      setEditingIncomeId(null);
    } else {
      dispatch({
        type: 'ADD_INCOME',
        payload: { source: incSource, amount: num, date: incDate },
      });
    }
    setIncSource('');
    setIncAmount('');
    setIncDate(today);
    setIncError('');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    dispatch({ type: 'DELETE_INCOME', payload: deleteTarget.id });
    setDeleteTarget(null);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Income Section */}
      <div className="mm-card overflow-hidden">
        <div className="mm-card-header flex items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-lg"
              style={{
                backgroundColor: THEME.cards.income.iconBg,
                color: THEME.cards.income.text,
              }}
            >
              <TrendingUp className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-semibold text-[#253141]">Income</h2>
          </div>
          <span className="text-xs font-medium text-[#64748B]">
            {incomeEntries.length} {incomeEntries.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        <div className="p-5">
          <form onSubmit={handleIncomeSubmit} className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
            <input
              aria-label="Income source"
              type="text"
              value={incSource}
              onChange={(e) => {
                setIncSource(e.target.value);
                setIncError('');
              }}
              placeholder="Source (e.g. Salary)"
              className="mm-input sm:col-span-5 px-3 py-2 text-sm"
            />
            <input
              aria-label="Income amount"
              type="number"
              step="0.01"
              min="0.01"
              value={incAmount}
              onChange={(e) => {
                setIncAmount(e.target.value);
                setIncError('');
              }}
              placeholder={`Amount (${currency})`}
              className="mm-input sm:col-span-3 px-3 py-2 text-sm"
            />
            <input
              aria-label="Income date"
              type="date"
              value={incDate}
              onChange={(e) => setIncDate(e.target.value)}
              className="mm-input sm:col-span-4 px-3 py-2 text-sm"
            />
            <div className="sm:col-span-12 flex items-center justify-between gap-2">
              {incError ? <p className="text-xs font-medium text-[#BE123C]">{incError}</p> : <span />}
              <div className="flex gap-2">
                {editingIncomeId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingIncomeId(null);
                      setIncSource('');
                      setIncAmount('');
                      setIncDate(today);
                    }}
                    className="rounded-[10px] border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#64748B] transition duration-150 hover:bg-[#F4F6F8]"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-[10px] bg-[#047857] px-3.5 py-2 text-xs font-medium text-white transition duration-150 hover:bg-[#065F46]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {editingIncomeId ? 'Save Income' : 'Add Income'}
                </button>
              </div>
            </div>
          </form>

          <div className="mt-4 max-h-56 overflow-y-auto rounded-[10px] border border-[#E2E8F0] divide-y divide-[#E2E8F0]/70">
            {incomeEntries.length === 0 ? (
              <p className="py-5 text-center text-xs text-[#64748B]">
                No income recorded this month.
              </p>
            ) : (
              incomeEntries.map((item, idx) => (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-2 px-3 py-2.5 text-sm ${
                    idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#253141] truncate">{item.source}</p>
                    <p className="text-xs text-[#64748B]">{formatDate(item.date)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-semibold text-[#047857]">
                      +{formatCurrency(item.amount, currency)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingIncomeId(item.id);
                        setIncSource(item.source);
                        setIncAmount(String(item.amount));
                        setIncDate(item.date);
                      }}
                      className="rounded-lg p-1 text-[#64748B] transition duration-150 hover:bg-[#EFEBFD] hover:text-[#6355B5]"
                      title="Edit income"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ id: item.id, label: item.source })}
                      className="rounded-lg p-1 text-[#64748B] transition duration-150 hover:bg-[#FFE4E8] hover:text-[#BE123C]"
                      title="Delete income"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Savings Summary Card linking to dedicated Savings page */}
      <div
        className="relative overflow-hidden flex flex-col justify-between rounded-[14px] p-6"
        style={{
          backgroundColor: THEME.cards.savings.bg,
          border: `1px solid ${THEME.cards.savings.border}`,
          boxShadow: '0 1px 3px rgba(37, 49, 65, 0.04)',
        }}
      >
        <div
          className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full"
          style={{ backgroundColor: THEME.cards.savings.decor, opacity: 0.2 }}
        />

        <div className="relative">
          <div className="flex items-center gap-2.5">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl"
              style={{
                backgroundColor: THEME.cards.savings.iconBg,
                color: THEME.cards.savings.text,
              }}
            >
              <PiggyBank className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-[#253141]">Savings Overview</h2>
              <p className="text-xs text-[#64748B]">
                Managed via transfers — separate from Available Balance
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="rounded-[12px] border border-[#DDD6FE] bg-white p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Total Savings Balance
              </span>
              <p className="mt-1.5 text-xl font-bold text-[#6355B5] sm:text-2xl">
                {formatCurrency(totalSavingsBalance, currency)}
              </p>
            </div>
            <div className="rounded-[12px] border border-[#DDD6FE] bg-white p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Saved This Month (Net)
              </span>
              <p
                className={`mt-1.5 text-xl font-bold sm:text-2xl ${
                  monthlySavingsNet < 0 ? 'text-[#B45309]' : 'text-[#253141]'
                }`}
              >
                {formatCurrency(monthlySavingsNet, currency)}
              </p>
            </div>
          </div>
        </div>

        <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-[#DDD6FE] pt-4">
          <p className="text-xs text-[#64748B]">
            Add funds, withdraw, or inspect your running ledger.
          </p>
          <button
            type="button"
            onClick={onOpenSavingsPage}
            className="mm-btn-primary inline-flex shrink-0 items-center gap-1.5 px-4 py-2 text-xs font-semibold"
          >
            Open Savings <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Income Entry"
        message={`Are you sure you want to delete "${deleteTarget?.label}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

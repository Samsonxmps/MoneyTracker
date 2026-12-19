import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDownCircle,
  ArrowUpCircle,
  Calendar,
  Pencil,
  PiggyBank,
  Trash2,
  Wallet,
} from 'lucide-react';
import { useMoney } from '../store/MoneyContext';
import {
  formatCurrency,
  formatDate,
  formatMonthYear,
  getCurrentMonthKey,
  getTodayISO,
} from '../utils/formatters';
import {
  selectAvailableBalance,
  selectAvailableMonths,
  selectNetSavingsForFilter,
  selectSavingsLedger,
  selectTotalSavingsBalance,
} from '../utils/selectors';
import { THEME } from '../utils/theme';
import ConfirmDialog from '../components/ConfirmDialog';

/**
 * Dedicated Savings Page (main navigation tab).
 * Manages transfers between Available Balance and Savings.
 */
export default function SavingsPage({ selectedMonth, onMonthChange }) {
  const { state, dispatch } = useMoney();
  const currency = state.settings.currency;
  const currentMonth = getCurrentMonthKey();
  const today = getTodayISO();

  const [ledgerMonth, setLedgerMonth] = useState(selectedMonth || 'all');

  const [actionType, setActionType] = useState('add'); // 'add' | 'withdraw'
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [editingEntry, setEditingEntry] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const availableBalance = useMemo(() => selectAvailableBalance(state), [state]);
  const totalSavingsBalance = useMemo(() => selectTotalSavingsBalance(state), [state]);
  const savedThisMonth = useMemo(
    () => selectNetSavingsForFilter(state, { mode: 'month', month: selectedMonth }),
    [state, selectedMonth]
  );

  const availableMonths = useMemo(
    () => selectAvailableMonths(state, currentMonth),
    [state, currentMonth]
  );

  const ledgerFilter = useMemo(
    () => (ledgerMonth === 'all' ? { mode: 'all' } : { mode: 'month', month: ledgerMonth }),
    [ledgerMonth]
  );

  const ledgerEntries = useMemo(
    () => selectSavingsLedger(state, ledgerFilter),
    [state, ledgerFilter]
  );

  const resetForm = () => {
    setAmount('');
    setDate(today);
    setNote('');
    setError('');
    setEditingEntry(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = Number(amount);

    if (!num || Number.isNaN(num) || num <= 0) {
      setError('Amount must be greater than 0.');
      return;
    }
    if (!date) {
      setError('Date is required.');
      return;
    }

    let effectiveAvailable = availableBalance;
    let effectiveSavings = totalSavingsBalance;
    if (editingEntry) {
      const oldAmt = Number(editingEntry.amount) || 0;
      if (editingEntry.type === 'withdraw') {
        effectiveAvailable -= oldAmt;
        effectiveSavings += oldAmt;
      } else {
        effectiveAvailable += oldAmt;
        effectiveSavings -= oldAmt;
      }
    }

    if (actionType === 'add' && num > effectiveAvailable) {
      setError(
        `Insufficient Available Balance. You can add at most ${formatCurrency(
          Math.max(0, effectiveAvailable),
          currency
        )}.`
      );
      return;
    }

    if (actionType === 'withdraw' && num > effectiveSavings) {
      setError(
        `Insufficient Savings Balance. You can withdraw at most ${formatCurrency(
          Math.max(0, effectiveSavings),
          currency
        )}.`
      );
      return;
    }

    if (editingEntry) {
      dispatch({
        type: 'UPDATE_SAVINGS',
        payload: {
          id: editingEntry.id,
          updates: { type: actionType, amount: num, date, note },
        },
      });
    } else {
      dispatch({
        type: 'ADD_SAVINGS',
        payload: { type: actionType, amount: num, date, note },
      });
    }
    resetForm();
  };

  const handleStartEdit = (entry) => {
    setEditingEntry(entry);
    setActionType(entry.type === 'withdraw' ? 'withdraw' : 'add');
    setAmount(String(entry.amount));
    setDate(entry.date);
    setNote(entry.note || '');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    dispatch({ type: 'DELETE_SAVINGS', payload: deleteTarget.id });
    if (editingEntry?.id === deleteTarget.id) {
      resetForm();
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Pastel Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {/* Total Savings Balance (Lavender) */}
        <div
          className="relative overflow-hidden rounded-[14px] p-5"
          style={{
            backgroundColor: THEME.cards.savings.bg,
            border: `1px solid ${THEME.cards.savings.border}`,
            boxShadow: '0 1px 2px rgba(37, 49, 65, 0.04)',
          }}
        >
          <div
            className="pointer-events-none absolute -right-3 -top-3 h-14 w-14 rounded-full"
            style={{ backgroundColor: THEME.cards.savings.decor, opacity: 0.22 }}
          />
          <div className="relative flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Total Savings Balance
            </span>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{
                backgroundColor: THEME.cards.savings.iconBg,
                color: THEME.cards.savings.text,
              }}
            >
              <PiggyBank className="h-4 w-4" />
            </span>
          </div>
          <div
            className="relative mt-2.5 text-2xl font-bold tracking-tight"
            style={{ color: THEME.cards.savings.text }}
          >
            {formatCurrency(totalSavingsBalance, currency)}
          </div>
          <p className="relative mt-1 text-xs text-[#64748B]">Running total saved across all time</p>
        </div>

        {/* Saved This Month (Net) */}
        <div
          className="relative overflow-hidden rounded-[14px] p-5"
          style={{
            backgroundColor: THEME.surface,
            border: `1px solid ${THEME.border}`,
            boxShadow: '0 1px 2px rgba(37, 49, 65, 0.04)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Saved in {formatMonthYear(selectedMonth)}
            </span>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{
                backgroundColor: THEME.cards.savings.iconBg,
                color: THEME.cards.savings.text,
              }}
            >
              <PiggyBank className="h-4 w-4" />
            </span>
          </div>
          <div
            className="mt-2.5 text-2xl font-bold tracking-tight"
            style={{
              color: savedThisMonth < 0 ? '#B45309' : THEME.text,
            }}
          >
            {formatCurrency(savedThisMonth, currency)}
          </div>
          <p className="mt-1 text-xs text-[#64748B]">Net transfers (added − withdrawn)</p>
        </div>

        {/* Available Balance (Teal) */}
        <div
          className="relative overflow-hidden rounded-[14px] p-5"
          style={{
            backgroundColor: THEME.cards.balance.bg,
            border: `1px solid ${THEME.cards.balance.border}`,
            boxShadow: '0 1px 2px rgba(37, 49, 65, 0.04)',
          }}
        >
          <div
            className="pointer-events-none absolute -right-3 -top-3 h-14 w-14 rounded-full"
            style={{ backgroundColor: THEME.cards.balance.decor, opacity: 0.22 }}
          />
          <div className="relative flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Available Balance
            </span>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{
                backgroundColor: THEME.cards.balance.iconBg,
                color: THEME.cards.balance.text,
              }}
            >
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div
            className="relative mt-2.5 text-2xl font-bold tracking-tight"
            style={{
              color: availableBalance < 0 ? THEME.cards.expenses.text : THEME.cards.balance.text,
            }}
          >
            {formatCurrency(availableBalance, currency)}
          </div>
          <p className="relative mt-1 text-xs text-[#64748B]">Live spendable balance</p>
        </div>
      </div>

      {/* Transfer Form + Savings History Ledger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Transfer Action Form */}
        <div className="lg:col-span-5">
          <div className="mm-card overflow-hidden">
            <div className="mm-card-header flex items-center justify-between px-5 py-3.5">
              <h2 className="text-sm font-semibold text-[#253141]">
                {editingEntry ? 'Edit Savings Transfer' : 'Transfer Funds'}
              </h2>
              {editingEntry && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-medium text-[#64748B] transition duration-150 hover:text-[#253141]"
                >
                  Cancel
                </button>
              )}
            </div>

            <div className="p-5">
              {/* Action Toggle */}
              <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#F4F6F8] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setActionType('add');
                    setError('');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] py-2 text-xs font-semibold transition duration-150 ${
                    actionType === 'add'
                      ? 'bg-[#EFEBFD] text-[#6355B5]'
                      : 'text-[#64748B] hover:text-[#253141]'
                  }`}
                >
                  <ArrowUpCircle className="h-4 w-4" />
                  Add to Savings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActionType('withdraw');
                    setError('');
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-[10px] py-2 text-xs font-semibold transition duration-150 ${
                    actionType === 'withdraw'
                      ? 'bg-[#FEF3C7] text-[#92400E]'
                      : 'text-[#64748B] hover:text-[#253141]'
                  }`}
                >
                  <ArrowDownCircle className="h-4 w-4" />
                  Withdraw
                </button>
              </div>

              <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#253141]">
                    Amount ({currency}) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setError('');
                    }}
                    placeholder="0.00"
                    className="mm-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#253141]">Date *</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setError('');
                    }}
                    className="mm-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#253141]">
                    Note (optional)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={
                      actionType === 'add'
                        ? 'e.g. Monthly emergency fund'
                        : 'e.g. Medical emergency withdrawal'
                    }
                    className="mm-input mt-1 w-full px-3 py-2 text-sm"
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-[10px] border border-[#FECDD3] bg-[#FFF5F6] p-3 text-xs font-medium text-[#BE123C]">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="mm-btn-primary w-full px-4 py-2.5 text-sm font-semibold"
                >
                  {editingEntry
                    ? 'Save Transfer Changes'
                    : actionType === 'add'
                    ? 'Add to Savings'
                    : 'Withdraw from Savings'}
                </button>

                <p className="text-[11px] text-[#64748B]">
                  {actionType === 'add'
                    ? 'Moves money from Available Balance into Savings.'
                    : 'Moves money from Savings back into Available Balance.'}
                </p>
              </form>
            </div>
          </div>
        </div>

        {/* Savings History Ledger */}
        <div className="lg:col-span-7">
          <div className="mm-card overflow-hidden">
            <div className="mm-card-header flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-[#253141]">Savings History Ledger</h2>
                <p className="text-xs text-[#64748B]">
                  Transfers only — never counted as income or expenses.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#6355B5]" />
                <select
                  value={ledgerMonth}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLedgerMonth(val);
                    if (val !== 'all') onMonthChange(val);
                  }}
                  className="mm-input bg-white px-3 py-1.5 text-xs font-medium"
                >
                  <option value="all">All Months</option>
                  {availableMonths.map((m) => (
                    <option key={m} value={m}>
                      {formatMonthYear(m)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {ledgerEntries.length === 0 ? (
              <div className="p-8 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#F6F3FF] text-[#6355B5]">
                  <PiggyBank className="h-4 w-4" />
                </div>
                <p className="mt-3 text-sm font-medium text-[#253141]">No savings transfers yet</p>
                <p className="mt-1 text-xs text-[#64748B]">
                  Use the transfer form to add to savings or withdraw funds.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                      <th className="px-4 py-2.5">Date</th>
                      <th className="px-4 py-2.5">Type</th>
                      <th className="px-4 py-2.5">Note</th>
                      <th className="px-4 py-2.5 text-right">Amount</th>
                      <th className="px-4 py-2.5 text-right">Running Balance</th>
                      <th className="px-4 py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]/70">
                    {ledgerEntries.map((entry, idx) => {
                      const isWithdraw = entry.type === 'withdraw';
                      return (
                        <tr
                          key={entry.id}
                          className={`transition duration-150 hover:bg-[#EFEBFD]/35 ${
                            idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'
                          }`}
                        >
                          <td className="px-4 py-3 text-xs text-[#64748B] whitespace-nowrap">
                            {formatDate(entry.date)}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                                isWithdraw
                                  ? 'bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A]'
                                  : 'bg-[#F6F3FF] text-[#6355B5] border border-[#DDD6FE]'
                              }`}
                            >
                              {isWithdraw ? 'Withdrawn' : 'Added'}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-[#64748B] max-w-[160px] truncate">
                            {entry.note || '—'}
                          </td>
                          <td
                            className={`px-4 py-3 text-right font-semibold whitespace-nowrap ${
                              isWithdraw ? 'text-[#B45309]' : 'text-[#6355B5]'
                            }`}
                          >
                            {isWithdraw ? '-' : '+'}
                            {formatCurrency(entry.amount, currency)}
                          </td>
                          <td className="px-4 py-3 text-right font-bold text-[#253141] whitespace-nowrap">
                            {formatCurrency(entry.runningBalance, currency)}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleStartEdit(entry)}
                                className="rounded-lg p-1 text-[#64748B] transition duration-150 hover:bg-[#EFEBFD] hover:text-[#6355B5]"
                                title="Edit transfer"
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(entry)}
                                className="rounded-lg p-1 text-[#64748B] transition duration-150 hover:bg-[#FFE4E8] hover:text-[#BE123C]"
                                title="Delete transfer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Savings Transfer"
        message={`Are you sure you want to delete this ${
          deleteTarget?.type === 'withdraw' ? 'withdrawal' : 'savings addition'
        } of ${formatCurrency(deleteTarget?.amount || 0, currency)}?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

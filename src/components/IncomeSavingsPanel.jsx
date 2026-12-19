import React, { useState } from 'react';
import { Pencil, PiggyBank, Plus, Trash2, TrendingUp } from 'lucide-react';
import { useMoney } from '../store/MoneyContext';
import { formatCurrency, formatDate, getTodayISO } from '../utils/formatters';
import ConfirmDialog from './ConfirmDialog';

/**
 * Side-by-side / tabbed panel for managing Income and Savings entries for the selected month.
 */
export default function IncomeSavingsPanel({ incomeEntries, savingsEntries, monthlySavingsTotal }) {
  const { state, dispatch } = useMoney();
  const currency = state.settings.currency;
  const today = getTodayISO();

  // Income form state
  const [incSource, setIncSource] = useState('');
  const [incAmount, setIncAmount] = useState('');
  const [incDate, setIncDate] = useState(today);
  const [incError, setIncError] = useState('');
  const [editingIncomeId, setEditingIncomeId] = useState(null);

  // Savings form state
  const [savAmount, setSavAmount] = useState('');
  const [savDate, setSavDate] = useState(today);
  const [savNote, setSavNote] = useState('');
  const [savError, setSavError] = useState('');
  const [editingSavingsId, setEditingSavingsId] = useState(null);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState(null); // { type: 'income' | 'savings', id, label }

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

  const handleSavingsSubmit = (e) => {
    e.preventDefault();
    const num = Number(savAmount);
    if (!num || Number.isNaN(num) || num <= 0) {
      setSavError('Savings amount must be greater than 0.');
      return;
    }
    if (!savDate) {
      setSavError('Date is required.');
      return;
    }

    if (editingSavingsId) {
      dispatch({
        type: 'UPDATE_SAVINGS',
        payload: { id: editingSavingsId, updates: { amount: num, date: savDate, note: savNote } },
      });
      setEditingSavingsId(null);
    } else {
      dispatch({
        type: 'ADD_SAVINGS',
        payload: { amount: num, date: savDate, note: savNote },
      });
    }
    setSavAmount('');
    setSavDate(today);
    setSavNote('');
    setSavError('');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    if (deleteTarget.type === 'income') {
      dispatch({ type: 'DELETE_INCOME', payload: deleteTarget.id });
    } else {
      dispatch({ type: 'DELETE_SAVINGS', payload: deleteTarget.id });
    }
    setDeleteTarget(null);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Income Section */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-4 w-4" />
            </span>
            <h2 className="text-base font-semibold text-slate-900">Income</h2>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {incomeEntries.length} {incomeEntries.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        <form onSubmit={handleIncomeSubmit} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            value={incSource}
            onChange={(e) => {
              setIncSource(e.target.value);
              setIncError('');
            }}
            placeholder="Source (e.g. Salary)"
            className="sm:col-span-5 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={incAmount}
            onChange={(e) => {
              setIncAmount(e.target.value);
              setIncError('');
            }}
            placeholder={`Amount (${currency})`}
            className="sm:col-span-3 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <input
            type="date"
            value={incDate}
            onChange={(e) => setIncDate(e.target.value)}
            className="sm:col-span-4 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <div className="sm:col-span-12 flex items-center justify-between gap-2">
            {incError ? (
              <p className="text-xs font-medium text-red-600">{incError}</p>
            ) : (
              <span />
            )}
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
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-700 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                {editingIncomeId ? 'Save Income' : 'Add Income'}
              </button>
            </div>
          </div>
        </form>

        <div className="mt-4 max-h-56 overflow-y-auto divide-y divide-slate-100">
          {incomeEntries.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">No income recorded this month.</p>
          ) : (
            incomeEntries.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-slate-800 truncate">{item.source}</p>
                  <p className="text-xs text-slate-500">{formatDate(item.date)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-semibold text-emerald-600">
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
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    title="Edit income"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({ type: 'income', id: item.id, label: item.source })
                    }
                    className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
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

      {/* Savings Section */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <PiggyBank className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Savings</h2>
            </div>
          </div>
          <span className="rounded-full bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700">
            Month Total: {formatCurrency(monthlySavingsTotal, currency)}
          </span>
        </div>

        <form onSubmit={handleSavingsSubmit} className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <input
            type="number"
            step="0.01"
            min="0.01"
            value={savAmount}
            onChange={(e) => {
              setSavAmount(e.target.value);
              setSavError('');
            }}
            placeholder={`Amount (${currency})`}
            className="sm:col-span-4 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <input
            type="date"
            value={savDate}
            onChange={(e) => setSavDate(e.target.value)}
            className="sm:col-span-4 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <input
            type="text"
            value={savNote}
            onChange={(e) => setSavNote(e.target.value)}
            placeholder="Note (optional)"
            className="sm:col-span-4 rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          <div className="sm:col-span-12 flex items-center justify-between gap-2">
            {savError ? (
              <p className="text-xs font-medium text-red-600">{savError}</p>
            ) : (
              <p className="text-xs text-slate-400">Allocating savings reduces Available Balance.</p>
            )}
            <div className="flex gap-2">
              {editingSavingsId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingSavingsId(null);
                    setSavAmount('');
                    setSavDate(today);
                    setSavNote('');
                  }}
                  className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-purple-700 transition"
              >
                <Plus className="h-3.5 w-3.5" />
                {editingSavingsId ? 'Save Allocation' : 'Allocate Savings'}
              </button>
            </div>
          </div>
        </form>

        <div className="mt-4 max-h-56 overflow-y-auto divide-y divide-slate-100">
          {savingsEntries.length === 0 ? (
            <p className="py-4 text-center text-xs text-slate-400">No savings allocated this month.</p>
          ) : (
            savingsEntries.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-slate-800 truncate">
                    {item.note || 'Savings Allocation'}
                  </p>
                  <p className="text-xs text-slate-500">{formatDate(item.date)}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-semibold text-purple-600">
                    {formatCurrency(item.amount, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSavingsId(item.id);
                      setSavAmount(String(item.amount));
                      setSavDate(item.date);
                      setSavNote(item.note || '');
                    }}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                    title="Edit savings"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({
                        type: 'savings',
                        id: item.id,
                        label: item.note || 'Savings Allocation',
                      })
                    }
                    className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    title="Delete savings"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.type === 'income' ? 'Income' : 'Savings'} Entry`}
        message={`Are you sure you want to delete "${deleteTarget?.label}"?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

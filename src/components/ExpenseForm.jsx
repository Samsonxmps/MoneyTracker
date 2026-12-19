import React, { useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';
import { useMoney } from '../store/MoneyContext';
import { getTodayISO } from '../utils/formatters';
import AddCategoryModal from './AddCategoryModal';

/**
 * Add / Edit Expense form with white surface, tinted section header,
 * and purple focus states.
 */
export default function ExpenseForm({ editingExpense, onCancelEdit }) {
  const { state, dispatch } = useMoney();
  const today = getTodayISO();

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(state.categories[0]?.id || 'food');
  const [date, setDate] = useState(today);
  const [notes, setNotes] = useState('');
  const [allowFuture, setAllowFuture] = useState(false);
  const [error, setError] = useState('');
  const [catModalOpen, setCatModalOpen] = useState(false);

  useEffect(() => {
    if (editingExpense) {
      setTitle(editingExpense.title || '');
      setAmount(String(editingExpense.amount ?? ''));
      setCategory(editingExpense.category || state.categories[0]?.id || 'food');
      setDate(editingExpense.date || today);
      setNotes(editingExpense.notes || '');
      if (editingExpense.date && editingExpense.date > today) {
        setAllowFuture(true);
      }
      setError('');
    }
  }, [editingExpense, state.categories, today]);

  useEffect(() => {
    if (!state.categories.some((c) => c.id === category) && state.categories.length > 0) {
      setCategory(state.categories[0].id);
    }
  }, [state.categories, category]);

  const resetForm = () => {
    setTitle('');
    setAmount('');
    setDate(today);
    setNotes('');
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const numAmount = Number(amount);

    if (!trimmedTitle) {
      setError('Expense title is required.');
      return;
    }
    if (!numAmount || Number.isNaN(numAmount) || numAmount <= 0) {
      setError('Amount must be greater than 0.');
      return;
    }
    if (!date) {
      setError('Date is required.');
      return;
    }
    if (!allowFuture && date > today) {
      setError('Future dates are disabled. Check "Allow future dates" to override.');
      return;
    }

    if (editingExpense) {
      dispatch({
        type: 'UPDATE_EXPENSE',
        payload: {
          id: editingExpense.id,
          updates: {
            title: trimmedTitle,
            amount: numAmount,
            category,
            date,
            notes,
          },
        },
      });
      onCancelEdit();
    } else {
      dispatch({
        type: 'ADD_EXPENSE',
        payload: {
          title: trimmedTitle,
          amount: numAmount,
          category,
          date,
          notes,
        },
      });
      resetForm();
    }
  };

  return (
    <div className="mm-card overflow-hidden">
      <div className="mm-card-header flex items-center justify-between px-5 py-3.5">
        <h2 className="text-sm font-semibold text-[#253141]">
          {editingExpense ? 'Edit Expense' : 'Add Expense'}
        </h2>
        {editingExpense && (
          <button
            type="button"
            onClick={() => {
              resetForm();
              onCancelEdit();
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#64748B] transition duration-150 hover:bg-[#E2E8F0]/60 hover:text-[#253141]"
          >
            <X className="h-3.5 w-3.5" /> Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#253141]">Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder="e.g. Groceries, Metro pass"
              className="mm-input mt-1 w-full px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#253141]">
              Amount ({state.settings.currency}) *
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
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-[#253141]">Category</label>
              <button
                type="button"
                onClick={() => setCatModalOpen(true)}
                className="text-xs font-medium text-[#6355B5] transition duration-150 hover:text-[#5346A0]"
              >
                + Add custom
              </button>
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mm-input mt-1 w-full px-3 py-2 text-sm"
            >
              {state.categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#253141]">Date</label>
            <input
              type="date"
              value={date}
              max={allowFuture ? undefined : today}
              onChange={(e) => {
                setDate(e.target.value);
                setError('');
              }}
              className="mm-input mt-1 w-full px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#253141]">Notes (optional)</label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any extra details..."
            className="mm-input mt-1 w-full px-3 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-[#64748B] cursor-pointer">
            <input
              type="checkbox"
              checked={allowFuture}
              onChange={(e) => setAllowFuture(e.target.checked)}
              className="rounded border-[#CBD5E1] text-[#6355B5] focus:ring-[#6355B5]"
            />
            Allow future dates
          </label>

          <button
            type="submit"
            className="mm-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium"
          >
            {editingExpense ? (
              <>
                <Save className="h-4 w-4" /> Save Changes
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" /> Add Expense
              </>
            )}
          </button>
        </div>

        {error && <p className="text-xs font-medium text-[#BE123C]">{error}</p>}
      </form>

      <AddCategoryModal open={catModalOpen} onClose={() => setCatModalOpen(false)} />
    </div>
  );
}

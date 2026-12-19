import React, { useState } from 'react';
import { Pencil, Receipt, Trash2 } from 'lucide-react';
import { useMoney } from '../store/MoneyContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import CategoryPill from './CategoryPill';
import ConfirmDialog from './ConfirmDialog';

/**
 * Expense list sorted newest-first with tinted section header,
 * pastel category-chip filtering, alternating row backgrounds, and clean empty state.
 */
export default function ExpenseList({
  expenses,
  activeCategoryFilter,
  onSelectCategoryFilter,
  onEditExpense,
}) {
  const { state, dispatch } = useMoney();
  const currency = state.settings.currency;
  const [deleteTarget, setDeleteTarget] = useState(null);

  const catMap = new Map(state.categories.map((c) => [c.id, c]));

  const visibleExpenses = activeCategoryFilter
    ? expenses.filter((e) => e.category === activeCategoryFilter)
    : expenses;

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    dispatch({ type: 'DELETE_EXPENSE', payload: deleteTarget.id });
    setDeleteTarget(null);
  };

  return (
    <div className="mm-card overflow-hidden">
      <div className="mm-card-header flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-[#253141]">Expenses</h2>
          <span className="rounded-full bg-[#EFEBFD] px-2.5 py-0.5 text-xs font-semibold text-[#6355B5]">
            {visibleExpenses.length}
          </span>
        </div>

        {/* Category filter chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectCategoryFilter(null)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition duration-150 ${
              activeCategoryFilter === null
                ? 'bg-[#6355B5] text-white'
                : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:text-[#253141]'
            }`}
          >
            All
          </button>
          {state.categories.map((cat) => {
            const isActive = activeCategoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategoryFilter(isActive ? null : cat.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition duration-150 ${
                  isActive
                    ? 'ring-2 ring-[#6355B5] ring-offset-1'
                    : 'opacity-85 hover:opacity-100'
                }`}
                style={{
                  backgroundColor: `${cat.color}16`,
                  color: cat.color,
                  border: `1px solid ${cat.color}38`,
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {visibleExpenses.length === 0 ? (
        <div className="p-8 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F6F8] text-[#64748B]">
            <Receipt className="h-4 w-4" />
          </div>
          <p className="mt-3 text-sm font-medium text-[#253141]">No expenses recorded</p>
          <p className="mt-1 text-xs text-[#64748B]">
            {activeCategoryFilter
              ? 'Clear the category filter or add an expense in this category.'
              : 'Add your first expense for this month using the form.'}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-[#E2E8F0]/70">
          {visibleExpenses.map((exp, idx) => {
            const cat = catMap.get(exp.category) || {
              name: 'Uncategorized',
              color: '#64748B',
            };
            return (
              <div
                key={exp.id}
                className={`flex flex-col gap-2 px-5 py-3 transition duration-150 hover:bg-[#EFEBFD]/35 sm:flex-row sm:items-center sm:justify-between ${
                  idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-sm text-[#253141] truncate">{exp.title}</span>
                    <CategoryPill name={cat.name} color={cat.color} size="xs" />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
                    <span>{formatDate(exp.date)}</span>
                    {exp.notes && (
                      <>
                        <span>·</span>
                        <span className="truncate max-w-md">{exp.notes}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="text-sm font-bold text-[#BE123C]">
                    {formatCurrency(exp.amount, currency)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditExpense(exp)}
                      className="rounded-lg p-1.5 text-[#64748B] transition duration-150 hover:bg-[#EFEBFD] hover:text-[#6355B5]"
                      title="Edit expense"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(exp)}
                      className="rounded-lg p-1.5 text-[#64748B] transition duration-150 hover:bg-[#FFE4E8] hover:text-[#BE123C]"
                      title="Delete expense"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Expense"
        message={`Are you sure you want to delete "${deleteTarget?.title}" (${formatCurrency(
          deleteTarget?.amount || 0,
          currency
        )})?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

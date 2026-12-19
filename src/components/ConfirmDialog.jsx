import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { THEME } from '../utils/theme';

/**
 * Confirmation modal before deleting an expense, income, or savings entry.
 */
export default function ConfirmDialog({ open, title, message, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#253141]/35 p-4">
      <div
        className="w-full max-w-sm rounded-[14px] p-6"
        style={{
          backgroundColor: THEME.surface,
          border: `1px solid ${THEME.border}`,
          boxShadow: '0 8px 24px rgba(37, 49, 65, 0.12)',
        }}
      >
        <div className="flex items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: THEME.cards.expenses.iconBg,
              color: THEME.cards.expenses.text,
            }}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold" style={{ color: THEME.text }}>
              {title || 'Confirm Delete'}
            </h3>
            <p className="mt-1 text-sm" style={{ color: THEME.textMuted }}>
              {message || 'Are you sure you want to delete this entry? This action cannot be undone.'}
            </p>
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#253141] transition duration-150 hover:bg-[#F4F6F8]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-[10px] bg-[#BE123C] px-4 py-2 text-sm font-medium text-white transition duration-150 hover:bg-[#9F1239]"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

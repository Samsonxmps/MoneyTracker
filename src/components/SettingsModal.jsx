import React, { useEffect, useState } from 'react';
import { AlertTriangle, Download, RotateCcw, Settings, X } from 'lucide-react';
import { useMoney } from '../store/MoneyContext';
import { formatDate } from '../utils/formatters';

const CURRENCY_OPTIONS = [
  { value: '₹', label: '₹ (INR)' },
  { value: 'AED', label: 'AED (UAE Dirham)' },
  { value: '$', label: '$ (USD)' },
  { value: '€', label: '€ (EUR)' },
  { value: '£', label: '£ (GBP)' },
  { value: '¥', label: '¥ (JPY)' },
];

/**
 * Settings modal: user name, currency, opening balance, last backup status,
 * and "Reset all data" behind a double confirmation.
 */
export default function SettingsModal({ open, onClose }) {
  const { state, dispatch, meta, updateMeta, exportBackup, resetAllData } = useMoney();

  const [userName, setUserName] = useState(meta.userName || '');
  const [currency, setCurrency] = useState(state.settings.currency || '₹');
  const [openingBalance, setOpeningBalance] = useState(String(state.settings.openingBalance || 0));
  const [resetStep, setResetStep] = useState(0); // 0: idle, 1: first confirm, 2: final confirm

  useEffect(() => {
    if (open) {
      setUserName(meta.userName || '');
      setCurrency(state.settings.currency || '₹');
      setOpeningBalance(String(state.settings.openingBalance || 0));
      setResetStep(0);
    }
  }, [open, meta.userName, state.settings.currency, state.settings.openingBalance]);

  if (!open) return null;

  const handleSave = (e) => {
    e.preventDefault();
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: {
        currency,
        openingBalance: Number(openingBalance) || 0,
      },
    });
    updateMeta({ userName: userName.trim() });
    onClose();
  };

  const handleFinalReset = () => {
    resetAllData();
    setResetStep(0);
    onClose();
  };

  const lastBackupLabel = meta.lastBackupAt
    ? formatDate(meta.lastBackupAt.slice(0, 10))
    : 'Never';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#253141]/40 p-4">
      <div className="mm-card w-full max-w-md overflow-hidden">
        <div className="mm-card-header flex items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4 text-[#6355B5]" />
            <h3 className="text-sm font-semibold text-[#253141]">Settings &amp; Data Safety</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#64748B] transition duration-150 hover:bg-[#E2E8F0]/60 hover:text-[#253141]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <form onSubmit={handleSave} className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-[#253141]">Your Name</label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Your name"
                className="mm-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#253141]">Currency</label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="mm-input mt-1 w-full px-3 py-2 text-sm"
                >
                  {CURRENCY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#253141]">
                  Opening Balance ({currency})
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  className="mm-input mt-1 w-full px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="rounded-[10px] border border-[#E2E8F0] px-4 py-2 text-xs font-medium text-[#64748B] transition duration-150 hover:bg-[#F4F6F8]"
              >
                Cancel
              </button>
              <button type="submit" className="mm-btn-primary px-4 py-2 text-xs font-semibold">
                Save Settings
              </button>
            </div>
          </form>

          {/* Backup Status */}
          <div className="flex items-center justify-between rounded-[12px] border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
            <div>
              <p className="text-xs font-semibold text-[#253141]">Local Backup</p>
              <p className="text-[11px] text-[#64748B]">Last backup: {lastBackupLabel}</p>
            </div>
            <button
              type="button"
              onClick={exportBackup}
              className="inline-flex items-center gap-1.5 rounded-[10px] border border-[#DDD6FE] bg-[#EFEBFD] px-3 py-1.5 text-xs font-semibold text-[#6355B5] transition duration-150 hover:bg-[#E4DDFB]"
            >
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </button>
          </div>

          {/* Danger Zone: Double Confirmation Reset */}
          <div className="rounded-[12px] border border-[#FECDD3] bg-[#FFF5F6] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#BE123C]">Reset All Data</p>
                <p className="text-[11px] text-[#64748B]">
                  Permanently clears all local expenses, income, savings, and categories.
                </p>
              </div>
              {resetStep === 0 && (
                <button
                  type="button"
                  onClick={() => setResetStep(1)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-[10px] border border-[#FECDD3] bg-white px-3 py-1.5 text-xs font-semibold text-[#BE123C] transition duration-150 hover:bg-[#FFE4E8]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              )}
            </div>

            {resetStep === 1 && (
              <div className="mt-3 border-t border-[#FECDD3] pt-3">
                <p className="text-xs font-medium text-[#BE123C]">
                  Step 1 of 2: Are you sure you want to erase all your MyMoney data?
                </p>
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setResetStep(0)}
                    className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-medium text-[#64748B]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetStep(2)}
                    className="rounded-lg bg-[#BE123C] px-3 py-1 text-xs font-semibold text-white"
                  >
                    Yes, continue
                  </button>
                </div>
              </div>
            )}

            {resetStep === 2 && (
              <div className="mt-3 border-t border-[#FECDD3] pt-3">
                <div className="flex items-start gap-2 text-xs font-semibold text-[#BE123C]">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>
                    Step 2 of 2 (Final Warning): This cannot be undone unless you have a JSON backup!
                  </span>
                </div>
                <div className="mt-2.5 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setResetStep(0)}
                    className="rounded-lg border border-[#E2E8F0] bg-white px-3 py-1 text-xs font-medium text-[#64748B]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleFinalReset}
                    className="rounded-lg bg-[#9F1239] px-3 py-1 text-xs font-semibold text-white hover:bg-[#881337]"
                  >
                    Permanently Delete All Data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

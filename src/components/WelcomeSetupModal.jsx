import React, { useState } from 'react';
import { ShieldCheck, Upload, Wallet } from 'lucide-react';
import { useMoney } from '../store/MoneyContext';

const CURRENCY_OPTIONS = [
  { value: '₹', label: '₹ (INR)' },
  { value: 'AED', label: 'AED (UAE Dirham)' },
  { value: '$', label: '$ (USD)' },
  { value: '€', label: '€ (EUR)' },
  { value: '£', label: '£ (GBP)' },
  { value: '¥', label: '¥ (JPY)' },
];

/**
 * First-run welcome & setup screen shown when a user opens MyMoney for the first time.
 */
export default function WelcomeSetupModal({ onImportBackupClick }) {
  const { meta, completeSetup } = useMoney();
  const [userName, setUserName] = useState('');
  const [currency, setCurrency] = useState('₹');
  const [openingBalance, setOpeningBalance] = useState('0');

  if (meta.setupCompleted) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    completeSetup({
      userName,
      currency,
      openingBalance: Number(openingBalance) || 0,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#253141]/45 p-4">
      <div className="mm-card w-full max-w-md overflow-hidden">
        <div className="bg-[#253141] px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6355B5] text-white">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">Welcome to MyMoney</h1>
              <p className="text-xs text-[#CBD5E1]">Offline-first Personal Finance Tracker</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-start gap-2.5 rounded-[12px] border border-[#DDD6FE] bg-[#F6F3FF] p-3.5 text-xs text-[#253141]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#6355B5] mt-0.5" />
            <p className="leading-relaxed">
              <strong>Your data stays on this device.</strong> There are no accounts or servers. Use{' '}
              <strong>Export JSON</strong> regularly to keep a backup.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#253141]">Your Name</label>
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Enter your name"
              className="mm-input mt-1 w-full px-3 py-2 text-sm"
              autoFocus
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
                placeholder="0.00"
                className="mm-input mt-1 w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mm-btn-primary w-full px-4 py-2.5 text-sm font-semibold"
          >
            Start Tracking
          </button>

          <div className="border-t border-[#E2E8F0] pt-3 text-center">
            <button
              type="button"
              onClick={onImportBackupClick}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6355B5] transition duration-150 hover:text-[#5346A0]"
            >
              <Upload className="h-3.5 w-3.5" />
              Moving from another device? Import JSON backup
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

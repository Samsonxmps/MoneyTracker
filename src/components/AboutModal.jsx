import React from 'react';
import { ShieldCheck, Wallet, X } from 'lucide-react';

export const APP_VERSION = '1.0.0';

/**
 * Simple About modal for non-technical users.
 */
export default function AboutModal({ open, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#253141]/40 p-4">
      <div className="mm-card w-full max-w-sm overflow-hidden">
        <div className="mm-card-header flex items-center justify-between px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[#253141]">About MyMoney</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#64748B] transition duration-150 hover:bg-[#E2E8F0]/60 hover:text-[#253141]"
            aria-label="Close About dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#253141] text-white">
            <Wallet className="h-6 w-6 text-[#C4B5FD]" />
          </div>

          <div>
            <h4 className="text-lg font-bold text-[#253141]">MyMoney</h4>
            <p className="text-xs font-medium text-[#64748B]">Version {APP_VERSION}</p>
          </div>

          <div className="flex items-start gap-2.5 rounded-[12px] border border-[#DDD6FE] bg-[#F6F3FF] p-3.5 text-left text-xs text-[#253141]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#6355B5] mt-0.5" />
            <p className="leading-relaxed">
              Your data is stored only on this device. Export a backup regularly.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mm-btn-primary w-full px-4 py-2 text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

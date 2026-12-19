import React from 'react';
import CategoryPill from './CategoryPill';
import { formatCurrency } from '../utils/formatters';

/**
 * Category Breakdown card: tinted header, colored pill, amount with (%), and progress bar.
 */
export default function CategoryBreakdownCard({ breakdown, currency = '₹' }) {
  return (
    <div className="mm-card overflow-hidden">
      <div className="mm-card-header px-5 py-3.5">
        <h3 className="text-sm font-semibold text-[#253141]">Category Breakdown</h3>
      </div>

      <div className="p-5">
        {!breakdown || breakdown.length === 0 ? (
          <p className="text-sm text-[#64748B]">No expenses recorded for this period.</p>
        ) : (
          <div className="space-y-3.5">
            {breakdown.map((item) => (
              <div key={item.id}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <CategoryPill name={item.name} color={item.color} />
                  <div className="flex items-baseline gap-2 font-medium text-[#253141]">
                    <span>{formatCurrency(item.amount, currency)}</span>
                    <span className="text-xs text-[#64748B]">({item.percentage.toFixed(1)}%)</span>
                  </div>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#F1F5F9]">
                  <div
                    className="h-full rounded-full transition-all duration-200"
                    style={{
                      width: `${Math.min(100, Math.max(2, item.percentage))}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

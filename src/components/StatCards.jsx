import React from 'react';
import { ArrowDownRight, ArrowUpRight, PiggyBank, Wallet } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { THEME } from '../utils/theme';

/**
 * Row of 4 pastel financial summary stat cards shared by Dashboard 1 and Report Preview / PDF.
 * Uses explicit hex tokens from THEME for 100% html2canvas PDF compatibility.
 */
export default function StatCards({ stats, currency = '₹', compact = false }) {
  const cards = [
    {
      label: 'Total Expenses',
      value: formatCurrency(stats.totalExpenses, currency),
      icon: ArrowUpRight,
      palette: THEME.cards.expenses,
      valueColor: THEME.cards.expenses.text,
    },
    {
      label: 'Total Income',
      value: formatCurrency(stats.totalIncome, currency),
      icon: ArrowDownRight,
      palette: THEME.cards.income,
      valueColor: THEME.cards.income.text,
    },
    {
      label: 'Savings This Month',
      value: formatCurrency(stats.totalSavings, currency),
      icon: PiggyBank,
      palette: THEME.cards.savings,
      valueColor: THEME.cards.savings.text,
    },
    {
      label: 'Available Balance',
      value: formatCurrency(stats.availableBalance, currency),
      icon: Wallet,
      palette: THEME.cards.balance,
      valueColor: stats.availableBalance < 0 ? THEME.cards.expenses.text : THEME.cards.balance.text,
    },
  ];

  return (
    <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 ${compact ? 'gap-3' : ''}`}>
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="relative overflow-hidden rounded-[14px] p-4 transition-all duration-150"
            style={{
              backgroundColor: card.palette.bg,
              border: `1px solid ${card.palette.border}`,
              boxShadow: '0 1px 2px rgba(37, 49, 65, 0.04)',
            }}
          >
            {/* Subtle decorative corner curve */}
            <div
              className="pointer-events-none absolute -right-3 -top-3 h-14 w-14 rounded-full"
              style={{ backgroundColor: card.palette.decor, opacity: 0.22 }}
            />

            <div className="relative flex items-center justify-between gap-2">
              <span
                className="text-[11px] font-semibold uppercase tracking-wider"
                style={{ color: THEME.textMuted }}
              >
                {card.label}
              </span>
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: card.palette.iconBg,
                  color: card.palette.text,
                }}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div
              className="relative mt-2.5 text-xl font-bold tracking-tight sm:text-2xl"
              style={{ color: card.valueColor }}
            >
              {card.value}
            </div>
          </div>
        );
      })}
    </div>
  );
}

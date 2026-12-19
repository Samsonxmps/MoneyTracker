import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatCurrency } from '../utils/formatters';
import { THEME } from '../utils/theme';

function renderPieLabel({ percent }) {
  if (!percent || percent < 0.04) return null;
  return `${(percent * 100).toFixed(0)}%`;
}

/**
 * Donut chart of spending by category, with % labels and legend.
 * Uses explicit hex tokens from THEME for html2canvas compatibility.
 */
export function CategoryDonutChart({ breakdown, currency = '₹', disableAnimation = false }) {
  return (
    <div
      className="overflow-hidden rounded-[14px]"
      style={{
        backgroundColor: THEME.surface,
        border: `1px solid ${THEME.border}`,
        boxShadow: '0 1px 3px rgba(37, 49, 65, 0.04)',
        color: THEME.text,
      }}
    >
      <div
        className="px-5 py-3.5"
        style={{
          backgroundColor: THEME.surfaceTinted,
          borderBottom: `1px solid ${THEME.border}`,
        }}
      >
        <h3 className="text-sm font-semibold" style={{ color: THEME.text }}>
          Spending by Category
        </h3>
      </div>

      <div className="p-5">
        {!breakdown || breakdown.length === 0 ? (
          <div className="flex h-56 items-center justify-center text-sm" style={{ color: THEME.textMuted }}>
            No spending data for this period.
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="h-56 w-full sm:w-56 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={breakdown}
                    dataKey="amount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={82}
                    paddingAngle={2}
                    label={renderPieLabel}
                    labelLine={false}
                    isAnimationActive={!disableAnimation}
                  >
                    {breakdown.map((entry) => (
                      <Cell key={entry.id} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(value, currency)}
                    contentStyle={{
                      borderRadius: '10px',
                      border: `1px solid ${THEME.border}`,
                      fontSize: '12px',
                      color: THEME.text,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <ul className="w-full space-y-2 text-sm">
              {breakdown.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 truncate" style={{ color: THEME.text }}>
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.name}</span>
                  </span>
                  <span className="font-semibold whitespace-nowrap" style={{ color: THEME.text }}>
                    {item.percentage.toFixed(1)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Daily spending trend bar chart (x-axis = days that have spending).
 */
export function DailyTrendBarChart({ dailyData, currency = '₹', disableAnimation = false }) {
  return (
    <div
      className="overflow-hidden rounded-[14px]"
      style={{
        backgroundColor: THEME.surface,
        border: `1px solid ${THEME.border}`,
        boxShadow: '0 1px 3px rgba(37, 49, 65, 0.04)',
        color: THEME.text,
      }}
    >
      <div
        className="px-5 py-3.5"
        style={{
          backgroundColor: THEME.surfaceTinted,
          borderBottom: `1px solid ${THEME.border}`,
        }}
      >
        <h3 className="text-sm font-semibold" style={{ color: THEME.text }}>
          Daily Spending Trend
        </h3>
      </div>

      <div className="p-5">
        {!dailyData || dailyData.length === 0 ? (
          <div className="flex h-56 items-center justify-center text-sm" style={{ color: THEME.textMuted }}>
            No daily spending data for this period.
          </div>
        ) : (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: THEME.textMuted }}
                  axisLine={{ stroke: THEME.border }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: THEME.textMuted }}
                  axisLine={false}
                  tickLine={false}
                  width={currency === 'AED' ? 66 : 54}
                  tickFormatter={(v) => {
                    const prefix = currency === 'AED' ? 'AED ' : currency;
                    return `${prefix}${v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v}`;
                  }}
                />
                <Tooltip
                  formatter={(value) => [formatCurrency(value, currency), 'Spent']}
                  contentStyle={{
                    borderRadius: '10px',
                    border: `1px solid ${THEME.border}`,
                    fontSize: '12px',
                    color: THEME.text,
                  }}
                />
                <Bar
                  dataKey="amount"
                  fill={THEME.accent}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={42}
                  isAnimationActive={!disableAnimation}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Formatting utilities for MyMoney.
 * Ensures consistent Indian currency (₹) and date ("27 Nov 2026") formatting
 * across Dashboard 1, Dashboard 2, and the exported PDF report.
 */

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const MONTH_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * Format a numeric amount using currency-appropriate number grouping with 2 decimal places:
 * - ₹ uses Indian grouping (en-IN): "₹1,00,000.00"
 * - AED uses standard grouping with a space: "AED 100,000.00"
 * - Other currencies use standard grouping (en-US): "$100,000.00"
 */
export function formatCurrency(amount, currency = '₹') {
  const num = Number(amount) || 0;
  const isNegative = num < 0;
  const locale = currency === '₹' ? 'en-IN' : 'en-US';
  const formatted = Math.abs(num).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const prefix = currency === 'AED' ? 'AED ' : currency;
  return `${isNegative ? '-' : ''}${prefix}${formatted}`;
}

/**
 * Format an ISO date string (YYYY-MM-DD) as "27 Nov 2026".
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  if (Number.isNaN(monthIdx) || Number.isNaN(day) || !MONTH_SHORT[monthIdx]) {
    return dateStr;
  }
  return `${day} ${MONTH_SHORT[monthIdx]} ${year}`;
}

/**
 * Format a month key (YYYY-MM) as "November 2026".
 */
export function formatMonthYear(monthKey) {
  if (!monthKey) return '';
  const [year, month] = monthKey.split('-');
  const monthIdx = parseInt(month, 10) - 1;
  if (Number.isNaN(monthIdx) || !MONTH_LONG[monthIdx]) return monthKey;
  return `${MONTH_LONG[monthIdx]} ${year}`;
}

/**
 * Format a date filter object into a human-readable period label.
 */
export function formatPeriodLabel(filter) {
  if (!filter) return '';
  if (filter.mode === 'month') {
    return formatMonthYear(filter.month);
  }
  const start = filter.startDate ? formatDate(filter.startDate) : 'Start';
  const end = filter.endDate ? formatDate(filter.endDate) : 'End';
  return `${start} – ${end}`;
}

/**
 * Return today's local date as YYYY-MM-DD.
 */
export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Return the current local month as YYYY-MM.
 */
export function getCurrentMonthKey() {
  return getTodayISO().slice(0, 7);
}

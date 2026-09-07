/* Replaces: src/utils/formatCurrency.js */

const INR = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

/** 1284.5 -> "₹1,284.50". Accepts number, numeric string, null/undefined. */
export function formatCurrency(value) {
  const n = Number(value);
  if (value === null || value === undefined || Number.isNaN(n)) return '—';
  return INR.format(n);
}

/** 1284.5 -> "1,284.50" (no currency symbol, for table cells with their own ₹). */
export function formatNumber(value, fractionDigits = 2) {
  const n = Number(value);
  if (value === null || value === undefined || Number.isNaN(n)) return '—';
  return n.toLocaleString('en-IN', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
}

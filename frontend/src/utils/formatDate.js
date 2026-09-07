/* Replaces: src/utils/formatDate.js
   Backend sends/accepts plain "YYYY-MM-DD" for dates and ISO datetimes for
   timestamps. Parsed manually (not `new Date("YYYY-MM-DD")`) to avoid UTC
   off-by-one shifts in browsers west of Greenwich. */

const SHORT = { day: '2-digit', month: 'short', year: 'numeric' };
const LONG = { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' };

function toDate(value) {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [y, m, d] = value.split('-').map(Number);
    return new Date(y, m - 1, d);
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "2026-08-15" -> "15 Aug 2026" */
export function formatDate(value) {
  const d = toDate(value);
  return d ? d.toLocaleDateString('en-IN', SHORT) : '—';
}

/** "2026-08-15T06:40:00" -> "15 Aug 2026, 06:40 am" */
export function formatDateTime(value) {
  const d = toDate(value);
  return d ? d.toLocaleString('en-IN', LONG) : '—';
}

/** Date -> "2026-08-15", the shape every backend endpoint expects. */
export function toIsoDate(date) {
  const d = date instanceof Date ? date : toDate(date);
  if (!d) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Today as "YYYY-MM-DD", for default form values and dashboard queries. */
export function todayIso() {
  return toIsoDate(new Date());
}

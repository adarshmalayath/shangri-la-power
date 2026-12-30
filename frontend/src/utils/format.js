// Formatting helpers shared by all pages

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const num = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 });

export const toNumber = (v) => (v === null || v === undefined || v === '' ? 0 : Number(v));

export const money = (v) => gbp.format(toNumber(v));
export const kwh = (v) => `${num.format(toNumber(v))} kWh`;
export const rate = (v, unit = 'kWh') => `${gbp.format(toNumber(v))} / ${unit}`;

const parse = (d) => {
  if (!d) return null;
  // LocalDate "2026-11-18" -> treat as a local date (not UTC)
  if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const [y, m, day] = d.split('-').map(Number);
    return new Date(y, m - 1, day);
  }
  return new Date(d);
};

export const date = (d) =>
  d ? parse(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '–';

export const dateTime = (d) =>
  d
    ? `${date(d)}, ${parse(d).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`
    : '–';

export const monthLabel = (d) =>
  d ? parse(d).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '';

// "20 Oct – 18 Nov 2026"
export const period = (start, end) => {
  if (!start || !end) return '–';
  const s = parse(start);
  const e = parse(end);
  const sameYear = s.getFullYear() === e.getFullYear();
  const startText = s.toLocaleDateString('en-GB', {
    day: '2-digit', month: 'short', ...(sameYear ? {} : { year: 'numeric' }),
  });
  return `${startText} – ${date(end)}`;
};

export const todayIso = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const propertyLabel = (p) =>
  p ? p.charAt(0) + p.slice(1).toLowerCase().replace('_', '-') : '–';

export const firstName = (fullName) => (fullName || '').trim().split(/\s+/)[0] || 'there';

// Pull a readable message out of an axios error ({ error }, { message } or validation map)
export const apiError = (err, fallback = 'Something went wrong. Please try again.') => {
  if (!err?.response) return 'Cannot reach the server. Check that the backend is running.';
  const data = err.response.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data?.error && typeof data.error === 'string') return data.error;
  if (data?.message) return data.message;
  if (data?.errors && typeof data.errors === 'object') return Object.values(data.errors).join(' ');
  return fallback;
};

// Sort newest first by a date field
export const newestFirst = (field) => (a, b) => (parse(b[field]) || 0) - (parse(a[field]) || 0);

// "Demo Resident · demo@myslp.com" for admin tables
export const customerCell = (r) =>
  [r.customerName, r.customerEmail].filter(Boolean).join(' · ') || `Customer #${r.customerId}`;

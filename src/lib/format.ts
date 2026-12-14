// Display helpers. All text that comes from users is rendered by React (escaped), never as HTML.
import { formatDistanceToNowStrict, format } from 'date-fns';

const inr = new Intl.NumberFormat('en-IN');
const compact = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });

export const num = (n: number | null | undefined) => inr.format(Number(n ?? 0));
export const compactNum = (n: number | null | undefined) => compact.format(Number(n ?? 0));
export const rupees = (n: number | null | undefined) => `₹${inr.format(Number(n ?? 0))}`;

const PERIOD: Record<string, string> = { hour: 'hour', day: 'day', week: 'week', month: 'month', year: 'year' };
export function salary(min?: number | null, max?: number | null, period?: string | null) {
  if (!min && !max) return 'Not shown';
  const range = max && max !== min ? `${rupees(min)} – ${rupees(max)}` : rupees(min || max);
  return `${range} / ${PERIOD[period ?? ''] ?? 'month'}`;
}

const toDate = (v: number | string | Date) => (v instanceof Date ? v : new Date(typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : v));

/** "3 hours ago" */
export function ago(v?: number | string | Date | null) {
  if (v == null || v === '') return '—';
  const d = toDate(v);
  return Number.isNaN(d.getTime()) ? '—' : `${formatDistanceToNowStrict(d)} ago`;
}

/** "14 Dec 2026, 10:30" */
export function dateTime(v?: number | string | Date | null) {
  if (v == null || v === '') return '—';
  const d = toDate(v);
  return Number.isNaN(d.getTime()) ? '—' : format(d, 'd MMM yyyy, HH:mm');
}

export function dateOnly(v?: number | string | Date | null) {
  if (v == null || v === '') return '—';
  const d = toDate(v);
  return Number.isNaN(d.getTime()) ? '—' : format(d, 'd MMM yyyy');
}

export const initials = (name?: string | null) =>
  (name || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '?';

export const titleCase = (s?: string | null) => (s || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

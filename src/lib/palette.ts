// Accent colours used beside the brand teal, so each kind of thing has its own colour across the panel:
// workers are blue, employers violet, jobs orange, complaints rose, and so on. Class names are written out in full
// so Tailwind keeps them in the build.

export type Hue = 'teal' | 'emerald' | 'blue' | 'violet' | 'amber' | 'orange' | 'rose' | 'sky' | 'indigo' | 'pink';

interface HueClasses {
  /** Solid gradient tile with a white icon. */
  tile: string;
  /** Pale background with dark text, for small icon chips. */
  soft: string;
  /** Icon colour on a white surface. */
  icon: string;
  /** Horizontal bar fill. */
  bar: string;
  /** Pale vertical bar (chart columns that are not highlighted). */
  column: string;
  /** Blurred corner glow on cards. */
  glow: string;
  /** Card border on hover. */
  hover: string;
  /** Plain colour for SVG (charts). */
  hex: string;
}

export const HUE: Record<Hue, HueClasses> = {
  teal: {
    tile: 'bg-gradient-to-br from-primary to-brand-cyan text-white shadow-md shadow-teal-500/25', soft: 'bg-teal-50 text-teal-700', icon: 'text-teal-600',
    bar: 'bg-gradient-to-r from-primary to-brand-cyan', column: 'bg-teal-100 group-hover:bg-teal-200', glow: 'bg-teal-400/20', hover: 'hover:border-teal-300', hex: '#00A39C',
  },
  emerald: {
    tile: 'bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-md shadow-emerald-500/25', soft: 'bg-emerald-50 text-emerald-700', icon: 'text-emerald-600',
    bar: 'bg-gradient-to-r from-emerald-500 to-green-400', column: 'bg-emerald-100 group-hover:bg-emerald-200', glow: 'bg-emerald-400/20', hover: 'hover:border-emerald-300', hex: '#10B981',
  },
  blue: {
    tile: 'bg-gradient-to-br from-blue-500 to-indigo-500 text-white shadow-md shadow-blue-500/25', soft: 'bg-blue-50 text-blue-700', icon: 'text-blue-600',
    bar: 'bg-gradient-to-r from-blue-500 to-sky-400', column: 'bg-blue-100 group-hover:bg-blue-200', glow: 'bg-blue-400/20', hover: 'hover:border-blue-300', hex: '#3B82F6',
  },
  violet: {
    tile: 'bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-md shadow-violet-500/25', soft: 'bg-violet-50 text-violet-700', icon: 'text-violet-600',
    bar: 'bg-gradient-to-r from-violet-500 to-fuchsia-400', column: 'bg-violet-100 group-hover:bg-violet-200', glow: 'bg-violet-400/20', hover: 'hover:border-violet-300', hex: '#8B5CF6',
  },
  amber: {
    tile: 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/25', soft: 'bg-amber-50 text-amber-700', icon: 'text-amber-600',
    bar: 'bg-gradient-to-r from-amber-500 to-yellow-400', column: 'bg-amber-100 group-hover:bg-amber-200', glow: 'bg-amber-400/20', hover: 'hover:border-amber-300', hex: '#F59E0B',
  },
  orange: {
    tile: 'bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-md shadow-orange-500/25', soft: 'bg-orange-50 text-orange-700', icon: 'text-orange-600',
    bar: 'bg-gradient-to-r from-orange-500 to-amber-400', column: 'bg-orange-100 group-hover:bg-orange-200', glow: 'bg-orange-400/20', hover: 'hover:border-orange-300', hex: '#F97316',
  },
  rose: {
    tile: 'bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/25', soft: 'bg-rose-50 text-rose-700', icon: 'text-rose-600',
    bar: 'bg-gradient-to-r from-rose-500 to-pink-400', column: 'bg-rose-100 group-hover:bg-rose-200', glow: 'bg-rose-400/20', hover: 'hover:border-rose-300', hex: '#F43F5E',
  },
  sky: {
    tile: 'bg-gradient-to-br from-sky-400 to-cyan-500 text-white shadow-md shadow-sky-500/25', soft: 'bg-sky-50 text-sky-700', icon: 'text-sky-600',
    bar: 'bg-gradient-to-r from-sky-500 to-cyan-400', column: 'bg-sky-100 group-hover:bg-sky-200', glow: 'bg-sky-400/20', hover: 'hover:border-sky-300', hex: '#0EA5E9',
  },
  indigo: {
    tile: 'bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-md shadow-indigo-500/25', soft: 'bg-indigo-50 text-indigo-700', icon: 'text-indigo-600',
    bar: 'bg-gradient-to-r from-indigo-500 to-violet-400', column: 'bg-indigo-100 group-hover:bg-indigo-200', glow: 'bg-indigo-400/20', hover: 'hover:border-indigo-300', hex: '#6366F1',
  },
  pink: {
    tile: 'bg-gradient-to-br from-pink-500 to-fuchsia-500 text-white shadow-md shadow-pink-500/25', soft: 'bg-pink-50 text-pink-700', icon: 'text-pink-600',
    bar: 'bg-gradient-to-r from-pink-500 to-rose-400', column: 'bg-pink-100 group-hover:bg-pink-200', glow: 'bg-pink-400/20', hover: 'hover:border-pink-300', hex: '#EC4899',
  },
};

/** Order used when a list needs a different colour per row (e.g. bar charts). */
export const CYCLE: Hue[] = ['teal', 'blue', 'violet', 'orange', 'pink', 'amber', 'emerald', 'sky', 'indigo', 'rose'];
export const cycleHue = (i: number, offset = 0) => CYCLE[(i + offset) % CYCLE.length];

/** @type {import('tailwindcss').Config} */
// Colours follow the Android app (ui/theme/Color.kt): MsCorpres teal on a near-white canvas.
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Noto Sans', 'Noto Sans Devanagari', 'sans-serif'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: { DEFAULT: 'hsl(var(--primary))', foreground: 'hsl(var(--primary-foreground))', soft: 'hsl(var(--primary-soft))' },
        brand: { DEFAULT: '#00B0A8', cyan: '#16C1CD', bright: '#42DDE9', deep: '#003D3A' },
        muted: { DEFAULT: 'hsl(var(--muted))', foreground: 'hsl(var(--muted-foreground))' },
        accent: { DEFAULT: 'hsl(var(--accent))', foreground: 'hsl(var(--accent-foreground))' },
        card: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
        popover: { DEFAULT: 'hsl(var(--card))', foreground: 'hsl(var(--card-foreground))' },
        destructive: { DEFAULT: 'hsl(var(--negative))', foreground: '#fff' },
        positive: { DEFAULT: 'hsl(var(--positive))', soft: 'hsl(var(--positive-soft))' },
        warning: { DEFAULT: 'hsl(var(--warning))', soft: 'hsl(var(--warning-soft))' },
        negative: { DEFAULT: 'hsl(var(--negative))', soft: 'hsl(var(--negative-soft))' },
        neutral: { DEFAULT: 'hsl(var(--neutral))', soft: 'hsl(var(--neutral-soft))' },
      },
      borderRadius: { lg: '14px', md: '10px', sm: '8px', xl: '18px', '2xl': '22px' },
      boxShadow: {
        card: '0 1px 2px rgba(16, 40, 40, 0.05), 0 1px 3px rgba(16, 40, 40, 0.06)',
        lift: '0 8px 24px -8px rgba(0, 82, 78, 0.25)',
      },
      keyframes: {
        shimmer: { '100%': { transform: 'translateX(100%)' } },
        'fade-in': { from: { opacity: 0, transform: 'translateY(4px)' }, to: { opacity: 1, transform: 'none' } },
        progress: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(250%)' } },
      },
      animation: {
        shimmer: 'shimmer 1.4s infinite',
        'fade-in': 'fade-in .25s ease-out',
        progress: 'progress 1.1s ease-in-out infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

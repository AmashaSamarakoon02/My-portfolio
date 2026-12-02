/** @type {import('tailwindcss').Config} */
const c = (v) => `rgb(var(${v}) / <alpha-value>)`;
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: c('--bg'),
        card: c('--card'),
        elevated: c('--elevated'),
        line: c('--line'),
        fg: c('--fg'),
        muted: c('--muted'),
        accent: c('--accent'),
        accent2: c('--accent2'),
        sand: c('--sand'),
        onaccent: c('--on-accent'),
        danger: c('--danger'),
        warn: c('--warn'),
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgb(15 23 42 / 0.04), 0 8px 24px -16px rgb(15 23 42 / 0.16)',
      },
    },
  },
  plugins: [],
};

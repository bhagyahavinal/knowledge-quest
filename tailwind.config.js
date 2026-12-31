/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        kq: {
          bg: 'rgb(var(--kq-bg-rgb) / <alpha-value>)',
          bg2: 'rgb(var(--kq-bg2-rgb) / <alpha-value>)',
          card: 'var(--kq-card)',
          cardHover: 'var(--kq-card-hover)',
          border: 'var(--kq-border)',
          text: 'var(--kq-text)',
          muted: 'var(--kq-text-muted)',
          primary: '#6366F1',
          secondary: '#06B6D4',
          highlight: '#A78BFA',
          success: '#22C55E',
          warning: '#F59E0B',
          danger: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-indigo': '0 0 24px -4px rgba(99, 102, 241, 0.35)',
        'glow-cyan': '0 0 24px -4px rgba(6, 182, 212, 0.35)',
        'glow-violet': '0 0 24px -4px rgba(167, 139, 250, 0.3)',
        'glow-emerald': '0 0 24px -4px rgba(34, 197, 94, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
    },
  },
  plugins: [],
};

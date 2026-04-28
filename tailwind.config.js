/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        sky1: '#7dd3fc',
        sky2: '#38bdf8',
        violet1: '#a78bfa',
        violet2: '#8b5cf6',
        sun: '#fbbf24',
        leaf: '#34d399',
        rose: '#fb7185',
        ink: '#0f172a',
        cardbg: '#ffffff',
        softbg: '#f8fafc',
      },
      boxShadow: {
        pop: '0 8px 24px -6px rgb(99 102 241 / 0.25), 0 4px 8px -2px rgb(0 0 0 / 0.08)',
        soft: '0 2px 8px -2px rgb(0 0 0 / 0.06), 0 4px 16px -4px rgb(0 0 0 / 0.08)',
      },
      fontFamily: {
        sans: ['Nunito', 'ui-rounded', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Fredoka"', 'Nunito', 'ui-rounded', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};

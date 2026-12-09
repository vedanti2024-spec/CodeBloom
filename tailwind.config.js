/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#110F29',
          900: '#19163B',
          850: '#211D4C',
          800: '#2A255E',
        },
        bloom: {
          purple: '#7555D9',
          purpleDark: '#5B3CC4',
          purpleLight: '#A78BFA',
          lavender: '#EDE5FF',
          cream: '#FFF8F4',
          creamSoft: '#FFFDFB',
          blush: '#FDF2F8',
          mint: '#10B981',
          mintDark: '#059669',
          mintSoft: '#E2F6EA',
          blue: '#3B82F6',
          blueSoft: '#E8F1FF',
          amberSoft: '#FFF3DC',
          bg: '#FFF8F4',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'monospace'],
      },
      boxShadow: {
        card: '0 10px 28px -8px rgba(102, 74, 180, 0.12), 0 0 0 1px rgba(117, 85, 217, 0.08)',
        'card-hover': '0 16px 34px -8px rgba(102, 74, 180, 0.18), 0 0 0 1px rgba(117, 85, 217, 0.16)',
        pill: '0 8px 20px -6px rgba(117, 85, 217, 0.45)',
      },
    },
  },
  plugins: [],
};

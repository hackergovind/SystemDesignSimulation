/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        rock: {
          0: '#ffffff',
          50: '#f5f6f6',
          100: '#e5e7e8',
          150: '#dadddd',
          200: '#cfd2d2',
          300: '#adb3b3',
          400: '#838a8d',
          500: '#595f61',
          600: '#4c5152',
          700: '#434647',
          750: '#393b3c',
          800: '#323435',
          900: '#1f2121',
          925: '#161717',
          950: '#0c0d0d',
        },
        cyan: {
          300: '#73e5f6',
          400: '#27cde9',
          500: '#0bb0cf',
        },
        emerald: {
          400: '#00d492',
          500: '#00bc7d',
        },
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Dynamic CSS-variable neutral scale: crisp Light (:root) and n8n Charcoal Dark (html.dark)
        rock: {
          0: 'rgb(var(--rock-0) / <alpha-value>)',
          50: 'rgb(var(--rock-50) / <alpha-value>)',
          100: 'rgb(var(--rock-100) / <alpha-value>)',
          150: 'rgb(var(--rock-150) / <alpha-value>)',
          200: 'rgb(var(--rock-200) / <alpha-value>)',
          300: 'rgb(var(--rock-300) / <alpha-value>)',
          400: 'rgb(var(--rock-400) / <alpha-value>)',
          500: 'rgb(var(--rock-500) / <alpha-value>)',
          600: 'rgb(var(--rock-600) / <alpha-value>)',
          700: 'rgb(var(--rock-700) / <alpha-value>)',
          750: 'rgb(var(--rock-750) / <alpha-value>)',
          800: 'rgb(var(--rock-800) / <alpha-value>)',
          850: 'rgb(var(--rock-850) / <alpha-value>)',
          900: 'rgb(var(--rock-900) / <alpha-value>)',
          925: 'rgb(var(--rock-925) / <alpha-value>)',
          950: 'rgb(var(--rock-950) / <alpha-value>)',
        },
        n8n: {
          300: 'var(--n8n-300)',
          400: '#e1ff00',
          500: '#cce600',
          600: '#a3b800',
        },
        cyan: {
          200: 'var(--n8n-300)',
          300: 'var(--n8n-300)',
          400: '#e1ff00',
          500: '#cce600',
        },
        emerald: {
          300: '#15803d',
          400: '#16a34a',
          500: '#16a34a',
        },
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Light n8n-inspired neutral scale (surfaces = 800-950, borders = 600-750, inks = 0-500)
        rock: {
          0: '#171717',
          50: '#1f2937',
          100: '#262626',
          150: '#374151',
          200: '#404040',
          300: '#525252',
          400: '#6b7280',
          500: '#737373',
          600: '#d4d4d8',
          700: '#e2e4e9',
          750: '#e5e7eb',
          800: '#f3f4f6',
          850: '#f5f6f8',
          900: '#f7f7f8',
          925: '#ffffff',
          950: '#f9fafb',
        },
        n8n: {
          300: '#4d5700',
          400: '#e1ff00',
          500: '#cce600',
          600: '#a3b800',
        },
        cyan: {
          200: '#4d5700',
          300: '#667300',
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

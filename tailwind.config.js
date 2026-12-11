/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        crimson: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
          800: '#9f1239',
          900: '#881337',
          950: '#4c0519',
        },
        burgundy: {
          700: '#701a31',
          800: '#581326',
          900: '#4c0519',
          950: '#2d020d',
        },
        rosebg: {
          50: '#fffafb',
          100: '#fff1f3',
          200: '#ffe4e8',
        },
        charcoal: {
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
          950: '#0b0f19',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(225, 29, 72, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        'soft-lg': '0 10px 30px -4px rgba(225, 29, 72, 0.12), 0 4px 12px -2px rgba(0, 0, 0, 0.05)',
        'soft-xl': '0 20px 40px -6px rgba(225, 29, 72, 0.16), 0 8px 16px -3px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}

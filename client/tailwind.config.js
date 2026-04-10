/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#e6f3fb',
          100: '#c2e0f5',
          500: '#0078d4',
          600: '#006bbf',
          700: '#005a9e',
        },
      },
    },
  },
  plugins: [],
};

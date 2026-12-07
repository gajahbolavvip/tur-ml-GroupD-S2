/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#060A13',
          900: '#0A1020',
          800: '#0F1830',
          700: '#16223F',
          600: '#1F2E52',
          500: '#2C3E69',
        },
        brand: {
          DEFAULT: '#F5B301',
          600: '#D99A00',
        },
        neon: '#38BDF8',
      },
    },
  },
  plugins: [],
}

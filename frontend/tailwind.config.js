/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agri: {
          50: '#f2f8f3',
          100: '#e1f0e4',
          200: '#c5e2cb',
          300: '#9ccaab',
          400: '#6eac80',
          500: '#4a8f5e',
          600: '#397449',
          700: '#2f5d3c',
          800: '#274b32',
          900: '#203e2a',
          950: '#112217',
        },
        earth: {
          50: '#f9f6f0',
          100: '#f0e9dc',
          200: '#e1d2bb',
          300: '#cbb393',
          400: '#b4946e',
          500: '#a38059',
          600: '#8e6c4b',
          700: '#75563d',
          800: '#604634',
          900: '#4f3b2c',
          950: '#2b1f17',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

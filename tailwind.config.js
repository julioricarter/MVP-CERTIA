/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50:  '#f0f4f9',
          100: '#d9e3f0',
          200: '#b3c8e0',
          300: '#7aa3c8',
          400: '#4a7aaa',
          500: '#2d5a8c',
          600: '#1e3a5f',
          700: '#162d4a',
          800: '#0f1f35',
          900: '#091220',
        },
        verified: {
          DEFAULT: '#16a34a',
          light: '#bbf7d0',
          bg: '#f0fdf4',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

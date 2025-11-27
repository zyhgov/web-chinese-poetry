/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    fontFamily: {
      sans: ['OpenAISans'],
      poem: ['MaShanZheng'],
    },
    extend: {
      colors: {
        // 古典配色
        ink: '#1d1d1f',
        paper: '#fbfbfd',
        gold: '#c9a86c',
        vermilion: '#e23c3c',
        jade: '#4a7c59',
        bronze: '#8b634a',
        // 灰度
        gray: {
          50: '#fafafa',
          100: '#f5f5f7',
          200: '#e8e8ed',
          300: '#d2d2d7',
          400: '#afafb2',
          500: '#86868b',
          600: '#6e6e73',
          700: '#424245',
          800: '#2d2d2d',
          900: '#1d1d1f',
        }
      },
    },
  },
  plugins: [],
}
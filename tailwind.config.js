/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts}'],
  theme: {
    extend: {
      colors: {
        paper: '#F4F2EC',
        card: '#FBFAF6',
        ink: '#111614',
        soft: '#5C6360',
        line: '#DCD8CD',
        pine: '#16453B',
        pine2: '#2E6A5B',
        mint: '#DFEAE4',
        clay: '#C5744B',
      },
      fontFamily: {
        display: ['Fraunces', '"Noto Serif SC"', '"Source Han Serif SC"', '"Songti SC"', 'SimSun', 'serif'],
        sans: ['Manrope', '"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'ui-sans-serif', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};

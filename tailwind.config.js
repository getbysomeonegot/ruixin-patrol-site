/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts}'],
  theme: {
    extend: {
      colors: {
        paper: '#F8FAFC',
        card: '#FFFFFF',
        ink: '#0F172A',
        soft: '#475569',
        line: '#DBE7F5',
        pine: '#1E3A8A',
        pine2: '#3B82F6',
        mint: '#DBEAFE',
        clay: '#3B82F6',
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

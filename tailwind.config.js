/** @type {import('tailwindcss').Config} */
export default {
  content: ['./client/index.html', './client/src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#0E1113',
        chassis: '#161B1F',
        elevated: '#1E252B',
        well: '#0A0D0F',
        hairline: '#2A3238',
        highlight: '#3A454D',
        lcd: '#9BBC0F',
        'lcd-bright': '#B2D419',
        'lcd-deep': '#6E8809',
        'lcd-tint': '#253308',
        ink: '#0F1A0A',
        chalk: '#E6ECE8',
        muted: '#8E9AA2',
      },
      fontFamily: {
        display: ['Chakra Petch', 'sans-serif'],
        pixel: ['Silkscreen', 'monospace'],
        monoTab: ['JetBrains Mono', 'monospace'],
        jakarta: ['Plus Jakarta Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

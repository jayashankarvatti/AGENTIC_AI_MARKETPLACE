/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        dark: '#0a0c10',
        'dark-light': '#1a1d24',
        'dark-lighter': '#242a34',
        'algo-teal': '#2dd4c0',
        'algo-green': '#10b981',
        'algo-purple': '#8b5cf6',
        'algo-orange': '#f97316',
      },
      fontFamily: {
        mono: ['IBM Plex Mono', 'monospace'],
        sans: ['Sora', 'sans-serif'],
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(45, 212, 192, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(45, 212, 192, 0.03) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '50px 50px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
    },
  },
  plugins: [],
}

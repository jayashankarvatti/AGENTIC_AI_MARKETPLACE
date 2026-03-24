import type { Config } from 'tailwindcss'
import forms from '@tailwindcss/forms'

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
        'algo-teal': '#00d4aa',
        'algo-green': '#00d4aa',
      },
      fontFamily: {
        'mono': ['IBM Plex Mono', 'monospace'],
        'sora': ['Sora', 'sans-serif'],
      },
      backgroundImage: {
        'grid': 'url(\'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><rect fill="%230a0c10" width="40" height="40"/><path d="M0 0h40v1H0zm0 5h40v1H0zm0 5h40v1H0zm0 5h40v1H0zm0 5h40v1H0zm0 5h40v1H0zm0 5h40v1H0zm0 5h40v1H0z" stroke="%23ffffff" stroke-opacity="%220.05%22"/><path d="M0 0v40h1V0zm5 0v40h1V0zm5 0v40h1V0zm5 0v40h1V0zm5 0v40h1V0zm5 0v40h1V0zm5 0v40h1V0zm5 0v40h1V0z" stroke="%23ffffff" stroke-opacity="%220.05%22"/></svg>\')',
      },
      animation: {
        'pulse-subtle': 'pulse-subtle 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite',
      },
      keyframes: {
        'pulse-subtle': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        'glow': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(0, 212, 170, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(0, 212, 170, 0.6)' },
        },
      },
    },
  },
  plugins: [forms],
} satisfies Config

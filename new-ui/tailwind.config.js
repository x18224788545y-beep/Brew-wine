/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"SF Mono"', 'monospace'],
      },
      colors: {
        sky: {
          50:  '#f0f7ff',
          100: '#e0effe',
          200: '#baddfd',
          300: '#7ec2fc',
          400: '#3aa3f8',
          500: '#0d8ae9',
          600: '#0070c9',
          700: '#0059a3',
          800: '#004b87',
          900: '#003f70',
        },
      },
      borderRadius: {
        'apple': '18px',
        'card': '16px',
      },
      boxShadow: {
        'soft': '0 1px 3px rgba(0,0,0,.04), 0 4px 12px rgba(0,0,0,.04)',
        'medium': '0 1px 3px rgba(0,0,0,.05), 0 8px 24px rgba(0,0,0,.06)',
        'lift': '0 2px 6px rgba(0,0,0,.04), 0 12px 32px rgba(0,0,0,.08)',
        'dark-soft': '0 1px 3px rgba(0,0,0,.3), 0 4px 12px rgba(0,0,0,.2)',
        'dark-lift': '0 2px 6px rgba(0,0,0,.4), 0 12px 32px rgba(0,0,0,.3)',
      },
      animation: {
        'fade-in': 'fadeIn .45s cubic-bezier(.22,1,.36,1)',
        'slide-up': 'slideUp .5s cubic-bezier(.22,1,.36,1)',
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
        'enter': 'enter .35s cubic-bezier(.22,1,.36,1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '.6', transform: 'scale(.85)' },
        },
        enter: {
          '0%': { opacity: '0', transform: 'scale(.97)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}

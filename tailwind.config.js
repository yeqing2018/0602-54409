/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,vue}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'fencing-dark': '#0a1628',
        'fencing-gold': '#d4af37',
        'fencing-red': '#dc2626',
        'fencing-blue': '#2563eb',
        'fencing-wood': '#8B4513',
        'fencing-metal': '#708090',
      },
      fontFamily: {
        cinzel: ['Cinzel', 'serif'],
        orbitron: ['Orbitron', 'sans-serif'],
      },
      animation: {
        'flash': 'flash 0.3s ease-out',
        'score-pop': 'scorePop 0.4s ease-out',
        'sword-strike': 'swordStrike 0.3s ease-out',
        'particle-float': 'particleFloat 2s ease-out forwards',
        'priority-pulse': 'priorityPulse 1.5s ease-in-out infinite',
        'title-glow': 'titleGlow 2s ease-in-out infinite',
      },
      keyframes: {
        flash: {
          '0%': { opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        scorePop: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.4)' },
          '100%': { transform: 'scale(1)' },
        },
        swordStrike: {
          '0%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        particleFloat: {
          '0%': { transform: 'translateY(0) scale(1)', opacity: '1' },
          '100%': { transform: 'translateY(-100px) scale(0)', opacity: '0' },
        },
        priorityPulse: {
          '0%, 100%': { boxShadow: '0 0 5px currentColor' },
          '50%': { boxShadow: '0 0 20px currentColor, 0 0 30px currentColor' },
        },
        titleGlow: {
          '0%, 100%': { textShadow: '0 0 10px rgba(212,175,55,0.5)' },
          '50%': { textShadow: '0 0 25px rgba(212,175,55,0.9), 0 0 40px rgba(212,175,55,0.5)' },
        },
      },
    },
  },
  plugins: [],
};

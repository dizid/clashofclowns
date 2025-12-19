/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        clash: {
          blue: '#1a73e8',
          purple: '#5e35b1',
          gold: '#ffc107',
          dark: '#1a1a2e',
          darker: '#0f0f1a',
        }
      },
      fontFamily: {
        clash: ['Supercell-Magic', 'Comic Sans MS', 'cursive'],
      },
      animation: {
        'shake': 'shake 0.5s ease-in-out',
        'bounce-in': 'bounceIn 0.5s ease-out',
        'float': 'float 2s ease-in-out infinite',
        'rage': 'rage 0.1s ease-in-out infinite',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-10px)' },
          '75%': { transform: 'translateX(10px)' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0)', opacity: '0' },
          '50%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        rage: {
          '0%, 100%': { transform: 'translateX(0) rotate(0)' },
          '50%': { transform: 'translateX(2px) rotate(1deg)' },
        },
      }
    },
  },
  plugins: [],
}

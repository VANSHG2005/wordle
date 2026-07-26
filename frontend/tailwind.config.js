/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--color-background)',
        surface: 'var(--color-surface)',
        primary: 'var(--color-primary)',
        accent: 'var(--color-accent)',
        ink: 'var(--color-text)',
        correct: 'var(--color-correct)',
        present: 'var(--color-present)',
        absent: 'var(--color-absent)',
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      keyframes: {
        flip: {
          '0%': { transform: 'rotateX(0deg)' },
          '50%': { transform: 'rotateX(90deg)' },
          '100%': { transform: 'rotateX(0deg)' },
        },
        shake: {
          '10%, 90%': { transform: 'translateX(-1px)' },
          '20%, 80%': { transform: 'translateX(2px)' },
          '30%, 50%, 70%': { transform: 'translateX(-4px)' },
          '40%, 60%': { transform: 'translateX(4px)' },
        },
        pop: {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)' },
        },
        bounceIn: {
          '0%, 100%': { transform: 'translateY(0)' },
          '25%': { transform: 'translateY(-14px)' },
          '50%': { transform: 'translateY(0)' },
          '75%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        flip: 'flip 0.5s ease',
        shake: 'shake 0.5s ease',
        pop: 'pop 0.1s ease',
        bounceIn: 'bounceIn 0.9s ease',
      },
    },
  },
  plugins: [],
};

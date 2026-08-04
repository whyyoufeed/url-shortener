/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#16231a',
        'ink-soft': '#4c5b4f',
        'ink-faint': '#8b968b',
        canvas: '#f2f4ef',
        surface: '#ffffff',
        border: '#e2e7dd',
        // Forest green — the product's core identity.
        primary: {
          DEFAULT: '#1f6b3b',
          dark: '#164e2b',
          light: '#e3efe6',
        },
        // Warm amber — a restrained counterpoint to the green.
        accent: {
          DEFAULT: '#c68a3c',
          bright: '#e0a856',
          light: '#f4ecdd',
          dark: '#8a5e22',
        },
        danger: {
          DEFAULT: '#bd4436',
          light: '#f8e9e7',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      keyframes: {
        collapse: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.06)' },
          '100%': { transform: 'scale(1)' },
        },
        drawline: {
          '0%': { strokeDashoffset: '32' },
          '100%': { strokeDashoffset: '0' },
        },
      },
      animation: {
        collapse: 'collapse 0.35s ease-out',
        pop: 'pop 0.28s ease-in-out',
        drawline: 'drawline 0.6s ease-out forwards',
      },
    },
  },
  plugins: [],
};

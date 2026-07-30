/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#202532',
        'ink-soft': '#656b78',
        'ink-faint': '#9b9ca4',
        canvas: '#f8f6f2',
        surface: '#ffffff',
        border: '#e8e6ec',
        primary: {
          DEFAULT: '#6953d7',
          dark: '#5543b6',
          light: '#f0edff',
        },
        // Warm coral — bright tones for decorative fills, `dark` for readable text.
        accent: {
          DEFAULT: '#ee897a',
          bright: '#ffbcb2',
          light: '#faede5',
          dark: '#b8543f',
        },
        danger: {
          DEFAULT: '#d3453b',
          light: '#fceae9',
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
      },
      animation: {
        collapse: 'collapse 0.35s ease-out',
        pop: 'pop 0.28s ease-in-out',
      },
    },
  },
  plugins: [],
};

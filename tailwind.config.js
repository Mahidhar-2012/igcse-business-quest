/** @type {import('tailwindcss').Config} */
// Neutral greys come from CSS variables so every screen follows the light and dark themes (see src/index.css).
const slate = Object.fromEntries([50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((n) => [n, `var(--sl-${n})`]));

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Atkinson Hyperlegible Next"', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'], display: ['"Atkinson Hyperlegible Next"', 'ui-sans-serif', 'system-ui', 'sans-serif'], hand: ['Caveat', 'cursive'] },
      colors: {
        slate,
        ink: 'var(--ink)',
        brand: { DEFAULT: 'var(--brand)', dark: 'var(--brand-dark)', soft: 'var(--brand-soft)' },
        hl: { yellow: 'var(--hl-yellow)', pink: 'var(--hl-pink)', green: 'var(--hl-green)', blue: 'var(--hl-blue)' },
        redpen: 'var(--red-pen)',
        sky: { quest: 'var(--accent)', questDark: 'var(--accent-dark)' },
      },
    },
  },
  plugins: [],
};

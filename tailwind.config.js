/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FFFDF9',
        sand: '#FDF3E7',
        'sand-dark': '#F0DFC9',
        palm: '#1D6FA5',
        'palm-light': '#3A9AD9',
        sage: '#2A84B8',
        gold: '#E89D24',
        'gold-light': '#F9D58B',
        terracotta: '#F06A4E',
        ink: '#14324A',
        stone: '#536D82',
        coral: {
          50: '#FEF0EC',
          100: '#FCD9D0',
          400: '#F4846B',
          500: '#F06A4E',
          600: '#D95439',
          700: '#B84029',
        },
        ocean: {
          50: '#E8F3FA',
          100: '#CCE4F5',
          400: '#3A9AD9',
          500: '#1D6FA5',
          600: '#165785',
          700: '#104166',
        },
        sun: {
          50: '#FEF7E6',
          100: '#FCEBC4',
          400: '#F5C156',
          500: '#F2B138',
          600: '#D9941C',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.2em',
      },
      boxShadow: {
        card: '0 1px 2px rgba(20, 50, 74, 0.06), 0 8px 24px rgba(20, 50, 74, 0.08)',
        lift: '0 4px 12px rgba(20, 50, 74, 0.10), 0 16px 40px rgba(20, 50, 74, 0.14)',
      },
    },
  },
  plugins: [],
};

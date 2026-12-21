/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        sand: '#F2ECE1',
        'sand-dark': '#E4DACB',
        palm: '#1B3B2B',
        'palm-light': '#2B533F',
        sage: '#4A6B57',
        gold: '#B8935A',
        'gold-light': '#D4B788',
        terracotta: '#B66849',
        ink: '#1F2421',
        stone: '#5C635E',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.2em',
      },
    },
  },
  plugins: [],
};

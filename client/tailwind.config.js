export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { cream: '#FFF8EC', maroon: { DEFAULT: '#800020', dark: '#5E0017' }, gold: '#C9A24B', blush: '#F8DDE2' },
    fontFamily: { serif: ['"Playfair Display"', 'serif'], sans: ['Inter', 'system-ui', 'sans-serif'] },
  } },
  plugins: [],
};

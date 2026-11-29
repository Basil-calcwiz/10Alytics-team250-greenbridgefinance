/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          950: '#07140f',
          900: '#0B1F1A',
          800: '#10302A',
          700: '#17463C'
        },
        sage: '#F3F7F5'
      },
      fontFamily: {
        sans: ['"Geist Variable"', '"Geist"', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif']
      },
      letterSpacing: {
        tightest: '-0.04em',
        tighter: '-0.025em',
        tight:   '-0.015em',
        normal:  '0em',
        wide:    '0.02em',
        wider:   '0.05em',
        widest:  '0.1em'
      }
    }
  },
  plugins: []
};

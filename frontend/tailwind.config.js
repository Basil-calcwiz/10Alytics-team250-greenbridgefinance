/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Geist Variable"', '"Geist"', '"Jost"', 'system-ui', '-apple-system', 'sans-serif'],
        cta: ['"Agrave Pro"', '"Jost"', '"Geist Variable"', 'sans-serif']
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

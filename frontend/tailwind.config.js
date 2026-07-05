/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: '#CC0029',
        body: '#E6E9ED',
        gray: {
          10: '#F5F6F7',
          15: '#E6E9ED',
          20: '#D1D8E0',
          30: '#BCC4CF',
          50: '#7C8591',
          60: '#6D7682',
          70: '#4B525C',
          80: '#383D45',
          90: '#13151A',
        },
        blue: {
          50: '#1C7BFF',
          60: '#0763ED',
        },
        error: {
          10: '#FFF2F5',
          60: '#E61740',
        },
        warning: {
          10: '#FFF5E8',
          60: '#F27500',
          65: '#CC5F00',
        },
        success: {
          10: '#EBFAF5',
          15: '#D2F7EB',
          70: '#007352',
        },
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' }, screens: { '2xl': '1200px' } },
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef8ff', 100: '#d9efff', 200: '#bce3ff', 300: '#8ed1ff', 400: '#4bb6fc',
          500: '#1e96f0', 600: '#0a74d1', 700: '#095fad', 800: '#0d518f', 900: '#114476',
        },
        ink: {
          50: '#f6f7fb', 100: '#eceef5', 200: '#d6dae7', 300: '#b2b9cf', 400: '#8790ac',
          500: '#646e8d', 600: '#4b5472', 700: '#363e5a', 800: '#1c2238', 850: '#151a2d', 900: '#0d1122', 950: '#080b17',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(16,24,40,.04), 0 4px 16px -4px rgba(16,24,40,.08)',
        lift: '0 2px 4px rgba(16,24,40,.04), 0 16px 40px -12px rgba(10,116,209,.22)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        'fade-in': { from: { opacity: '0', transform: 'translateY(-2px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
      },
      animation: { 'fade-in': 'fade-in .15s ease-out', float: 'float 6s ease-in-out infinite', marquee: 'marquee 60s linear infinite' },
      // marquee: content is rendered twice, so moving by -50% loops seamlessly
    },
  },
  // phone: only on phones and tablets (narrow screen, or no mouse), never on a laptop. Same rule as src/hooks/usePhone.ts.
  plugins: [({ addVariant }) => addVariant('phone', '@media (max-width: 639px), (any-hover: none)')],
};

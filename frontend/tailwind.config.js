/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        navy: '#071B2C',
        midnight: '#0B2438',
        surface: '#0F2D45',
        surfaceAlt: '#133652',
        glacier: '#38BDF8',
        ice: '#67E8F9',
        tealBrand: '#14B8A6',
        envGreen: '#34D399',
        ink: '#F8FAFC',
        mutedText: '#A7B8C8',
        warn: '#F59E0B',
        danger: '#EF4444',
      },
      boxShadow: {
        card: '0 8px 32px rgba(2, 12, 22, 0.35)',
        glow: '0 0 28px rgba(56, 189, 248, 0.16)',
      },
    },
  },
  plugins: [],
};

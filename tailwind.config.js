/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        forge: {
          abyss: '#080713',
          panel: '#120D24',
          deep: '#21123B',
          violet: '#8B5CF6',
          lavender: '#A78BFA',
          cyan: '#22D3EE',
          ice: '#F8FAFC',
        },
        brand: {
          50: '#f3f0ff',
          500: '#8B5CF6',
          600: '#7c3aed',
          700: '#6d28d9',
        }
      },
      animation: {
        'slow-spin': 'spin 22s linear infinite',
        marquee: 'marquee 36s linear infinite',
      },
      keyframes: {
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}

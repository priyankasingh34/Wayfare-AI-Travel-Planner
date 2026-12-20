/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0F2438',
          50: '#EAF0F5',
          100: '#CBD9E5',
          200: '#9FB6CB',
          300: '#6E8FAD',
          400: '#436E90',
          500: '#26516F',
          600: '#1C3F58',
          700: '#152F43',
          800: '#10233A',
          900: '#0A1826'
        },
        teal: {
          DEFAULT: '#0E6F6B',
          50: '#E6F5F4',
          100: '#C1E5E2',
          200: '#93D2CD',
          300: '#5EBBB4',
          400: '#33A69D',
          500: '#0E6F6B',
          600: '#0B5C59',
          700: '#094A47',
          800: '#073836',
          900: '#052625'
        },
        sand: {
          DEFAULT: '#F7F4EE',
          50: '#FFFFFF',
          100: '#FDFCFA',
          200: '#F7F4EE',
          300: '#EFE9DC',
          400: '#E4DAC5'
        },
        gold: {
          DEFAULT: '#E8A33D',
          50: '#FDF4E6',
          100: '#FAE5C0',
          200: '#F4CD85',
          300: '#EEB562',
          400: '#E8A33D',
          500: '#CC8620',
          600: '#A66A19'
        },
        leaf: {
          DEFAULT: '#4C9A6A',
          100: '#DCEFE2',
          400: '#4C9A6A',
          600: '#367A4E'
        }
      },
      fontFamily: {
        display: ['"Fraunces"', 'ui-serif', 'Georgia', 'serif'],
        body: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace']
      },
      boxShadow: {
        soft: '0 2px 8px rgba(15, 36, 56, 0.06)',
        card: '0 8px 24px rgba(15, 36, 56, 0.08)',
        lift: '0 20px 40px rgba(15, 36, 56, 0.14)',
        glow: '0 0 0 4px rgba(232, 163, 61, 0.18)'
      },
      borderRadius: {
        xl2: '1.25rem',
        xl3: '1.75rem'
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' }
        },
        dashmove: {
          to: { strokeDashoffset: '-1000' }
        }
      },
      animation: {
        floaty: '6s ease-in-out infinite floaty',
        dashmove: 'dashmove 60s linear infinite'
      }
    }
  },
  plugins: []
}

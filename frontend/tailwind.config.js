/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'SF Pro Display', 'Geist', 'Manrope', 'system-ui', 'sans-serif'],
        mono: ['SF Mono', 'Fira Code', 'Geist Mono', 'monospace'],
      },

      colors: {
        bg: {
          0: '#090909',
          1: '#101114',
          2: '#121418',
          3: '#17191D',
          4: '#1C1E24',
          5: '#202328',
        },
        silver: {
          dim:     '#7A7A7A',
          DEFAULT: '#A8A8A8',
          mid:     '#C0C0C0',
          bright:  '#E2E2E2',
          pure:    '#F0F0F0',
        },
        gunmetal: {
          deep:    '#1E2028',
          DEFAULT: '#2C2E36',
          mid:     '#3A3C46',
          light:   '#4A4C58',
        },
        glass: {
          DEFAULT: 'rgba(255,255,255,0.06)',
          hover:   'rgba(255,255,255,0.085)',
          heavy:   'rgba(255,255,255,0.10)',
        },
        // Kept for any residual component references
        purple: {
          DEFAULT: '#7C7C8A',
          light:   '#9A9AAA',
          dark:    '#5A5A68',
        },
        rose: {
          DEFAULT: '#9A8A8A',
          light:   '#B09898',
          dark:    '#786868',
        },
      },

      fontSize: {
        '2xs': ['11px', { lineHeight: '1.4' }],
        xs:    ['13px', { lineHeight: '1.45' }],
        sm:    ['14px', { lineHeight: '1.5' }],
        base:  ['15px', { lineHeight: '1.55' }],
        md:    ['16px', { lineHeight: '1.5' }],
        lg:    ['17px', { lineHeight: '1.5' }],
        xl:    ['19px', { lineHeight: '1.4' }],
        '2xl': ['22px', { lineHeight: '1.35' }],
        '3xl': ['26px', { lineHeight: '1.3' }],
        '4xl': ['30px', { lineHeight: '1.2' }],
        '5xl': ['36px', { lineHeight: '1.15' }],
      },

      borderRadius: {
        xs:    '6px',
        sm:    '10px',
        md:    '14px',
        lg:    '18px',
        xl:    '22px',
        '2xl': '28px',
        '3xl': '36px',
      },

      boxShadow: {
        xs:       '0 1px 4px rgba(0,0,0,0.30)',
        sm:       '0 2px 8px rgba(0,0,0,0.35)',
        md:       '0 4px 16px rgba(0,0,0,0.40)',
        lg:       '0 8px 28px rgba(0,0,0,0.45)',
        xl:       '0 16px 48px rgba(0,0,0,0.50)',
        glass:    '0 10px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)',
        'glass-hover': '0 14px 48px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.10)',
        glow:     '0 0 20px rgba(200,200,200,0.08)',
        'glow-md':'0 0 40px rgba(200,200,200,0.12)',
        inner:    'inset 0 1px 0 rgba(255,255,255,0.06)',
      },

      backgroundImage: {
        'silver':         'linear-gradient(135deg, #D4D4D4 0%, #8C8C8C 50%, #B0B0B0 100%)',
        'silver-hover':   'linear-gradient(135deg, #E2E2E2 0%, #9A9A9A 50%, #C2C2C2 100%)',
        'dark-gradient':  'linear-gradient(180deg, #121418 0%, #090909 100%)',
        'glass-shine':    'linear-gradient(135deg, rgba(255,255,255,0.10) 0%, transparent 60%)',
        'surface':        'linear-gradient(135deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.03) 100%)',
      },

      backdropBlur: {
        xs:    '4px',
        sm:    '8px',
        md:    '16px',
        lg:    '24px',
        xl:    '36px',
        '2xl': '48px',
      },

      keyframes: {
        'fade-in':  { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'scale-in': { from: { opacity: '0', transform: 'scale(0.94)' }, to: { opacity: '1', transform: 'scale(1)' } },
        shimmer:    { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(200%)' } },
        'bar-wave': { '0%,100%': { transform: 'scaleY(0.35)' }, '50%': { transform: 'scaleY(1)' } },
        float:      { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-5px)' } },
        'glow-pulse': { '0%,100%': { boxShadow: '0 0 12px rgba(200,200,200,0.06)' }, '50%': { boxShadow: '0 0 24px rgba(200,200,200,0.14)' } },
      },

      animation: {
        'fade-in':    'fade-in 0.22s ease-out',
        'slide-up':   'slide-up 0.28s cubic-bezier(0.23,1,0.32,1)',
        'scale-in':   'scale-in 0.22s cubic-bezier(0.34,1.56,0.64,1)',
        'shimmer':    'shimmer 2s cubic-bezier(0.4,0,0.6,1) infinite',
        'bar-wave':   'bar-wave 1s ease-in-out infinite',
        float:        'float 3s ease-in-out infinite',
        'glow-pulse': 'glow-pulse 2.5s ease-in-out infinite',
      },

      transitionTimingFunction: {
        spring: 'cubic-bezier(0.34,1.56,0.64,1)',
        snappy: 'cubic-bezier(0.23,1,0.32,1)',
      },
    },
  },
  plugins: [],
};

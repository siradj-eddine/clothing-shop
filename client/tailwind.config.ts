import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand palette — Sartorial Midnight
        navy: {
          DEFAULT: '#14213D',
          light: '#1E2C4F',
          deep: '#0F1A31',
        },
        camel: {
          DEFAULT: '#C69C6D',
          dark: '#A97E4F',
          light: '#DBBE96',
        },
        ivory: '#FBF8F3',
        sand: '#F3EEE5',
        muted: '#5A6172',

        // Semantic tokens (kept so existing token-based code adapts)
        primary: '#14213D',
        'on-primary': '#FBF8F3',
        accent: '#C69C6D',
        'on-accent': '#14213D',
        background: '#FBF8F3',
        'on-background': '#14213D',
        surface: '#FFFFFF',
        'on-surface': '#1B2440',
        'surface-variant': '#F3EEE5',
        'on-surface-variant': '#5A6172',
        outline: '#E7DFD1',
        'outline-variant': '#F0EAE0',
        error: '#C0392B',
        'on-error': '#FFFFFF',
        'secondary-container': '#F3EEE5',
        'on-secondary-container': '#14213D',
        'surface-container-low': '#F7F3EC',
        'surface-container-lowest': '#FFFFFF',
      },
      spacing: {
        'margin-mobile': '20px',
        'margin-desktop': '48px',
        'container-max': '1440px',
        gutter: '32px',
        base: '8px',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-fraunces)', 'Georgia', 'Cambria', 'serif'],
        // Legacy role-based keys (still referenced in a few places)
        'label-md': ['var(--font-inter)', 'sans-serif'],
        'body-lg': ['var(--font-inter)', 'sans-serif'],
        'label-sm': ['var(--font-inter)', 'sans-serif'],
        'display-lg': ['var(--font-fraunces)', 'serif'],
        'headline-sm': ['var(--font-fraunces)', 'serif'],
        'title-lg': ['var(--font-fraunces)', 'serif'],
        'headline-md': ['var(--font-fraunces)', 'serif'],
        'body-md': ['var(--font-inter)', 'sans-serif'],
        'display-lg-mobile': ['var(--font-fraunces)', 'serif'],
      },
      fontSize: {
        'label-md': ['14px', { lineHeight: '20px', letterSpacing: '0.01em', fontWeight: '500' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'label-sm': ['12px', { lineHeight: '16px', fontWeight: '600' }],
        'display-lg': ['48px', { lineHeight: '56px', letterSpacing: '-0.02em', fontWeight: '600' }],
        'headline-sm': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'title-lg': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'headline-md': [
          '30px',
          { lineHeight: '38px', letterSpacing: '-0.01em', fontWeight: '600' },
        ],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'display-lg-mobile': [
          '36px',
          { lineHeight: '44px', letterSpacing: '-0.02em', fontWeight: '600' },
        ],
      },
      borderRadius: {
        none: '0px',
        sm: '0.25rem', // 4px
        DEFAULT: '0.375rem', // 6px
        md: '0.5rem', // 8px
        lg: '0.625rem', // 10px
        xl: '0.875rem', // 14px
        '2xl': '1.125rem', // 18px
        '3xl': '1.5rem', // 24px
        full: '9999px',
      },
    },
  },
  plugins: [],
};

export default config;

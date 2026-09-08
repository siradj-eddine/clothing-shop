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
        primary: '#000000',
        'on-primary': '#ffffff',
        background: '#ffffff',
        'on-background': '#000000',
        surface: '#ffffff',
        'on-surface': '#000000',
        'surface-variant': '#f8f8f8',
        'on-surface-variant': '#444444',
        outline: '#e5e5e5',
        'outline-variant': '#f0f0f0',
        error: '#d00000',
        'on-error': '#ffffff',
        'secondary-container': '#f8f8f8',
        'on-secondary-container': '#000000',
        'surface-container-low': '#fafafa',
        'surface-container-lowest': '#ffffff',
      },
      spacing: {
        'margin-mobile': '20px',
        'margin-desktop': '48px',
        'container-max': '1440px',
        gutter: '32px',
        base: '8px',
      },
      fontFamily: {
        'label-md': ['var(--font-inter)', 'sans-serif'],
        'body-lg': ['var(--font-inter)', 'sans-serif'],
        'label-sm': ['var(--font-inter)', 'sans-serif'],
        'display-lg': ['var(--font-jost)', 'sans-serif'],
        'headline-sm': ['var(--font-jost)', 'sans-serif'],
        'title-lg': ['var(--font-jost)', 'sans-serif'],
        'headline-md': ['var(--font-jost)', 'sans-serif'],
        'body-md': ['var(--font-inter)', 'sans-serif'],
        'display-lg-mobile': ['var(--font-jost)', 'sans-serif'],
      },
      fontSize: {
        'label-md': ['14px', { lineHeight: '20px', letterSpacing: '0.01em', fontWeight: '500' }],
        'body-lg': ['18px', { lineHeight: '28px', fontWeight: '400' }],
        'label-sm': ['12px', { lineHeight: '16px', fontWeight: '600' }],
        'display-lg': ['48px', { lineHeight: '56px', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline-sm': ['24px', { lineHeight: '32px', fontWeight: '600' }],
        'title-lg': ['20px', { lineHeight: '28px', fontWeight: '600' }],
        'headline-md': [
          '30px',
          { lineHeight: '38px', letterSpacing: '-0.01em', fontWeight: '600' },
        ],
        'body-md': ['16px', { lineHeight: '24px', fontWeight: '400' }],
        'display-lg-mobile': [
          '36px',
          { lineHeight: '44px', letterSpacing: '-0.02em', fontWeight: '700' },
        ],
      },
      borderRadius: {
        DEFAULT: '0px',
        lg: '0px',
        xl: '0px',
        '2xl': '0px',
        '3xl': '0px',
        full: '9999px',
      },
    },
  },
  plugins: [],
};

export default config;

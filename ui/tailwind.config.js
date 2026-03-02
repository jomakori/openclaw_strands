/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Background
        background: 'hsl(220 14% 9%)',
        surface: 'hsl(220 14% 12%)',
        surfaceLight: 'hsl(220 14% 16%)',
        surfaceDark: 'hsl(220 14% 6%)',

        // Text
        textPrimary: 'hsl(0 0% 98%)',
        textSecondary: 'hsl(220 5% 70%)',
        textTertiary: 'hsl(220 5% 50%)',

        // Primary
        primary: 'hsl(210 100% 60%)',
        primaryLight: 'hsl(210 100% 70%)',
        primaryDark: 'hsl(210 100% 50%)',

        // Accent
        accent: 'hsl(280 80% 65%)',

        // Semantic
        success: 'hsl(145 70% 50%)',
        warning: 'hsl(40 100% 60%)',
        danger: 'hsl(0 85% 60%)',

        // Border
        border: 'hsl(220 14% 20%)',
        borderLight: 'hsl(220 14% 25%)',
        borderDark: 'hsl(220 14% 15%)',
      },
      spacing: {
        xs: '0.25rem',
        sm: '0.5rem',
        md: '1rem',
        lg: '1.5rem',
        xl: '2rem',
        '2xl': '3rem',
        '3xl': '4rem',
      },
      borderRadius: {
        sm: '0.375rem',
        md: '0.75rem',
        lg: '1rem',
        xl: '1.5rem',
        full: '9999px',
      },
      boxShadow: {
        sm: '0 1px 3px rgba(0, 0, 0, 0.3)',
        md: '0 4px 24px rgba(0, 0, 0, 0.5)',
        lg: '0 12px 48px rgba(0, 0, 0, 0.7)',
        inner: 'inset 0 2px 8px rgba(0, 0, 0, 0.3)',
      },
      fontFamily: {
        sans: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
      },
      fontSize: {
        xs: '0.75rem',
        sm: '0.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
      },
      fontWeight: {
        normal: '400',
        medium: '500',
        semibold: '600',
        bold: '700',
      },
      lineHeight: {
        tight: '1.25',
        normal: '1.5',
        relaxed: '1.75',
      },
      animation: {
        'fade-in': 'fadeIn 150ms ease-out',
        'slide-up': 'slideUp 300ms ease-out',
        'slide-down': 'slideDown 300ms ease-out',
        'scale-in': 'scaleIn 200ms ease-out',
        'spring-in': 'springIn 500ms cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        springIn: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      zIndex: {
        overlay: '10',
        dropdown: '20',
        sticky: '30',
        modal: '40',
        popover: '50',
        toast: '60',
        tooltip: '70',
      },
      screens: {
        xs: '320px',
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
      },
    },
  },
  plugins: [],
}

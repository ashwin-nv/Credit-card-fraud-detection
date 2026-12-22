/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        aegis: {
          burgundy: '#97144D',
          'burgundy-deep': '#650D35',
          'burgundy-hover': '#7E1040',
          navy: '#10233F',
          'navy-soft': '#1B3358',
          pink: '#D63384',
          'pink-light': '#FDF0F6',
          'pink-border': '#F3C7DC',
          bg: '#F7F9FC',
          surface: '#FFFFFF',
          text: '#1A2433',
          muted: '#64748B',
          border: '#E2E8F0',
        },
        status: {
          success: '#15803D',
          warning: '#D97706',
          danger: '#DC2626',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        heading: ['Manrope', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16, 35, 63, 0.04), 0 4px 12px rgba(16, 35, 63, 0.03)',
        'card-hover': '0 4px 12px rgba(16, 35, 63, 0.08), 0 12px 24px rgba(16, 35, 63, 0.04)',
        header: '0 1px 3px rgba(16, 35, 63, 0.05)',
        button: '0 2px 6px rgba(151, 20, 77, 0.22)',
      }
    },
  },
  plugins: [],
};

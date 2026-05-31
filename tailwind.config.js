/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: '#E6F0FF',
          100: '#BEDAFF',
          200: '#94C2FF',
          300: '#6AA7FF',
          400: '#408DFF',
          500: '#165DFF',
          600: '#0E4BD6',
          700: '#0A3AA3',
          800: '#062970',
          900: '#02183D',
        },
        accent: {
          50: '#FFF4E6',
          100: '#FFE0B8',
          200: '#FFC98A',
          300: '#FFB15C',
          400: '#FF9A2E',
          500: '#FF7D00',
          600: '#D66800',
          700: '#A35000',
          800: '#703800',
          900: '#3D2000',
        },
        dark: {
          50: '#F1F5F9',
          100: '#E2E8F0',
          200: '#CBD5E1',
          300: '#94A3B8',
          400: '#64748B',
          500: '#475569',
          600: '#334155',
          700: '#1E293B',
          800: '#0F172A',
          900: '#020617',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(22, 93, 255, 0.5)',
        'glow-orange': '0 0 20px rgba(255, 125, 0, 0.5)',
        'glow-strong': '0 0 40px rgba(22, 93, 255, 0.6)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};

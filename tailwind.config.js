/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        titanium: {
          950: '#06080c',
          900: '#0b0f17',
          850: '#111723',
          800: '#171f2e',
          750: '#1d273a',
          700: '#26334a',
          600: '#334155',
          500: '#64748b',
          400: '#94a3b8',
          300: '#cbd5e1',
          200: '#e2e8f0',
          100: '#f1f5f9',
          50: '#f8fafc',
        },
        slateBorder: '#1e293b',
        slateBorderHover: '#334155',
        systemCyan: {
          DEFAULT: '#0284c7',
          glow: 'rgba(56, 189, 248, 0.25)',
          light: '#38bdf8',
          dark: '#0369a1',
        },
        systemBlue: {
          DEFAULT: '#3b82f6',
          glow: 'rgba(59, 130, 246, 0.25)',
          light: '#60a5fa',
        },
        systemViolet: {
          DEFAULT: '#8b5cf6',
          glow: 'rgba(139, 92, 246, 0.25)',
          light: '#a78bfa',
        },
        systemAmber: {
          DEFAULT: '#f59e0b',
          glow: 'rgba(245, 158, 11, 0.25)',
          light: '#fbbf24',
        },
        systemEmerald: {
          DEFAULT: '#10b981',
          glow: 'rgba(16, 185, 129, 0.25)',
          light: '#34d399',
        },
        systemRose: {
          DEFAULT: '#f43f5e',
          glow: 'rgba(244, 63, 94, 0.25)',
          light: '#fb7185',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        display: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 20px -5px rgba(56, 189, 248, 0.25)',
        'glow-violet': '0 0 20px -5px rgba(139, 92, 246, 0.25)',
        'glow-amber': '0 0 20px -5px rgba(245, 158, 11, 0.25)',
        'titanium': '0 4px 20px -2px rgba(0, 0, 0, 0.7), 0 0 0 1px rgba(255, 255, 255, 0.05)',
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.2s ease-out forwards',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}

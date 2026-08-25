/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0a0a0f',
          soft: '#121218',
          card: '#17171f',
          line: '#232330',
        },
        violet: {
          DEFAULT: '#8b5cf6',
          soft: '#a78bfa',
        },
        pink: {
          DEFAULT: '#ff3d9a',
          soft: '#ff7fbf',
        },
        cyan: {
          DEFAULT: '#22e0e0',
          soft: '#7bf1f1',
        },
        yolk: {
          DEFAULT: '#ffd23f',
          soft: '#ffe38c',
        },
      },
      fontFamily: {
        display: ['"Unbounded"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        glowViolet: '0 0 40px -8px rgba(139,92,246,0.55)',
        glowPink: '0 0 40px -8px rgba(255,61,154,0.55)',
        glowCyan: '0 0 40px -8px rgba(34,224,224,0.5)',
        glowYolk: '0 0 40px -8px rgba(255,210,63,0.45)',
        card: '0 12px 40px -12px rgba(0,0,0,0.6)',
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E\")",
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(-14px) rotate(3deg)' },
        },
        floatySlow: {
          '0%, 100%': { transform: 'translateY(0) rotate(0deg)' },
          '50%': { transform: 'translateY(10px) rotate(-4deg)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: 0.55 },
          '50%': { opacity: 1 },
        },
      },
      animation: {
        floaty: 'floaty 6s ease-in-out infinite',
        floatySlow: 'floatySlow 7s ease-in-out infinite',
        pulseGlow: 'pulseGlow 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}

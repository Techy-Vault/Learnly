/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FAF9F6',
        surface: '#F2F0EA',
        green: { DEFAULT: '#2D6A4F', dark: '#245c43' },
        sage: '#52B788',
        pale: '#E8F5EF',
        'near-black': '#1C1C1A',
        muted: '#6B6860',
        border: '#E4E1D8',
        'border-mid': '#C8C4B8',
        brand: { dark: '#111210', amber: '#D97706', red: '#C0392B' }
      },
      fontFamily: {
        display: ['"Instrument Serif"', 'serif'],
        sans: ['"DM Sans"', 'system-ui'],
        heading: ['Satoshi', 'system-ui'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        btn: '8px',
        pill: '50px',
      },
      boxShadow: {
        card: '0 1px 4px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 24px rgba(0,0,0,0.09)',
        'green-glow': '0 0 0 3px rgba(45,106,79,0.12)',
      }
    }
  },
  plugins: [],
}

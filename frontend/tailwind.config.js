/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        orange: {
          primary: '#F43A09',
          light: '#FFB766',
          pale: '#FFF0E8',
        },
        green: {
          primary: '#68D388',
          pale: '#C2EDDA',
          deep: '#1E7A45',
        },
        navy: {
          DEFAULT: '#1A1A2E',
          70: '#3D3D5C',
          40: '#8989A8',
        },
        bg: {
          base: '#F8F7F4',
          card: '#FFFFFF',
          subtle: '#F2F1EE',
        },
        border: {
          DEFAULT: '#E8E6E1',
        },
        risk: {
          low: '#68D388',
          'low-bg': '#EDFBF2',
          med: '#FFB766',
          'med-bg': '#FFF6E8',
          high: '#F43A09',
          'high-bg': '#FFF0E8',
          vhigh: '#C0392B',
          'vhigh-bg': '#FBEAEA',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['"Plus Jakarta Sans"', 'sans-serif'],
        data: ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        display: ['32px', { lineHeight: '1.15', letterSpacing: '-0.5px', fontWeight: '800' }],
        h2: ['22px', { lineHeight: '1.25', letterSpacing: '-0.3px', fontWeight: '700' }],
        h3: ['16px', { lineHeight: '1.35', fontWeight: '700' }],
        body: ['14px', { lineHeight: '1.65' }],
        small: ['12px', { lineHeight: '1.5' }],
        label: ['11px', { lineHeight: '1', letterSpacing: '0.07em' }],
        data: ['13px', { lineHeight: '1.5', fontWeight: '500' }],
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
        xl: '24px',
      },
      boxShadow: {
        sm: '0 1px 3px rgba(26,26,46,.06), 0 1px 2px rgba(26,26,46,.04)',
        md: '0 4px 12px rgba(26,26,46,.08), 0 2px 4px rgba(26,26,46,.04)',
        lg: '0 8px 24px rgba(26,26,46,.10), 0 4px 8px rgba(26,26,46,.06)',
      },
      spacing: {
        '18': '72px',
        '22': '88px',
      },
    },
  },
  plugins: [],
}

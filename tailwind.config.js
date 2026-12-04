/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{html,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        fundo: 'rgb(var(--fundo) / <alpha-value>)',
        superficie: 'rgb(var(--superficie) / <alpha-value>)',
        elevado: 'rgb(var(--elevado) / <alpha-value>)',
        linha: 'rgb(var(--linha) / <alpha-value>)',
        tinta: 'rgb(var(--tinta) / <alpha-value>)',
        suave: 'rgb(var(--suave) / <alpha-value>)',
        radio: { DEFAULT: '#E20000', escuro: '#B30000' },
        laranja: '#F26419',
        ambar: '#FF9F1C',
        sol: '#FFD400',
        catau: { verde: '#2B3F1C', floresta: '#10180B', laranja: '#F26419', khaki: '#C5B99F', off: '#EEEDEA' },
      },
      fontFamily: {
        display: ['"Archivo Variable"', 'Archivo', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans Variable"', '"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        espectro: 'linear-gradient(90deg, #E20000 0%, #F26419 40%, #FF9F1C 70%, #FFD400 100%)',
      },
    },
  },
  plugins: [],
}

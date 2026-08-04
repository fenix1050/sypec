import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './features/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f1f8f4',
          100: '#dcefe3',
          600: '#197149',
          700: '#145a3b',
          900: '#0b2f21',
        },
      },
    },
  },
  plugins: [],
}

export default config

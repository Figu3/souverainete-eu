/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    extend: {
      colors: {
        navy: {
          900: '#1e3a5f',
          800: '#2c5282',
          700: '#2b4c7e',
        },
        gold: '#ecc94b',
        risk: {
          high: '#fc8181',
          medium: '#f6ad55',
          low: '#6ee7b7',
        },
        slate: {
          text: '#e2e8f0',
          muted: '#a0c4e8',
        },
        country: {
          CN: '#e53e3e',
          AU: '#d69e2e',
          CL: '#3182ce',
          ZA: '#38a169',
          RU: '#805ad5',
          CD: '#dd6b20',
          other: '#718096',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'serif'],
        sans: ['system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

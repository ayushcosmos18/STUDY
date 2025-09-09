/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'deep-teal': '#085664',
        'secondary-teal': '#2A6B77',
        'aqua-accent': '#29D2DE',
        'sky-accent': '#40BCDE',
        'royal-blue': '#4C99E3',
        'light-blue-tint': '#65B7DA',
        'dark-bg': '#0B1417',
      },
      fontFamily: {
        'inter': ['Inter', 'sans-serif'],
        'poppins': ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

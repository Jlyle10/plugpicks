/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'miami-dark': '#0a0a0a',
        'miami-teal': '#14F195',
        'miami-pink': '#FF6AC2',
      },
    },
  },
  plugins: [],
}

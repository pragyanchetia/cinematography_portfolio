/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      screens: {
        mobile: '200px',
        tablet: '640px',
        laptop: '1024px',
        desktop: '1280px',
      },
      fontFamily: {
        sans: ['"Forum"', '"Cormorant"', 'Georgia', 'serif'],
        display: ['"Forum"', '"Cormorant"', 'Georgia', 'serif'],
        serif: ['"Forum"', '"Cormorant"', 'Georgia', 'serif'],
        mono: ['"Forum"', '"Cormorant"', 'Georgia', 'serif'],
      },
      colors: {
        obsidian: '#0b0b0d',
        charcoal: '#161619',
        graphite: '#1f1f24',
        accent: '#e5e5e5',
      },
    },
  },
  plugins: [],
};

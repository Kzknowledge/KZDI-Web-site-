/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html"],
  theme: {
    extend: {
      fontFamily: { sans: ["Syne", "sans-serif"], mono: ["DM Mono", "monospace"], arabic: ["Noto Sans Arabic", "sans-serif"] },
      colors: {
        navy: { 950: "#0a0f1e", 900: "#0d1b2a", 800: "#112236", 700: "#162d47" },
        electric: { 600: "#1e6fff", 500: "#3a86ff", 400: "#6aa3ff", 300: "#90c8ff" },
        gold: { 500: "#e8a020", 400: "#f0b840", 300: "#f5cc70" }
      }
    }
  },
  plugins: []
};

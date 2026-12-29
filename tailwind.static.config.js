/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./assets/cookies.js",
    "./sobre/**/*.html",
    "./privacidade/**/*.html",
    "./termos/**/*.html",
    "./contato/**/*.html",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          dark: "#0F172A",
          accent: "#10B981",
          "accent-hover": "#059669",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -12px rgba(15, 23, 42, 0.08)",
        featured:
          "0 1px 2px rgba(16, 185, 129, 0.08), 0 20px 44px -16px rgba(15, 23, 42, 0.14)",
      },
    },
  },
  plugins: [],
};

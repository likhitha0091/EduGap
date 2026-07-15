/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#6366F1", // Indigo 500
          dark: "#4F46E5",
          light: "#EEF2F6",
        },
        accent: {
          DEFAULT: "#06B6D4", // Cyan 500
          dark: "#0891B2",
          light: "#ECFEFF",
        },
        workspace: "#F8FAFC",
        sidebar: "#0F172A",
        textMain: "#0F172A",
        textSec: "#64748B",
        cardBg: "#FFFFFF",
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(15, 23, 42, 0.05), 0 2px 8px -1px rgba(15, 23, 42, 0.03)',
      }
    },
  },
  plugins: [],
}

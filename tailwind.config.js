/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./app/**/*.{js,jsx}"
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#020617",
        card: "rgba(15,23,42,0.85)",
        accent: "#22d3ee",
        accentSoft: "rgba(56,189,248,0.2)",
        danger: "#f97373",
        success: "#22c55e",
        warning: "#facc15"
      },
      boxShadow: {
        glass: "0 18px 45px rgba(15,23,42,0.7)"
      },
      borderRadius: {
        glass: "24px"
      }
    }
  },
  plugins: []
};


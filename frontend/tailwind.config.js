/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        "brand-orange": "#EAB308", // Yellow 500
        "brand-red": "#DC2626", // Red 600
        ember: {
          500: "#EAB308",
          600: "#ca8a04",
        },
        crisis: {
          500: "#ef4444",
          600: "#dc2626",
        },
      },

      boxShadow: {
        glass: "0 20px 80px rgba(0, 0, 0, 0.35)",
      },
      fontFamily: {
        sans: ["Inter", "Roboto", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "dashboard-gradient":
          "radial-gradient(circle at top left, rgba(249, 115, 22, 0.25), transparent 40%), radial-gradient(circle at top right, rgba(239, 68, 68, 0.18), transparent 35%), radial-gradient(circle at bottom right, rgba(255, 255, 255, 0.08), transparent 40%)",
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        barrel: {
          black: "#060405",
          ink: "#0d0a0b",
          ember: "#f0b35a",
          gold: "#d8a84b",
          wine: "#8c1d40",
          ruby: "#d94665",
          mint: "#4fd1c5",
          smoke: "#b8b0a7",
        },
      },
      fontFamily: {
        display: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
      boxShadow: {
        glow: "0 0 44px rgba(240, 179, 90, 0.22)",
        ruby: "0 0 34px rgba(217, 70, 101, 0.18)",
      },
      backgroundImage: {
        "luxury-radial": "radial-gradient(circle at top left, rgba(240,179,90,0.16), transparent 34%), radial-gradient(circle at 80% 20%, rgba(217,70,101,0.12), transparent 30%), linear-gradient(135deg, #050304 0%, #12090b 48%, #080606 100%)",
      },
    },
  },
  plugins: [],
};


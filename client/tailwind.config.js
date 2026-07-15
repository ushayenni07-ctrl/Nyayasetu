/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {

    extend: {
      colors: {
        ink: {
          950: "#0F1626",
          900: "#161F35",
          800: "#1E2A47",
          700: "#2B3B5F",
        },
        parchment: {
          50: "#F6F3EA",
          100: "#EFEAD9",
          200: "#E3DBC3",
        },
        brass: {
          400: "#C9A24B",
          500: "#B08D3B",
          600: "#8F7230",
        },
        seal: {
          600: "#7A2331",
          700: "#601A25",
        },
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};

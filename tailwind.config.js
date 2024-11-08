/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0883AA",
          dark: "#0997C2",
          greenblue: "#279393",
        },
        darkmode: {
          DEFAULT: "#0D0D0D",
          lightgray: "#292E2E",
          lightblue: "#CCE7F5",
          lightgreen: "#2CA8A8",
        },
      },
      fontFamily: {
        sregular: ["Satoshi", "sans-serif"],
        smedium: ["Satoshi-Medium", "sans-serif"],
        sbold: ["Satoshi-Bold", "sans-serif"],
        sblack: ["Satoshi-Black", "sans-serif"],
      },
    },
  },
  plugins: [],
};

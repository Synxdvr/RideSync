/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#0883AA",
          dark: "#0997C2",
          clicked: "#066A88",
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

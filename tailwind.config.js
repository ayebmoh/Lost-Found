/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./context/**/*.{js,ts,jsx,tsx}",

  ],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        lightBg: "#ffffff",
        darkBg: "#1e1e1e",
        primaryLight: "#f97316", // orange-500
        primaryDark: "#fb923c",  // orange-400
        secondaryLight: "#0ea5e9", // sky-500
        secondaryDark: "#38bdf8", // sky-400
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bk: {
          red: "#D62300",
          redDark: "#B01D00",
          orange: "#FF8732",
          brown: "#502314",
          cream: "#F5EBDC",
          creamLight: "#FBF7F0"
        }
      },
      fontFamily: {
        sans: ["'Be Vietnam Pro'", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#ecf7ff",
          100: "#d8eeff",
          600: "#0369a1",
          700: "#075985"
        }
      }
    }
  },
  plugins: []
};

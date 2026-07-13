/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
      colors: {
        night: "#05060d",
        ink: "#0b1020",
        cyanNeon: "#32d5ff",
        violetNeon: "#9b5cff",
        mint: "#39f6b5",
      },
      boxShadow: {
        glow: "0 0 38px rgba(50, 213, 255, 0.24)",
        violet: "0 0 44px rgba(155, 92, 255, 0.25)",
      },
    },
  },
  plugins: [],
};

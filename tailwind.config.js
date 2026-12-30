/** @type {import('tailwindcss').Config} */
export default {
  content: ["./app/**/*.js", "./components/**/*.js"],
  theme: {
    extend: {
      colors: {
        ink: "#08080a", charcoal: "#111114", graphite: "#1b1b20", steel: "#2a2a31",
        bone: "#f4f2ef", crimson: "#c1121f", racing: "#ff2a32", oxblood: "#5a0a10",
      },
      fontFamily: { display: ["var(--font-display)", "sans-serif"], sans: ["var(--font-body)", "sans-serif"] },
      boxShadow: { glow: "0 0 32px -8px rgba(255,42,50,.55)" },
    },
  },
  plugins: [],
};

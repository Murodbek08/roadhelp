/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#E84525",
        primaryDark: "#C73010",
        accent: "#FF6B35",
        sidebar: "#1E293B",
        sidebarHover: "#334155",
      },
    },
  },
  plugins: [],
};

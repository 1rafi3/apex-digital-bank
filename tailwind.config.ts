import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bank: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
          800: "#065f46",
          900: "#064e3b",
          950: "#022c22",
        },
        copper: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#f48c4e",
          500: "#ea6a2a",
          600: "#d95d24",
          700: "#b84718",
          800: "#923916",
          900: "#763016",
          950: "#401609",
        },
        obsidian: {
          50: "#f6f5f4",
          100: "#e7e4e0",
          200: "#cfcac2",
          700: "#2b2521",
          800: "#1d1916",
          850: "#161310",
          900: "#110f0d",
          950: "#090807",
        },
        navy: {
          800: "#1a1715",
          850: "#131110",
          900: "#090807",
          950: "#050504",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;

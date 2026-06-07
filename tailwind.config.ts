import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        navy: "#1B2A4A",
        "navy-70": "#41506e",
        "navy-90": "#243559",
        teal: {
          DEFAULT: "#0F6B6B",
          dark: "#0b5252",
          light: "#E6F4F4",
        },
        minimal: {
          bg: "#F7F8FC",
          card: "#FFFFFF",
          text: "#1F1F1F",
          muted: "#6A6E83",
          border: "#E2E8F0",
          primary: "#5A81FA",
          "primary-light": "#F2F5FF",
        },
        gold: "#C4862A",
        "brand-red": "#B82B2B",
        "brand-green": "#1A6B3C",
        orange: "#E8590C",
        "ink-soft": "#4A5878",
        "ink-faint": "#8794AD",
        "border-soft": "#E4E9F0",
        "vasthavam-border": "#D1D9E6",
        slate: "#6B7280",
        border: "#E5E7EB",
        bg: "#F9FAFB",
      },
      fontFamily: {
        "noto-serif": ["var(--font-noto-serif)", "Georgia", "serif"],
        manjari: ["var(--font-manjari)", "sans-serif"],
      },
      typography: {
        DEFAULT: {
          css: {
            color: "#1B2A4A",
          },
        },
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;

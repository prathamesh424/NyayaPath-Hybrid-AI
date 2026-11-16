import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brass: {
          50: "#FAF6EC",
          100: "#F4EBD4",
          200: "#E9D5A6",
          300: "#DFC182", // Primary champagne brass in dark mode
          400: "#D4AF5F",
          500: "#C5A059", // Primary antique heritage brass
          600: "#B38E46",
          700: "#8E6F31",
          800: "#685121",
          900: "#453514",
        },
        obsidian: {
          950: "#07080B", // Deepest noir void
          900: "#0A0B0F", // Base canvas dark
          850: "#12131A", // Surface card dark
          800: "#171922", // Elevated dark surface
          750: "#1C1F2B", // Hover dark
          700: "#242735", // Hairline border dark
          600: "#323649",
        },
        linen: {
          50: "#FAF9F6",
          100: "#F5F3ED",
          200: "#EAE6DC",
          300: "#DED8CA",
          400: "#C8C0AF",
        },
        ink: {
          50: "#F8F9FA",
          100: "#F0F1F4",
          200: "#E1E3E8",
          300: "#C4C8D2",
          400: "#9DA2B0",
          500: "#6E7485",
          600: "#4F5463",
          700: "#373B47",
          800: "#23262E",
          900: "#14161C",
          950: "#0C0D11",
        },
      },
      fontFamily: {
        serif: ["Georgia", "'Playfair Display'", "Cambria", "'Times New Roman'", "serif"],
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "monospace"],
      },
      boxShadow: {
        'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 3px 0 rgba(0, 0, 0, 0.02)',
        'lifted': '0 6px 16px -2px rgba(0, 0, 0, 0.06), 0 2px 6px -2px rgba(0, 0, 0, 0.04)',
        'glow-brass': '0 0 24px -4px rgba(197, 160, 89, 0.22)',
      },
    },
  },
  plugins: [],
} satisfies Config;

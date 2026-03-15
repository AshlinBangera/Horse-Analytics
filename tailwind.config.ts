import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#0B1020",
          secondary: "#121A2F",
        },
        surface: {
          card: "#18233D",
          elevated: "#22314F",
        },
        border: {
          DEFAULT: "#2B3B5E",
          subtle: "#1E2D4A",
        },
        text: {
          primary: "#F5F7FB",
          secondary: "#A9B4CC",
          muted: "#73819E",
        },
        positive: "#24D16F",
        negative: "#FF5C7A",
        warning: "#FFB547",
        info: "#4DA3FF",
        gold: "#D9B65B",
        purple: "#8B7CFF",
      },
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "IBM Plex Mono", "Courier New", "monospace"],
      },
      spacing: {
        "18": "4.5rem",
        "72": "18rem",
        "80": "20rem",
        "88": "22rem",
        "240": "60rem",
      },
      borderRadius: {
        "sm": "4px",
        DEFAULT: "8px",
        "md": "10px",
        "lg": "12px",
        "xl": "16px",
        "2xl": "20px",
      },
      boxShadow: {
        card: "0 2px 16px rgba(0,0,0,0.32)",
        elevated: "0 4px 24px rgba(0,0,0,0.48)",
        glow: "0 0 20px rgba(77,163,255,0.15)",
        "glow-positive": "0 0 20px rgba(36,209,111,0.15)",
        "glow-gold": "0 0 20px rgba(217,182,91,0.15)",
      },
      animation: {
        "fade-in": "fadeIn 0.25s ease-out",
        "fade-in-up": "fadeInUp 0.35s ease-out",
        "slide-in-left": "slideInLeft 0.3s ease-out",
        "spin-slow": "spin 3s linear infinite",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        fadeInUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideInLeft: {
          from: { opacity: "0", transform: "translateX(-16px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;

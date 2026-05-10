import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./store/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./services/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "ui-sans-serif", "system-ui"],
        mono: ["JetBrains Mono", "ui-monospace"]
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem"
      },
      colors: {
        ink: {
          50: "oklch(0.985 0.003 240)",
          100: "oklch(0.965 0.004 240)",
          200: "oklch(0.92 0.005 240)",
          300: "oklch(0.86 0.006 240)",
          400: "oklch(0.66 0.007 240)",
          500: "oklch(0.50 0.008 240)",
          600: "oklch(0.36 0.008 240)",
          700: "oklch(0.26 0.008 240)",
          800: "oklch(0.18 0.008 240)",
          900: "oklch(0.135 0.008 240)",
          950: "oklch(0.10 0.008 240)"
        },
        shield: {
          50: "oklch(0.96 0.04 160)",
          200: "oklch(0.86 0.10 160)",
          400: "oklch(0.74 0.16 160)",
          500: "oklch(0.66 0.17 160)",
          600: "oklch(0.58 0.16 160)",
          700: "oklch(0.46 0.13 160)"
        },
        warn: { 500: "oklch(0.78 0.16 80)", 600: "oklch(0.68 0.16 70)" },
        danger: { 500: "oklch(0.65 0.20 25)", 600: "oklch(0.56 0.20 25)" },
        info: { 500: "oklch(0.68 0.13 245)", 600: "oklch(0.58 0.14 250)" }
      },
      boxShadow: {
        soft: "0 1px 0 rgba(0,0,0,0.02), 0 8px 24px -16px rgba(0,0,0,0.10)",
        pop: "0 24px 64px -32px rgba(0,0,0,0.35)",
        "inset-soft": "inset 0 1px 0 rgba(255,255,255,0.04)"
      },
      keyframes: {
        pulseDot: { "0%,100%": { opacity: "1" }, "50%": { opacity: ".35" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        ripple: { "0%": { transform: "scale(.6)", opacity: ".6" }, "100%": { transform: "scale(2.4)", opacity: "0" } },
        slideUp: { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        slideIn: { from: { opacity: "0", transform: "translateX(12px)" }, to: { opacity: "1", transform: "translateX(0)" } }
      },
      animation: {
        pulseDot: "pulseDot 1.6s ease-in-out infinite",
        shimmer: "shimmer 2.4s linear infinite",
        ripple: "ripple 1.6s ease-out infinite",
        slideUp: "slideUp .35s cubic-bezier(.2,.8,.2,1)",
        slideIn: "slideIn .35s cubic-bezier(.2,.8,.2,1)"
      }
    }
  },
  plugins: []
};

export default config;

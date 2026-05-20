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
      fontFamily: {
        syne: ["var(--font-syne)", "sans-serif"],
        jakarta: ["var(--font-jakarta)", "sans-serif"],
      },
      colors: {
        brand: {
          coral: "#FF5533",
          orange: "#FF8C42",
          teal: "#00D4AA",
          gold: "#FFB347",
          blue: "#6496FF",
        },
        bg: {
          base: "#05091a",
          card: "rgba(255,255,255,0.04)",
          "card-hover": "rgba(255,255,255,0.06)",
          sidebar: "rgba(255,255,255,0.02)",
        },
        text: {
          primary: "#e8f0ff",
          muted: "rgba(232,240,255,0.5)",
          faint: "rgba(232,240,255,0.35)",
        },
        border: {
          DEFAULT: "rgba(255,255,255,0.08)",
          hover: "rgba(255,255,255,0.12)",
        },
      },
      backgroundImage: {
        "gradient-coral": "linear-gradient(135deg,#FF5533,#FF8C42)",
        "gradient-hero": "linear-gradient(135deg,#ffffff 30%,rgba(255,255,255,0.55))",
        "gradient-page":
          "radial-gradient(ellipse at 80% 10%,rgba(255,85,51,0.05) 0%,transparent 60%),radial-gradient(ellipse at 10% 90%,rgba(0,212,170,0.04) 0%,transparent 50%)",
      },
      animation: {
        float: "float 4s ease-in-out infinite",
        pulse2: "pulse2 3s ease-in-out infinite",
        shimmer: "shimmer 1.5s infinite",
        gradient: "gradient 6s ease infinite",
        fadeUp: "fadeUp 0.5s ease forwards",
        spin2: "spin 0.8s linear infinite",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-18px)" },
        },
        pulse2: {
          "0%,100%": { opacity: "0.5", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.05)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        gradient: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
        fadeUp: {
          from: { opacity: "0", transform: "translateY(24px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [],
};

export default config;

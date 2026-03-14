import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        playfair: ["var(--font-playfair)", "Georgia", "serif"],
        outfit: ["var(--font-outfit)", "system-ui", "sans-serif"],
      },
      colors: {
        oman: {
          gold: "#eab308",
          sand: "#fef9c3",
          teal: "#0d9488",
          desert: "#bbf7d0",
          accent: "#0d9488",
          "light-blue": "#e0f2fe",
          "light-green": "#dcfce7",
          "light-yellow": "#fef9c3",
          "light-mint": "#ccfbf1",
        },
      },
      animation: {
        "fade-in": "fadeIn 0.8s ease-out forwards",
        "slide-up": "slideUp 0.8s ease-out forwards",
        "float": "float 6s ease-in-out infinite",
        "bounce-slow": "bounceSlow 2.5s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        "bounce-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(10px)" },
        },
      },
      boxShadow: {
        "glow": "0 0 15px rgba(255,255,255,0.4)",
        "glow-gold": "0 4px 24px rgba(234,179,8,0.4), 0 0 20px rgba(234,179,8,0.2)",
        "glow-gold-lg": "0 8px 40px rgba(234,179,8,0.5), 0 0 30px rgba(234,179,8,0.3)",
        "glow-teal": "0 4px 24px rgba(13,148,136,0.35), 0 0 20px rgba(13,148,136,0.2)",
      },
      transitionTimingFunction: {
        "bounce-in": "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      backgroundImage: {
        "gradient-radial-oman": "radial-gradient(ellipse at center, var(--tw-gradient-stops))",
        "gradient-hero": "linear-gradient(180deg, rgba(13,92,99,0.82) 0%, rgba(0,0,0,0.35) 40%, rgba(13,92,99,0.7) 100%)",
      },
    },
  },
  plugins: [],
};

export default config;

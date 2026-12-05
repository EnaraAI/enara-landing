/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    container: {
      center: true,
      padding: "1.5rem",
      screens: { xl: "1280px" },
    },
    extend: {
      colors: {
        ink: "#000000",
        primary: {
          DEFAULT: "#0054AA",
          dark: "#00376F",
          50: "#EAF2FB",
        },
        accent: "#216BD8",
        signal: "#F0CB15",
        skyfield: "#D4E7FB",
        surface: {
          DEFAULT: "#FFFFFF",
          dim: "#F7F9FC",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      maxWidth: {
        container: "1280px",
      },
      borderRadius: {
        DEFAULT: "4px",
        card: "8px",
      },
      boxShadow: {
        elevated: "0 20px 40px -20px rgba(0, 84, 170, 0.18)",
      },
      spacing: {
        18: "4.5rem",
      },
      keyframes: {
        pulseDot: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.35 },
        },
        rise: {
          "0%": { opacity: 0, transform: "translateY(16px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        soundbar: {
          "0%, 100%": { transform: "scaleY(0.3)" },
          "50%": { transform: "scaleY(1)" },
        },
      },
      animation: {
        pulseDot: "pulseDot 1.6s ease-in-out infinite",
        rise: "rise 0.6s ease-out both",
        soundbar: "soundbar 0.9s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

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
        ink: "#111C2C",
        navy: "#0B1F3A",
        primary: {
          DEFAULT: "#0056D2",
          dark: "#0B3D91",
          light: "#6B9BFF",
          soft: "#8FB4F0",
          50: "#EEF4FF",
          100: "#DBE7FD",
        },
        accent: "#216BD8",
        mist: "#F5F5F7",
        line: "#DCE2EA",
        muted: "#566376",
        surface: {
          DEFAULT: "#FFFFFF",
          dim: "#F7F9FC",
        },
      },
      fontFamily: {
        sans: ["Inter", "IBM Plex Sans Arabic", "system-ui", "sans-serif"],
        arabic: ["IBM Plex Sans Arabic", "Inter", "sans-serif"],
        mono: ["JetBrains Mono", "IBM Plex Sans Arabic", "ui-monospace", "monospace"],
      },
      maxWidth: {
        container: "1280px",
      },
      borderRadius: {
        DEFAULT: "4px",
        card: "8px",
        panel: "28px",
        stage: "36px",
      },
      boxShadow: {
        elevated: "0 20px 40px -20px rgba(0, 86, 210, 0.25)",
        float: "0 24px 64px rgba(17, 28, 44, 0.10)",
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

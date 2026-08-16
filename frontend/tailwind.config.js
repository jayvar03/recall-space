/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#1c1c1e",
          secondary: "#202022",
          tertiary: "#252527",
        },
        panel: "#2c2c2e",
        border: {
          DEFAULT: "#39393c",
          soft: "#2e2e30",
        },
        text: {
          primary: "#f2f2f4",
          muted: "#8e8e93",
          faint: "#6c6c70",
        },
        platinum: {
          DEFAULT: "#c7c7cc",
          soft: "#aeaeb2",
        },
        status: {
          run: "#5b9bff",
          runSoft: "#8fb8ff",
          done: "#3ddc97",
          error: "#ff6b6b",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "dot-grid": "radial-gradient(circle, #39393c 1px, transparent 1px)",
      },
      backgroundSize: {
        "dot-grid": "22px 22px",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(199,199,204,0.15), 0 0 24px rgba(199,199,204,0.08)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        "fade-up": {
          "0%": { opacity: 0, transform: "translateY(6px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.6s linear infinite",
        "fade-up": "fade-up 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};

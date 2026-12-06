/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        citrus: {
          lime: "#D5FF36",
          black: "#171917",
          graphite: "#30352F",
          offwhite: "#F4F3EB",
          white: "#FFFFFF",
          muted: "#9A9E96",
          border: "#DADDD3",
          success: "#3A9D66",
          warning: "#E7A93B",
          danger: "#D94C4C",
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        citrus: "4px 4px 0px 0px #171917",
        "citrus-lime": "4px 4px 0px 0px #D5FF36",
        "citrus-sm": "2px 2px 0px 0px #171917",
      },
    },
  },
  plugins: [],
};

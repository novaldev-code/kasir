/** @type {import("tailwindcss").Config} */
const config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
    "./src/server/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      boxShadow: {
        soft: "0 24px 64px rgba(15, 23, 42, 0.14)",
        neon: "0 0 0 1px color-mix(in oklab, var(--primary) 14%, transparent), 0 16px 40px color-mix(in oklab, var(--primary) 18%, transparent), 0 24px 48px rgba(15, 23, 42, 0.2)",
      },
      backgroundImage: {
        mesh:
          "radial-gradient(circle at top left, color-mix(in oklab, var(--primary) 22%, transparent), transparent 28%), radial-gradient(circle at top right, color-mix(in oklab, var(--chart-2) 18%, transparent), transparent 30%), linear-gradient(180deg, color-mix(in oklab, var(--background) 94%, white 6%), var(--background))",
        "neon-button": "linear-gradient(135deg, color-mix(in oklab, var(--primary) 94%, white 6%), color-mix(in oklab, var(--chart-2) 72%, white 28%))",
      },
    },
  },
  plugins: [],
};

module.exports = config;

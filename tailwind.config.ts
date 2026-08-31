import type { Config } from "tailwindcss";

// Design tokens for GradLaunch — a job board specifically for entry-level
// and new-grad roles. Palette leans into "diploma / launch" associations
// (deep ink blue + graduation gold) rather than generic SaaS neutrals.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#132436",       // near-black navy — primary text & headers
        paper: "#F6F7F4",     // cool off-white background
        cap: "#E4A62F",       // graduation-cap gold — primary accent
        launch: "#1F5C6E",    // deep teal — links, secondary accent
        sprout: "#2F7C6E",    // muted green — "entry level" / success tags
        clay: "#B8544A",      // warm red-brown — sparingly, for urgency/deadline tags
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        sans: ["var(--font-inter)", "sans-serif"],
      },
      maxWidth: {
        prose: "68ch",
      },
    },
  },
  plugins: [],
};

export default config;

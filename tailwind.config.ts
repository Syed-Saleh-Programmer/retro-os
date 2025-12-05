import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'rhos-fg': '#19FF17',
        'rhos-bg': '#000000',
        'rhos-titlebar': '#0D8A0C',
        'rhos-statusbar': '#1A1A1A',
        // Modern macOS-inspired colors
        'mac-bg': '#1e1e1e',
        'mac-surface': '#2d2d2d',
        'mac-border': '#3d3d3d',
        'mac-text': '#ffffff',
        'mac-text-secondary': '#a0a0a0',
        'mac-accent': '#007AFF',
        'mac-red': '#FF3B30',
        'mac-yellow': '#FFCC00',
        'mac-green': '#34C759',
      },
      fontFamily: {
        'retro': ['VT323', 'monospace'],
      },
    },
  },
  plugins: [],
};

export default config;

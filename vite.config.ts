import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  // Strip console.* and debugger from production bundles
  esbuild: { drop: mode === "production" ? ["console", "debugger"] : [] },
  build: {
    target: "es2020",
    // Not "assets": browsers may hold wrong copies of old /assets/ files for a year (see public/_headers).
    assetsDir: "static",
    rollupOptions: {
      output: {
        // Keep heavy animation libraries out of the entry chunk
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          motion: ["framer-motion"],
          gsap: ["gsap"],
        },
      },
    },
  },
}));

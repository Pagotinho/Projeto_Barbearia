import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => ({
  plugins: [tailwindcss()],
  root: "frontend",
  server: {
    port: 5173,
    proxy: {
      "/api":
        "http://127.0.0.1:" + (loadEnv(mode, process.cwd(), "").PORT || 3001),
    },
  },
}));

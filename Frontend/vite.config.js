import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Proxies /api and /uploads to the Express backend (port 5000) so no CORS/URL setup is needed in dev.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:5000",
      "/uploads": "http://localhost:5000",
    },
  },
});
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  server: {
    host: true,
    port: 5174,      // 👈 thêm dòng này
    strictPort: true // 👈 tránh tự nhảy port
  },
  build: {
    sourcemap: mode === "development",
  },
  base: "./",
}));

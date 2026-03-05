import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
      "@components": resolve(__dirname, "./src/components"),
      "@hooks": resolve(__dirname, "./src/hooks"),
      "@utils": resolve(__dirname, "./src/utils"),
      "@stores": resolve(__dirname, "./src/stores"),
      "@types": resolve(__dirname, "./src/types"),
      "@styles": resolve(__dirname, "./src/styles"),
      "@api": resolve(__dirname, "./src/api"),
      "@lib": resolve(__dirname, "./src/lib"),
    },
  },
  server: {
    port: 8765,
    host: true,
    open: false,
    cors: true,
    // Proxy API requests to backend if needed
    proxy: {
      "/api": {
        target: "http://localhost:8765",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, "/api"),
      },
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "framer-motion"],
          ui: ["lucide-react", "clsx", "tailwind-merge"],
          state: ["zustand", "swr"],
        },
      },
    },
    minify: "esbuild",
  },
  envPrefix: "VITE_",
  css: {
    devSourcemap: true,
  },
});

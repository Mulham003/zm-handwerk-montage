import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: "/",
  resolve: {
    alias: {
      // "@/..." → src/... (zuvor vom Base44-Plugin bereitgestellt)
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  plugins: [
    react(),
  ],
  build: {
    rollupOptions: {
      output: {
        // Stabile Vendor-Chunks: React/Router ändern sich selten und bleiben
        // beim nächsten Deploy im Browser-Cache.
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@remix-run)[\\/]/.test(id)) return "react";
          if (/node_modules[\\/]lucide-react[\\/]/.test(id)) return "icons";
        }
      }
    }
  }
});

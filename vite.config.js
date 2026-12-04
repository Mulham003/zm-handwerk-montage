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
  ]
});

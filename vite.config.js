import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'https://cjuchxrswitvkzbbqwaffkgi3a0zxjoa.lambda-url.eu-north-1.on.aws',
        changeOrigin: true,
        secure: true,
      },
    },
  },
})

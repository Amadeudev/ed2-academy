import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Em desenvolvimento, `npm start` atende a API e os PDFs na porta 4870 e o Vite repassa.
const servidor = 'http://127.0.0.1:4870'
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { proxy: { '/api': servidor, '/pdf': servidor } },
  build: { chunkSizeWarningLimit: 900 },
})

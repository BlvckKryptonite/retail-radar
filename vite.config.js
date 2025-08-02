import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5000,
    allowedHosts: [
      '785a0122-465a-48d2-81cc-d4d90d8a200a-00-14xsla84ade4f.picard.replit.dev',
      '.replit.dev',
      'localhost',
      '127.0.0.1'
    ]
  },
  build: {
    outDir: 'dist'
  }
})

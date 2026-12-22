import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // two pages: the site, and the holding page on its own (sent by middleware.ts while closed)
      input: { index: 'index.html', holding: 'holding.html' },
      output: {
        // the shop's own code is always assets/index-*.js, which the middleware can refuse
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/shared-[hash].js',
      },
    },
  },
})

import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // wasm-bundle (~2 MB) and pdf-pages (~420 KB) load only when needed, so the warning is expected.
    chunkSizeWarningLimit: 2500,
  },
  server: {
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'X-Frame-Options': 'DENY',
    },
  },
});
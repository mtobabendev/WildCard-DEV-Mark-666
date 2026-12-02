import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: resolve(import.meta.dirname, 'index.html'),
        grimoire: resolve(import.meta.dirname, 'grimoire/index.html'),
        pennycoin: resolve(import.meta.dirname, 'pennycoin/index.html'),
        dice: resolve(import.meta.dirname, 'dice/index.html'),
        askPenny: resolve(import.meta.dirname, 'ask-penny/index.html'),
      },
    },
  },
});

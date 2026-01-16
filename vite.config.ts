// vite.config.ts - Configurazione Vite bundler

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Plugin React per JSX e Fast Refresh
  plugins: [react()],
  // Base path per build Electron
  base: './',
  // Configurazione build
  build: {
    // Output nella cartella dist
    outDir: 'dist',
    // Svuota outDir prima di build
    emptyOutDir: true
  }
});

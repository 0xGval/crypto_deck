// tailwind.config.js - Configurazione Tailwind CSS

/** @type {import('tailwindcss').Config} */
module.exports = {
  // File da scansionare per le classi usate
  content: [
    './index.html',
    './src/renderer/**/*.{js,ts,jsx,tsx}'
  ],
  // Tema (usa defaults Tailwind)
  theme: {
    extend: {}
  },
  // Nessun plugin aggiuntivo
  plugins: []
};

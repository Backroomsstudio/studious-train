import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// La presentazione deve aprirsi da file:// (ZIP offline): percorsi relativi, un solo file JS,
// font e immagini incorporati. `public/` non si copia: le risorse usate le importa src/presenter/media.ts,
// le storie complete le aggiunge scripts/pack.mjs.
export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [react()],
  build: {
    outDir: 'dist',
    assetsInlineLimit: () => true,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 20000,
    rolldownOptions: { output: { codeSplitting: false } },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/core/**/*.ts', 'src/data/**/*.ts', 'src/reel/**/*.ts', 'src/sfx/**/*.ts'],
      exclude: ['src/**/*.test.ts'],
      thresholds: { lines: 80, functions: 80, branches: 80, statements: 80 },
    },
  },
});

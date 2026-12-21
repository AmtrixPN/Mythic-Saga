import { defineConfig } from 'vite';

// Relative base so the build works from any static host (GitHub Pages, itch.io, Capacitor).
export default defineConfig({
  base: './',
  server: { host: true },
  build: { target: 'es2022', assetsInlineLimit: 0 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});

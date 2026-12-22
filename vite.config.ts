import { defineConfig } from 'vite';
import { shrinkArt } from './tools/art/vite-plugin.ts';

// Relative base so the build works from any static host (GitHub Pages, itch.io, Capacitor).
export default defineConfig({
  base: './',
  // Tests read the registry as it is on disk.
  plugins: process.env.VITEST ? [] : [shrinkArt()],
  server: { host: true },
  build: { target: 'es2022', assetsInlineLimit: 0 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
// base './' sorgt dafür, dass das gebaute Spiel aus jedem Unterordner läuft.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 3000, assetsInlineLimit: 0 },
  test: { include: ['tests/**/*.test.ts'], testTimeout: 120000 },
});

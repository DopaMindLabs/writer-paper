import { fileURLToPath } from 'node:url';
import { webPlugins } from './scripts/web.ts';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  plugins: [react(), ...(mode === 'web' ? webPlugins() : [])],
  build: { outDir: mode === 'native' ? 'native-dist' : 'web-dist' },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: { include: ['src/**/*.test.{ts,tsx}', 'test/**/*.test.ts'], globals: true, environment: 'jsdom', setupFiles: ['./src/test/setup.ts'] },
}));

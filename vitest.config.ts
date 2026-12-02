import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  define: { __BUILD_TS__: JSON.stringify(Date.now()) },
});

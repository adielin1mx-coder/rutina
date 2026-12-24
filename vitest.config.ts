import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  // Las pruebas de contraste leen los colores del CSS real.
  test: { css: true },
  define: { __BUILD_TS__: JSON.stringify(Date.now()) },
});

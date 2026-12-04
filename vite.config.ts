import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { readFileSync } from 'node:fs';

/** Bindet die eigenständigen Trainer-Seiten als String ein (jedes "<" maskiert, damit Inline-Skripte sicher bleiben). */
function trainerHtml(): Plugin {
  return {
    name: 'trainer-html',
    enforce: 'pre',
    load(id) {
      if (!id.endsWith('.html?trainer')) return null;
      const html = readFileSync(id.slice(0, -'?trainer'.length), 'utf8');
      return `export default ${JSON.stringify(html).replace(/</g, '\\u003c')};`;
    },
  };
}

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [trainerHtml(), ...(mode === 'pc' ? [viteSingleFile()] : [])],
  build: { outDir: mode === 'pc' ? 'dist-pc' : 'dist', target: 'es2020', emptyOutDir: true },
  test: { include: ['tests/unit/**/*.test.ts'] },
}));

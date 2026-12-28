import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// O preview local usa os mesmos cabeçalhos da publicação.
const headers = Object.fromEntries(
  readFileSync('public/_headers', 'utf8')
    .split('\n')
    .filter(l => /^\s+\S+:/.test(l))
    .map(l => {
      const i = l.indexOf(':');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);

export default defineConfig({
  plugins: [react(), tailwindcss()],
  preview: { headers, host: '127.0.0.1', port: 5199, strictPort: true },
  test: { environment: 'node', include: ['{src,tests}/**/*.test.ts'] }
});

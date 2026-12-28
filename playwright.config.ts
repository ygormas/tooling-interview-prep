import { defineConfig } from '@playwright/test';

// Testa o site gerado, com os mesmos cabeçalhos de segurança da publicação.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:5199',
    locale: 'pt-BR',
    viewport: { width: 1280, height: 800 },
    // Sem UTF-8 no sistema, o Chromium troca nomes de arquivo com acento por "download".
    launchOptions: { env: { ...process.env, LC_ALL: 'C.UTF-8' } as Record<string, string> }
  },
  webServer: {
    command: 'npm run build && npm run preview',
    url: 'http://127.0.0.1:5199',
    reuseExistingServer: false
  }
});

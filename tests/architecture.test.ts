import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterAll, describe, expect, test } from 'vitest';

// Roda o lint do projeto sobre trechos de código, sem executá-los.
// As regras estão em docs/arquitetura/regras.md.
const root = mkdtempSync(join(tmpdir(), 'prepstudio-lint-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

let n = 0;
function lint(file: string, code: string) {
  const dir = join(root, String(n++));
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  copyFileSync('.oxlintrc.json', join(dir, '.oxlintrc.json'));
  writeFileSync(join(dir, file), `${code}\n`);
  const bin = resolve('node_modules/oxlint/bin/oxlint');
  const r = spawnSync(process.execPath, [bin, '--deny-warnings'], { cwd: dir, encoding: 'utf8' });
  return { status: r.status, out: r.stdout + r.stderr };
}

const APP = 'src/App.tsx';
const STORAGE = 'src/storage.ts';
const PURE = ['src/roadmap.ts', 'src/templates.ts', 'src/i18n.ts'];

const forbiddenApis = [
  'void fetch;',
  "void window.fetch('/x');",
  "void globalThis.fetch('/x');",
  "void self.fetch('/x');",
  "void window['fetch']('/x');",
  'const { fetch: f } = window; void f;',
  'void XMLHttpRequest;',
  'void new globalThis.XMLHttpRequest();',
  "void new window.WebSocket('/x');",
  "void new window.EventSource('/x');",
  'void navigator.sendBeacon;',
  "void globalThis.indexedDB.open('x');",
  'void window.sessionStorage;'
];

const rejected: [string, string, string][] = [
  ...[APP, STORAGE].flatMap(f => forbiddenApis.map(c => [f, c, 'no-restricted-'] as [string, string, string])),
  [APP, 'void localStorage;', 'no-restricted-globals'],
  [APP, 'void window.localStorage;', 'no-restricted-properties'],
  [APP, "export const p = <p dangerouslySetInnerHTML={{ __html: '' }} />;", 'no-danger'],
  [STORAGE, "import { texts } from './i18n'; void texts;", 'no-restricted-imports'],
  [STORAGE, "import React from 'react'; void React;", 'no-restricted-imports'],
  ...PURE.flatMap(f => [
    [f, "import { loadStore } from './storage'; void loadStore;", 'no-restricted-imports'],
    [f, "import React from 'react'; void React;", 'no-restricted-imports'],
    [f, 'void document.title;', 'no-restricted-globals'],
    [f, 'void window.name;', 'no-restricted-globals']
  ] as [string, string, string][])
];

const accepted: [string, string][] = [
  [STORAGE, 'void localStorage;'],
  [STORAGE, 'void window.localStorage;'],
  [STORAGE, "import { MAX_ITEMS } from './roadmap'; void MAX_ITEMS;"],
  [APP, "import { loadStore } from './storage'; void loadStore; void document.title;"],
  ...PURE.map(f => [f, 'export const x = 1;'] as [string, string])
];

describe('regras de arquitetura no lint', () => {
  test.each(rejected)('%s rejeita: %s', (file, code, rule) => {
    const r = lint(file, code);
    expect(r.out).toContain(rule);
    expect(r.status).toBe(1);
  });

  test.each(accepted)('%s aceita: %s', (file, code) => {
    const r = lint(file, code);
    expect(r.status, r.out).toBe(0);
  });
});

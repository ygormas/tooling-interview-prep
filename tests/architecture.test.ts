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

const APP = 'src/tela/App.tsx';
const STORAGE = 'src/adaptadores/browserStorage.ts';
const OUTPUT = 'src/adaptadores/browserOutput.ts';
const PURE = ['src/dominio/x.ts', 'src/conteudo/x.ts', 'src/portas/x.ts', 'src/casos/x.ts'];

// O que cada camada pode importar, além dela mesma.
const LAYERS: Record<string, string[]> = {
  dominio: [],
  conteudo: [],
  portas: ['dominio'],
  casos: ['dominio', 'conteudo', 'portas'],
  adaptadores: ['dominio', 'portas'],
  tela: ['dominio', 'conteudo', 'portas', 'casos']
};
const imports = (from: string, path: string): [string, string] => [`src/${from}/x.ts`, `import { a } from '${path}'; void a;`];
const pairs = Object.keys(LAYERS).flatMap(from => Object.keys(LAYERS).filter(to => to !== from).map(to => [from, to]));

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
  ...[APP, OUTPUT].flatMap(f => [
    [f, 'void localStorage;', 'no-restricted-globals'],
    [f, 'void window.localStorage;', 'no-restricted-properties']
  ] as [string, string, string][]),
  [APP, "export const p = <p dangerouslySetInnerHTML={{ __html: '' }} />;", 'no-danger'],
  [APP, 'void 0;\n'.repeat(41), 'max-lines'],
  ['src/tela/treino/X.tsx', 'void 0;\n'.repeat(401), 'max-lines'],
  ...pairs.filter(([from, to]) => !LAYERS[from].includes(to))
    .map(([from, to]) => [...imports(from, `../${to}/y`), 'no-restricted-imports'] as [string, string, string]),
  ...Object.keys(LAYERS).filter(from => from !== 'tela').flatMap(from => [
    [...imports(from, 'react'), 'no-restricted-imports'],
    // Desvio pelo caminho: passa por uma pasta permitida e volta.
    [...imports(from, './../tela/App'), 'no-restricted-imports'],
    [...imports(from, '../dominio/../tela/App'), 'no-restricted-imports']
  ] as [string, string, string][]),
  ['src/tela/treino/X.tsx', "import { a } from '../../adaptadores/y'; void a;", 'no-restricted-imports'],
  ...PURE.flatMap(f => [
    [f, 'void document.title;', 'no-restricted-globals'],
    [f, 'void window.name;', 'no-restricted-globals']
  ] as [string, string, string][])
];

const accepted: [string, string][] = [
  [STORAGE, 'void localStorage;'],
  [STORAGE, 'void window.localStorage;'],
  [APP, "import React from 'react'; void React; void document.title;"],
  ...Object.keys(LAYERS).map(from => imports(from, './y')),
  ...pairs.filter(([from, to]) => LAYERS[from].includes(to)).map(([from, to]) => imports(from, `../${to}/y`))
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

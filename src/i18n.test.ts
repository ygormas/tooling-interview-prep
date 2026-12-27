import { expect, test } from 'vitest';
import { texts } from './i18n';

test('o guia tem os mesmos passos nos quatro idiomas', () => {
  for (const lang of ['pt', 'en', 'es', 'fr'] as const) {
    const t = texts(lang);
    expect([t.stage1Steps.length, t.stage2Steps.length, t.toolItems.length]).toEqual([4, 5, 4]);
    expect(Object.keys(t).sort()).toEqual(Object.keys(texts('pt')).sort());
  }
});

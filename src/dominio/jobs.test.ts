import { describe, expect, it } from 'vitest';
import { createEmptyDebrief, parseRoadmap } from './roadmap';
import { parseStore, upsertJob, type Job } from './jobs';

const roadmap = parseRoadmap('## Likely questions\n### Pergunta\n> Resposta')!.roadmap;
const job = (id: string): Job => ({ id, createdAt: 1, updatedAt: 1, roadmap, debrief: createEmptyDebrief() });

describe('vagas salvas', () => {
  it('recusa um armazenamento danificado em vez de perder vagas em silêncio', () => {
    expect(() => parseStore('{')).toThrow();
    expect(() => parseStore('{"jobs":[{"id":"a"}]}')).toThrow();
    expect(() => parseStore(JSON.stringify({ jobs: [job('a'), job('a')] }))).toThrow();
  });

  it('lê de volta o que foi salvo, e corrige idioma e vaga aberta inválidos', () => {
    const jobs = [job('a'), job('b')];
    const store = { jobs, activeJobId: 'b', lang: 'es', darkMode: false };
    expect(parseStore(JSON.stringify(store))).toEqual(store);
    expect(parseStore(JSON.stringify({ jobs, activeJobId: 'x', lang: 'xx' })))
      .toEqual({ jobs, activeJobId: 'a', lang: 'pt', darkMode: true });
  });

  it('guarda a marca de cópia do exemplo ao editar e ao reler, e ignora valor inválido', () => {
    const copy: Job = { ...job('a'), fromExample: true };
    const [edited] = upsertJob([copy], 'a', roadmap, createEmptyDebrief(), 9);
    const read = (j: unknown) => parseStore(JSON.stringify({ jobs: [j] })).jobs[0];
    expect(read(edited)).toEqual({ ...copy, updatedAt: 9 });
    expect(read({ ...copy, fromExample: 'sim' })).toEqual(job('a'));
  });

  it('atualiza no lugar, mantendo a criação, e põe a vaga nova no começo', () => {
    const next = upsertJob([job('a'), job('b')], 'b', roadmap, createEmptyDebrief(), 9);
    expect(next.map(j => [j.id, j.createdAt, j.updatedAt])).toEqual([['a', 1, 1], ['b', 1, 9]]);
    expect(upsertJob(next, 'c', roadmap, createEmptyDebrief(), 10)[0]).toMatchObject({ id: 'c', createdAt: 10, updatedAt: 10 });
  });
});

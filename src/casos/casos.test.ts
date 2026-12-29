import { describe, expect, it, vi } from 'vitest';
import { DEMO_SCRIPT_MD } from '../conteudo/templates';
import type { Job, Store } from '../dominio/jobs';
import { MAX_ITEMS, MAX_MD_CHARS, createEmptyDebrief, type Debrief } from '../dominio/roadmap';
import type { StoragePort } from '../portas/storage';
import { editQuestion, toEditForm, toggleChecklistItem } from './editScript';
import { DEMO_ID, checkFile, demoRoadmap, importScript } from './importScript';
import { deleteJob, duplicateJob } from './manageJobs';
import { filterQuestions, formatTime, pace, questionAt, wrapIndex } from './practice';
import { filterJobs, historyInsights } from './reviewHistory';
import { saveJobs } from './saveJobs';

const job = (id: string, debrief: Partial<Debrief> = {}): Job => ({
  id, createdAt: 1, updatedAt: 1, roadmap: demoRoadmap(), debrief: { ...createEmptyDebrief(), ...debrief }
});

describe('importar roteiro', () => {
  const newId = () => 'job_novo';

  it('recusa arquivo grande, sem perguntas ou com perguntas demais', () => {
    const many = '## Likely questions\n' + Array.from({ length: MAX_ITEMS + 1 }, (_, i) => `### Q${i}\n> r`).join('\n');
    expect(importScript('a'.repeat(MAX_MD_CHARS + 1), [], newId)).toEqual({ kind: 'rejected', reason: 'fileSize' });
    expect(importScript('só texto', [], newId)).toEqual({ kind: 'rejected', reason: 'noQuestions' });
    expect(importScript(many, [], newId)).toEqual({ kind: 'rejected', reason: 'tooMany' });
  });

  it('cria uma vaga por roteiro, mas o exemplo é sempre a mesma', () => {
    expect(importScript('## Likely questions\n### Q\n> r', [], newId)).toMatchObject({ kind: 'created', jobId: 'job_novo' });
    expect(importScript(DEMO_SCRIPT_MD, [], newId)).toMatchObject({ kind: 'created', jobId: DEMO_ID });
    const demo = job(DEMO_ID);
    expect(importScript(DEMO_SCRIPT_MD, [demo], newId)).toEqual({ kind: 'existing', job: demo });
  });

  it.each([['a.md', 10, null], ['A.MARKDOWN', 10, null], ['a.pdf', 10, 'fileType'], ['a.txt', MAX_MD_CHARS + 1, 'fileSize']])(
    'arquivo %s com %i bytes: %s', (name, size, result) => expect(checkFile({ name, size })).toBe(result)
  );
});

describe('salvar', () => {
  const store: Store = { jobs: [], activeJobId: '', lang: 'pt', darkMode: true };
  const port = (ok: boolean) => ({ save: vi.fn(() => ok) }) as unknown as StoragePort;

  it('informa o resultado real da gravação', () => {
    expect(saveJobs(port(true), store, null)).toBe('saved');
    expect(saveJobs(port(false), store, null)).toBe('failed');
  });

  it('não grava por cima de dados ilegíveis sem cópia', () => {
    const storage = port(true);
    expect(saveJobs(storage, store, { raw: '{', backedUp: false })).toBe('blocked');
    expect(storage.save).not.toHaveBeenCalled();
    expect(saveJobs(storage, store, { raw: '{', backedUp: true })).toBe('saved');
  });
});

describe('editar roteiro', () => {
  it('abrir e salvar sem mudar mantém a pergunta', () => {
    const r = demoRoadmap();
    r.questions[0] = { ...r.questions[0], targetSec: 45, watchOut: 'a', followUp: 'b' };
    expect(editQuestion(r, 0, toEditForm(r.questions[0]))).toEqual(r);
  });

  it('recusa resposta em branco, mantém o título vazio e limita o tempo', () => {
    const r = demoRoadmap();
    const form = toEditForm(r.questions[0]);
    expect(editQuestion(r, 0, { ...form, body: ' \n ' })).toBeNull();
    expect(editQuestion(r, 0, { ...form, title: ' ', targetSec: 9999 })!.questions[0])
      .toMatchObject({ title: r.questions[0].title, targetSec: 600 });
  });

  it('marca e desmarca só o item escolhido', () => {
    const r = demoRoadmap();
    const done = toggleChecklistItem(r, 1);
    expect(done.checklist.map(i => i.done)).toEqual(r.checklist.map((i, n) => (n === 1 ? !i.done : i.done)));
    expect(toggleChecklistItem(done, 1)).toEqual(r);
  });
});

describe('gerenciar vagas', () => {
  it('a cópia começa com o debriefing em branco', () => {
    const [copy, original] = duplicateJob([job('a', { howWasIt: 'bem' })], job('a', { howWasIt: 'bem' }), 'b', 5);
    expect(copy).toMatchObject({ id: 'b', createdAt: 5, debrief: { howWasIt: '' } });
    expect(copy.roadmap.version).toMatch(/-COPY$/);
    expect(original.debrief.howWasIt).toBe('bem');
  });

  it('excluir a vaga aberta abre a primeira que sobrar', () => {
    const jobs = [job('a'), job('b'), job('c')];
    expect(deleteJob(jobs, 'c', 'c').active?.id).toBe('a');
    expect(deleteJob(jobs, 'c', 'a').active?.id).toBe('c');
    expect(deleteJob([job('a')], 'a', 'a')).toEqual({ jobs: [], active: undefined });
  });
});

describe('treinar', () => {
  it('dá a volta na lista e não sai dela', () => {
    expect([wrapIndex(-1, 6), wrapIndex(6, 6), wrapIndex(3, 6)]).toEqual([5, 0, 3]);
    const r = demoRoadmap();
    expect(questionAt(r, 99)).toBe(r.questions.at(-1));
    expect(questionAt({ ...r, questions: [] }, 0)).toBeNull();
  });

  it('filtra pelo Top 5, na ordem, e pela busca no texto', () => {
    const r = demoRoadmap();
    expect(filterQuestions(r, 'top5', '').map(q => q.top5Rank)).toEqual([1, 2, 3, 4, 5]);
    const word = r.questions[2].paragraphs[0].toUpperCase();
    expect(filterQuestions(r, 'all', word)).toEqual([r.questions[2]]);
    expect(filterQuestions(r, 'all', 'zzzz')).toEqual([]);
  });

  it('avisa a partir de 75% do tempo e só depois da meta diz que passou', () => {
    expect([44, 45, 60, 61].map(s => pace(s, 60))).toEqual(['good', 'warn', 'warn', 'over']);
    expect([formatTime(0), formatTime(75), formatTime(600)]).toEqual(['00:00', '01:15', '10:00']);
  });
});

describe('rever o histórico', () => {
  const jobs = [
    job('a', { finalResult: 'positive', selfScore: 5 }),
    job('b', { finalResult: 'negative', selfScore: 2, feedbackDetails: 'x', receivedFeedback: false }),
    job('c')
  ];

  it('conta os resultados e só tira média de quem fez o debriefing', () => {
    expect(historyInsights(jobs)).toMatchObject({ total: 3, positive: 1, negative: 1, pending: 1, avgScore: '3.5' });
    expect(historyInsights([job('c')]).avgScore).toBe('—');
  });

  it('só mostra o feedback que a pessoa disse ter recebido', () => {
    expect(historyInsights(jobs).lessons).toMatchObject([{ id: 'b', feedback: '' }]);
    expect(filterJobs(jobs, 'positive').map(j => j.id)).toEqual(['a']);
    expect(filterJobs(jobs, 'all')).toBe(jobs);
  });
});

it('o exemplo pode ser reaberto, mas não altera indicadores ou filtros de resultado', () => {
  const list = [job(DEMO_ID, { finalResult: 'positive', doDifferently: 'Exemplo' }), job('real')];
  expect(historyInsights(list)).toEqual(historyInsights(list.slice(1)));
  expect(filterJobs(list, 'positive')).toEqual([]);
  expect(filterJobs(list, 'all')).toHaveLength(2);
});

it('a cópia do exemplo, e a cópia da cópia, também ficam fora; a cópia de uma vaga real conta', () => {
  const [copy] = duplicateJob([], job(DEMO_ID), 'c1', 5);
  const [again] = duplicateJob([], copy, 'c2', 6);
  const [real] = duplicateJob([], job('real'), 'r2', 7);
  const list = [copy, again, real].map(j => ({ ...j, debrief: { ...j.debrief, finalResult: 'positive' as const } }));
  expect(historyInsights(list)).toMatchObject({ total: 1, positive: 1 });
  expect(filterJobs(list, 'positive').map(j => j.id)).toEqual(['r2']);
  expect(filterJobs(list, 'all')).toHaveLength(3);
  expect(real).not.toHaveProperty('fromExample');
});

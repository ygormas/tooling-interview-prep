import { describe, expect, it } from 'vitest';
import { classifySection, parseRoadmap, sanitizeDebrief, sanitizeRoadmap, serializeRoadmapToMarkdown, splitTitleAndTime, type SectionKind } from './roadmap';
import { parseStore } from './storage';
import { DEMO_SCRIPT_MD } from './templates';

const EN = `# Interview script: Ana Example, Sample Company

**Role:** Data Analyst, remote
**When:** Monday, 10:00

## The one thing she should remember

> I turn data into decisions.

## Practice these five first

1. Tell me about yourself

## Likely questions

### Tell me about yourself (45 to 60 seconds)

> I work with data.
>
> I like clear answers.

Use this only if it is true for you.

**Why did you leave your last job?**

> I moved to another city.

### What do you know about compliance?

> I know the basics.

| Term | Meaning |
|---|---|
| SOC 2 | A report |

**Watch out:** line one
line two

## Questions for her

1. What are the next steps?

## Useful phrases

- Could you say that again?

## Mistakes to avoid

| Avoid | Say |
|---|---|
| I'm agree | I agree |

## Something else

text
`;

describe('importador', () => {
  it('lê o exemplo completo sem avisos', () => {
    const r = parseRoadmap(DEMO_SCRIPT_MD)!;
    expect(r.roadmap.questions).toHaveLength(6);
    expect(r.roadmap.questions.filter(q => q.top5Rank)).toHaveLength(5);
    expect(r.report).toEqual({ missing: [], ignored: [] });
  });

  it('exportar e importar de novo não perde nada', () => {
    const a = parseRoadmap(DEMO_SCRIPT_MD)!.roadmap;
    expect(parseRoadmap(serializeRoadmapToMarkdown(a))!.roadmap).toEqual(a);
  });

  it('lê um roteiro em inglês sem seções numeradas', () => {
    const { roadmap: r, report } = parseRoadmap(EN)!;
    expect(r.role).toBe('Data Analyst, remote');
    expect(r.coreMessage).toBe('I turn data into decisions.');
    expect(r.questionsToAsk).toEqual(['What are the next steps?']);
    expect(r.rescuePhrases[0].phrase).toBe('Could you say that again?');
    expect(r.avoidTable).toEqual([{ avoid: "I'm agree", prefer: 'I agree', why: '' }]);
    expect(report).toEqual({ missing: ['checklist'], ignored: ['Something else'] });
  });

  it('não mistura orientação com o texto para ler em voz alta', () => {
    const [first, second, third] = parseRoadmap(EN)!.roadmap.questions;
    expect(first.paragraphs).toEqual(['I work with data.', 'I like clear answers.']);
    expect(first.watchOut).toBe('Use this only if it is true for you.');
    expect(second.title).toBe('Why did you leave your last job?');
    expect(third.watchOut).toBe('Term: Meaning SOC 2: A report line one line two');
  });

  it('nunca preenche campos ausentes com dados de outra pessoa', () => {
    const r = parseRoadmap('## Pergunta um\n\nResposta minha')!;
    expect(r.roadmap.company).toBe('Empresa não informada');
    expect(r.roadmap.coreMessage).toBe('');
    expect(r.roadmap.questions[0].paragraphs).toEqual(['Resposta minha']);
    expect(r.report.missing).toContain('role');
  });

  it('entende tempo simples, intervalo e minutos', () => {
    expect(splitTitleAndTime('A (45s)', 60)).toEqual({ title: 'A', targetSec: 45 });
    expect(splitTitleAndTime('A (45 a 60 segundos)', 30)).toEqual({ title: 'A', targetSec: 60 });
    expect(splitTitleAndTime('A (60–90s)', 30)).toEqual({ title: 'A', targetSec: 90 });
    expect(splitTitleAndTime('A (1 min)', 30)).toEqual({ title: 'A', targetSec: 60 });
    expect(splitTitleAndTime('A (B2)', 30)).toEqual({ title: 'A (B2)', targetSec: 30 });
  });

  it('recusa texto vazio ou grande demais', () => {
    expect(parseRoadmap('')).toBeNull();
    expect(parseRoadmap('## A\n\n' + 'x'.repeat(1_000_001))).toBeNull();
  });

  it.each<[string, SectionKind | null]>([
    ['## 3. O que o recrutador deve lembrar', 'core'],
    ['## 4. Treine estas cinco primeiro', 'top5'],
    ['## 6. Perguntas para o recrutador', 'ask'],
    ['## Preguntas para el reclutador', 'ask'],
    ['## Questions probables', 'questions'],
    ['## Phrases utiles', 'phrases'],
    ['## Receita de bolo', null]
  ])('classifica %s', (h, kind) => expect(classifySection(h)).toBe(kind));
});

describe('dados salvos', () => {
  it('corrige tipos errados e descarta campos estranhos', () => {
    const r = sanitizeRoadmap({ company: 42, questions: [{ title: 'A', targetSec: 'x', paragraphs: ['ok', 1], extra: 1 }] })!;
    expect(r.company).toBe('Empresa não informada');
    expect(r.questions[0]).toMatchObject({ targetSec: 60, paragraphs: ['ok'] });
    expect(r.questions[0]).not.toHaveProperty('extra');
    expect(sanitizeDebrief({ selfScore: 99, finalResult: 'x' })).toMatchObject({ selfScore: 4, finalResult: 'pending' });
  });

  it('recusa um armazenamento danificado em vez de perder vagas em silêncio', () => {
    expect(() => parseStore('{')).toThrow();
    expect(() => parseStore('{"jobs":[{"id":"a"}]}')).toThrow();
  });
});

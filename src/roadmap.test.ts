import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_ITEMS, classifySection, exceedsLimits, parseRoadmap, sanitizeDebrief, sanitizeRoadmap, serializeRoadmapToMarkdown, splitTitleAndTime, type SectionKind } from './roadmap';
import { BACKUP_KEY, STORE_KEY, clearStore, loadStore, parseStore, readBackup, saveStore } from './storage';
import { DEMO_SCRIPT_MD, ROTEIRO_TERMS, TEMPLATE_ROTEIRO_MD } from './templates';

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

describe('exportar e importar respostas editadas (F2)', () => {
  const roundTrip = (patch: object) => {
    const a = parseRoadmap(DEMO_SCRIPT_MD)!.roadmap;
    Object.assign(a.questions[0], patch);
    const b = parseRoadmap(serializeRoadmapToMarkdown(a))!.roadmap;
    expect(b).toEqual(a);
  };

  it.each([
    ['quebra simples', ['Primeira linha\nSegunda linha']],
    ['lista', ['Três pontos:\n- um\n- dois', 'Outro parágrafo']],
    ['linhas que parecem marcação', ['a\n> b\n| c |\n### d\n## e\n1. f']],
    ['barra no fim da linha', ['C:\\\nfim\\', 'próximo']]
  ])('resposta com %s', (_, paragraphs) => roundTrip({ paragraphs }));

  it.each([
    ['duas linhas', 'um\ndois'],
    ['dois parágrafos', 'um\n\ndois'],
    ['linhas que parecem marcação', 'um\n### dois\n## três\n> quatro\n- cinco\n| seis |']
  ])('atenção e continuação com %s', (_, text) => {
    roundTrip({ watchOut: text });
    roundTrip({ followUp: text });
    roundTrip({ watchOut: text, followUp: text });
  });

  it('linhas quebradas pela largura do texto continuam sendo um parágrafo', () => {
    const r = parseRoadmap('## Likely questions\n\n### A\n\n> uma\n> duas  \n> três\n')!.roadmap;
    expect(r.questions[0].paragraphs).toEqual(['uma duas\ntrês']);
  });
});

describe('roteiro completo em cada idioma', () => {
  // O próprio modelo, com os termos trocados pelos da tabela, como a IA deve entregar.
  const build = (lang: number) => {
    const t = ROTEIRO_TERMS.map(r => r[lang]);
    return `# ${t[0]}: Ana Exemplo, Empresa\n\n## 1. ${t[1]}\n\n- **${t[2]}:** Analista\n- **${t[3]}:** 30/12/2026\n- **${t[4]}:** RH\n- **${t[5]}:** Resumo\n- **${t[6]}:** SQL, BI\n
## 2. ${t[7]}\n\n45 s\n\n## 3. ${t[8]}\n\n> Mensagem\n\n**${t[9]}:** Fato\n\n## 4. ${t[10]}\n\n1. Q2 (30s)\n\n## 5. ${t[11]}\n\n### Q1 (30s)\n\n> R1\n\n**${t[12]}:** cuidado\n\n**${t[13]}:** detalhe\n\n### Q2\n\n> R2\n
## 6. ${t[14]}\n\n1. P1\n\n## 7. ${t[15]}\n\n- **X:** frase\n\n## 8. ${t[16]}\n\n| a | b | c |\n|---|---|---|\n| e | p | q |\n\n## 9. ${t[17]}\n\n- [ ] item\n`;
  };

  it.each([['pt', 0], ['en', 1], ['es', 2], ['fr', 3]])('%s: lê todos os campos, sem avisos', (_, lang) => {
    const { roadmap: r, report } = parseRoadmap(build(lang))!;
    expect(report).toEqual({ missing: [], ignored: [] });
    expect(r).toMatchObject({
      interviewer: 'Ana Exemplo', company: 'Empresa', role: 'Analista', when: '30/12/2026', format: 'RH',
      summaryOneLine: 'Resumo', topThreeReqs: ['SQL', 'BI'], defaultTargetSec: 45,
      coreMessage: 'Mensagem', coreProof: 'Fato', questionsToAsk: ['P1'],
      rescuePhrases: [{ situation: 'X', phrase: 'frase' }], avoidTable: [{ avoid: 'e', prefer: 'p', why: 'q' }],
      checklist: [{ done: false, text: 'item' }]
    });
    expect(r.questions[0]).toMatchObject({ paragraphs: ['R1'], watchOut: 'cuidado', followUp: 'detalhe', top5Rank: null });
    expect(r.questions[1]).toMatchObject({ targetSec: 45, top5Rank: 1 });
  });

  it('o modelo mostra a tabela e usa os mesmos termos em português', () => {
    ROTEIRO_TERMS.forEach(row => {
      expect(TEMPLATE_ROTEIRO_MD).toContain(`| ${row.join(' | ')} |`);
      expect(TEMPLATE_ROTEIRO_MD.split('```markdown')[1]).toContain(row[0]);
    });
  });

  it('avisa quando não reconhece um campo da vaga', () => {
    const md = '## A vaga\n\n- **Cargo:** X\n- **Salário:** 10\n\n## Perguntas prováveis\n\n### A\n\n> b';
    expect(parseRoadmap(md)!.report.ignored).toEqual(['Salário']);
  });
});

describe('limites iguais na importação e na recuperação (F1)', () => {
  const script = (n: number) => '## Likely questions\n' + Array.from({ length: n }, (_, i) => `### Q${i}\n> r`).join('\n');

  it.each([[MAX_ITEMS - 1, false], [MAX_ITEMS, false], [MAX_ITEMS + 1, true]])('%i perguntas', (n, over) => {
    const r = parseRoadmap(script(n))!.roadmap;
    expect(exceedsLimits(r)).toBe(over);
    // Mesmo acima do limite, o que já estiver salvo volta inteiro.
    expect(sanitizeRoadmap(JSON.parse(JSON.stringify(r)))).toEqual(r);
  });

  it.each([49_999, 50_000, 50_001])('campo com %i caracteres volta inteiro', n => {
    const r = parseRoadmap(DEMO_SCRIPT_MD)!.roadmap;
    r.questions[0].watchOut = 'a'.repeat(n);
    expect(sanitizeRoadmap(JSON.parse(JSON.stringify(r)))).toEqual(r);
  });
});

describe('dados salvos que não dá para ler (S1)', () => {
  const memory = (refuse: (key: string) => boolean = () => false) => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => { if (refuse(k)) throw new Error('QuotaExceededError'); m.set(k, v); },
      removeItem: (k: string) => m.delete(k)
    });
    return m;
  };
  afterEach(() => vi.unstubAllGlobals());

  it('guarda a cópia e informa que guardou', () => {
    memory().set(STORE_KEY, '{ruim');
    expect(loadStore().damaged).toEqual({ raw: '{ruim', backedUp: true });
    expect(readBackup()).toBe('{ruim');
    expect(loadStore().damaged?.backedUp).toBe(true);
  });

  it('sem espaço, informa que não há cópia e mantém o original', () => {
    const m = memory(k => k === BACKUP_KEY);
    m.set(STORE_KEY, '{ruim');
    expect(loadStore().damaged).toEqual({ raw: '{ruim', backedUp: false });
    expect(m.get(STORE_KEY)).toBe('{ruim');
    expect(readBackup()).toBeNull();
  });

  it('não apaga uma cópia anterior diferente', () => {
    const m = memory();
    m.set(BACKUP_KEY, 'antiga').set(STORE_KEY, '{nova');
    expect(loadStore().damaged).toEqual({ raw: '{nova', backedUp: false });
    expect(readBackup()).toBe('antiga');
  });

  it('acesso negado não gera aviso falso', () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('SecurityError'); } });
    expect(loadStore().damaged).toBeNull();
    expect(readBackup()).toBeNull();
    expect(saveStore(loadStore().store)).toBe(false);
  });

  it('apagar os dados remove também a cópia', () => {
    const m = memory();
    m.set(STORE_KEY, '{ruim');
    loadStore();
    expect(clearStore()).toBe(true);
    expect(m.size).toBe(0);
  });
});

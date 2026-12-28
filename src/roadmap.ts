// Leitura, validação e escrita do roteiro em Markdown. Sem React e sem acesso a rede.

export type Question = {
  id: string;
  number: number;
  title: string;
  targetSec: number;
  paragraphs: string[];
  watchOut: string;
  followUp: string;
  top5Rank: number | null;
};

export type Roadmap = {
  interviewer: string;
  company: string;
  version: string;
  role: string;
  when: string;
  format: string;
  summaryOneLine: string;
  topThreeReqs: string[];
  defaultTargetSec: number;
  expectedQuestionsInfo: string;
  coreMessage: string;
  coreProof: string;
  questions: Question[];
  questionsToAsk: string[];
  rescuePhrases: { situation: string; phrase: string }[];
  avoidTable: { avoid: string; prefer: string; why: string }[];
  checklist: { done: boolean; text: string }[];
};

export type Debrief = {
  howWasIt: string;
  selfScore: number;
  selfEvaluation: string;
  doDifferently: string;
  candidatePerception: string;
  finalResult: 'positive' | 'negative' | 'pending';
  receivedFeedback: boolean;
  feedbackDetails: string;
  updatedAt: number | null;
};

export type SectionKind =
  | 'role' | 'time' | 'core' | 'top5' | 'questions' | 'ask' | 'phrases' | 'avoid' | 'checklist';

export type ImportReport = { missing: SectionKind[]; ignored: string[] };

export const MAX_MD_CHARS = 1_000_000;
// Vale só na importação. O que já foi salvo volta inteiro, sem corte.
export const MAX_ITEMS = 500;

export const exceedsLimits = (r: Roadmap) =>
  [r.questions, r.topThreeReqs, r.questionsToAsk, r.rescuePhrases, r.avoidTable, r.checklist].some(l => l.length > MAX_ITEMS)
  || r.questions.some(q => q.paragraphs.length > MAX_ITEMS);

export function createEmptyDebrief(): Debrief {
  return {
    howWasIt: '',
    selfScore: 4,
    selfEvaluation: '',
    doDifferently: '',
    candidatePerception: '',
    finalResult: 'pending',
    receivedFeedback: false,
    feedbackDetails: '',
    updatedAt: null
  };
}

const EMPTY: Omit<Roadmap, 'questions'> = {
  interviewer: 'Entrevistador',
  company: 'Empresa não informada',
  version: 'V1',
  role: 'Cargo não informado',
  when: 'Data não informada',
  format: 'Formato não informado',
  summaryOneLine: '',
  topThreeReqs: [],
  defaultTargetSec: 60,
  expectedQuestionsInfo: '',
  coreMessage: '',
  coreProof: '',
  questionsToAsk: [],
  rescuePhrases: [],
  avoidTable: [],
  checklist: []
};

// A ordem importa: "Perguntas para o recrutador" precisa ser testada antes de "Perguntas".
const SECTION_PATTERNS: [SectionKind, RegExp][] = [
  ['ask', /(perguntas|quest(?:ions|ões)|preguntas).*(recrutador|entrevistador|recruiter|interviewer|reclutador|recruteur|for (?:her|him|them)|to ask|para (?:ela|ele|fazer|hacer)|à poser)/i],
  ['core', /(lembrar|remember|one thing|recordar|retenir|se souvenir)/i],
  ['time', /(tempo de resposta|response time|answer time|pacing|tiempo de respuesta|temps de réponse)/i],
  ['top5', /(estas cinco|these five|cinco primer|cinco primeir|top ?5|cinq)/i],
  ['questions', /(prováve|provave|possíve|likely|probable)/i],
  ['phrases', /(frases|phrases)/i],
  ['avoid', /(evitar|avoid|éviter)/i],
  ['checklist', /(antes d|before the|checklist|avant l)/i],
  ['role', /^(?:a vaga|the role|the job|the position|role|job|el puesto|la vacante|la oferta|le poste|l[’']offre)\b/i]
];

export function classifySection(header: string): SectionKind | null {
  const clean = header.replace(/^#+\s*/, '').replace(/^\d+[.)]\s*/, '').trim();
  return SECTION_PATTERNS.find(([, re]) => re.test(clean))?.[0] ?? null;
}

const TIME_RE =
  /\s*\(\s*(\d+)\s*(?:(?:a|à|to|-|–|—)\s*(\d+)\s*)?(s|seg|sec|segundos?|seconds?|secondes?|min|minutos?|minutes?)\.?\s*\)\s*$/i;

function clampSec(n: number) {
  return Math.min(600, Math.max(5, Math.round(n)));
}

// Em um intervalo, como "(45 a 60 segundos)", vale o limite maior.
export function splitTitleAndTime(raw: string, fallback: number) {
  const m = raw.match(TIME_RE);
  if (!m) return { title: raw.trim(), targetSec: fallback };
  const value = Number(m[2] || m[1]) * (/^min/i.test(m[3]) ? 60 : 1);
  return { title: raw.replace(TIME_RE, '').trim(), targetSec: clampSec(value) };
}

const strip = (s: string) => s.replace(/\*\*/g, '').trim();
const tableCells = (line: string) => line.split('|').slice(1, -1).map(c => c.trim());
const isTableRule = (line: string) => /^\|[\s:|-]+\|?$/.test(line);
const norm = (s: string) =>
  splitTitleAndTime(s, 0).title.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').trim();

const WATCH_RE = /^\*\*(?:Atenção|Atencao|Watch out|Caution|Atención|Attention|Cuidado|Ojo)\s*:?\s*\*\*\s*:?\s*/i;
const FOLLOW_RE = /^\*\*(?:Se perguntarem mais|If they ask more|If she asks more|Follow-up|Si (?:te )?preguntan más|S[’']ils (?:en )?demandent plus|Si on vous (?:en )?demande plus)\s*:?\s*\*\*\s*:?\s*/i;

const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const META: [RegExp, 'role' | 'when' | 'format' | 'summaryOneLine' | 'topThreeReqs'][] = [
  [/^(?:cargo|vaga|role|position|job|puesto|poste)$/, 'role'],
  [/^(?:quando|when|date|data|fecha|cuando|quand)$/, 'when'],
  [/^(?:formato?|stage|etapa|etape)$/, 'format'],
  [/^(?:o que a vaga pede|summary|resum|what the (?:role|job|position) |(?:lo )?que pide|ce que .*(?:demande|recherche))/, 'summaryOneLine'],
  [/(?:exigenc|requisit|requerimient|requirement)/, 'topThreeReqs']
];

// Uma linha "**Rótulo:** valor". Devolve o rótulo quando não o reconhece, para o relatório avisar.
function readMeta(line: string, out: Omit<Roadmap, 'questions'>) {
  const m = line.match(/^\s*(?:[-*]\s+)?\*\*([^*]+?)\s*:?\s*\*\*\s*:?\s*(.+)$/);
  if (!m) return { read: false };
  const label = m[1].trim();
  const value = strip(m[2]);
  const key = META.find(([re]) => re.test(plain(label)))?.[1];
  if (!key) return { read: false, unknown: label };
  if (key === 'topThreeReqs') out.topThreeReqs = value.split(/,|;/).map(r => r.trim()).filter(Boolean);
  else out[key] = value;
  return { read: true };
}

// Barra invertida no fim da linha é a quebra de linha do Markdown. Em número par, são barras do próprio texto.
function lineEnd(line: string) {
  const bars = line.match(/\\+$/)?.[0].length ?? 0;
  return { text: line.slice(0, line.length - bars) + '\\'.repeat(bars >> 1), hard: bars % 2 === 1 };
}

const joinLines = (lines: { text: string; hard: boolean }[]) =>
  lines.map((l, i) => l.text + (i === lines.length - 1 ? '' : l.hard ? '\n' : ' ')).join('');

type Draft = { title: string; targetSec: number; lines: string[] };

function buildQuestion(d: Draft): Omit<Question, 'id' | 'number' | 'top5Rank'> | null {
  const hasQuotes = d.lines.some(l => l.trim().startsWith('>'));
  const spoken: string[] = [];
  const notes: string[] = [];
  const follow: string[] = [];
  let quote: { text: string; hard: boolean }[] = [];
  // Linhas seguidas continuam o último bloco. Uma linha em branco o encerra.
  let target: string[] | null = null;
  // A linha anterior terminou com barra invertida: esta é texto, mesmo que pareça marcação.
  let hard = false;
  const note = (list: string[], raw: string) => {
    const end = lineEnd(raw);
    list.push(strip(end.text));
    target = list;
    hard = end.hard;
  };

  const flush = () => {
    if (quote.length) spoken.push(joinLines(quote));
    quote = [];
  };

  d.lines.forEach(line => {
    const t = line.trim();
    if (hard && target) {
      const end = lineEnd(t);
      target[target.length - 1] += `\n${strip(end.text)}`;
      hard = end.hard;
      return;
    }
    if (!t) { flush(); target = null; return; }
    if (t.startsWith('>')) {
      target = null;
      const end = lineEnd(t.replace(/^>\s?/, ''));
      const text = strip(end.text);
      // Dois espaços no fim também são quebra de linha no Markdown.
      if (text) quote.push({ text, hard: end.hard || / {2,}$/.test(line) }); else flush();
      return;
    }
    flush();
    if (WATCH_RE.test(t)) { note(notes, t.replace(WATCH_RE, '')); return; }
    if (FOLLOW_RE.test(t)) { note(follow, t.replace(FOLLOW_RE, '')); return; }
    if (t.startsWith('|')) {
      if (!isTableRule(t)) notes.push(strip(tableCells(t).join(': ')));
      return;
    }
    const text = strip(t.replace(/^[-*]\s+/, ''));
    if (target) { target[target.length - 1] += ` ${text}`; return; }
    // Com respostas em citação (>), texto solto é orientação e não deve ser lido em voz alta.
    if (hasQuotes) { notes.push(text); target = notes; } else { spoken.push(text); target = spoken; }
  });
  flush();

  if (!spoken.length && !notes.length && !follow.length) return null;
  return {
    title: d.title,
    targetSec: d.targetSec,
    paragraphs: spoken,
    watchOut: notes.filter(Boolean).join(' '),
    followUp: follow.filter(Boolean).join(' ')
  };
}

function readQuestions(body: string, defaultSec: number) {
  const drafts: Draft[] = [];
  let hard = false;
  body.split('\n').forEach(line => {
    const t = line.trim();
    const continues = hard;
    hard = drafts.length > 0 && lineEnd(t).hard;
    if (continues) { drafts[drafts.length - 1].lines.push(line); return; }
    const heading = t.match(/^###+\s+(.+)$/);
    // Linha só em negrito, dentro de uma pergunta, abre uma pergunta de continuação.
    const sub = drafts.length && !WATCH_RE.test(t) && !FOLLOW_RE.test(t) ? t.match(/^\*\*([^*]+)\*\*$/) : null;
    if (heading || sub) {
      const raw = strip((heading || sub)![1]).replace(/:$/, '');
      drafts.push({ ...splitTitleAndTime(raw, defaultSec), lines: [] });
    } else {
      drafts[drafts.length - 1]?.lines.push(line);
    }
  });
  return drafts.map(buildQuestion).filter(q => q !== null && q.paragraphs.length > 0);
}

export function parseRoadmap(rawMd: string): { roadmap: Roadmap; report: ImportReport } | null {
  const md = (rawMd || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  if (!md || md.length > MAX_MD_CHARS) return null;

  const base = structuredClone(EMPTY);
  const top5: string[] = [];
  const ignored: string[] = [];
  const found = new Set<SectionKind>();
  let questions: ReturnType<typeof readQuestions> = [];

  const h1 = md.match(/^#\s+(.+)$/m);
  if (h1) {
    let title = h1[1]
      .replace(/^(?:Roteiro de entrevista|Interview script|Interview prep|Gui[oó]n de entrevista|Script d[’']entretien)\s*[:\-–]\s*/i, '')
      .trim();
    const v = title.match(/\((V\d+(?:-COPY)*)\)\s*$/i);
    if (v) { base.version = v[1].toUpperCase(); title = title.slice(0, v.index).trim(); }
    const parts = title.split(/,|•|\s+-\s+|\s+at\s+/i).map(p => p.trim()).filter(Boolean);
    if (parts[0]) base.interviewer = parts[0];
    if (parts.length > 1) base.company = parts.slice(1).join(' ');
  }

  const [preamble, ...sections] = md.split(/\n(?=##\s+)/);
  const all = /^##\s/.test(preamble) ? [preamble, ...sections] : sections;
  if (all !== sections || preamble) {
    const read = preamble.split('\n').map(l => readMeta(l, base));
    if (read.some(r => r.read)) found.add('role');
  }

  const parsed = all.map(sec => {
    const [head, ...lines] = sec.split('\n');
    return { head: head.replace(/^##\s+/, '').trim(), kind: classifySection(head), lines };
  });

  // O tempo padrão vale para as perguntas, mesmo que a seção venha depois.
  parsed.filter(p => p.kind === 'time').forEach(({ lines }) => {
    base.expectedQuestionsInfo = lines.join('\n').trim();
    const m = base.expectedQuestionsInfo.match(/(\d+)\s*(?:segundos|seconds|secondes|sec\b|s\b)/i);
    if (m) base.defaultTargetSec = clampSec(Number(m[1]));
  });

  parsed.forEach(({ head, kind, lines }) => {
    if (!kind) return;
    found.add(kind);
    const items = lines.map(l => l.trim()).filter(Boolean);

    if (kind === 'role') items.forEach(l => {
      const { unknown } = readMeta(l, base);
      if (unknown) ignored.push(unknown);
    });
    if (kind === 'core') {
      const quotes = items.filter(l => l.startsWith('>')).map(l => strip(l.replace(/^>\s*/, '')).replace(/^["“]|["”]$/g, ''));
      const proof = items.find(l => /^\*\*(?:Prova|Proof|Prueba|Preuve)/i.test(l));
      base.coreMessage = quotes.filter(Boolean).join(' ') || strip(items.find(l => l !== proof) || '');
      if (proof) base.coreProof = strip(proof.replace(/^\*\*[^*]+\*\*\s*:?\s*/, ''));
    }
    if (kind === 'top5') items.forEach(l => {
      const m = l.match(/^\d+[.)]\s+(.+)/);
      if (m) top5.push(strip(m[1]));
    });
    if (kind === 'questions') questions = questions.concat(readQuestions(lines.join('\n'), base.defaultTargetSec));
    if (kind === 'ask') items.forEach(l => {
      const m = l.match(/^(?:\d+[.)]|[-*])\s+(.+)/);
      if (m) base.questionsToAsk.push(strip(m[1]));
    });
    if (kind === 'phrases') items.forEach(l => {
      const labelled = l.match(/^[-*]\s+\*\*([^*]+)\*\*\s*:?\s*(.+)/);
      const plain = l.match(/^[-*]\s+(.+)/);
      if (labelled) base.rescuePhrases.push({ situation: labelled[1].replace(/:$/, '').trim(), phrase: strip(labelled[2]) });
      else if (plain) base.rescuePhrases.push({ situation: '', phrase: strip(plain[1]) });
    });
    if (kind === 'avoid') {
      const rows = items.filter(l => l.startsWith('|'));
      const rule = rows.findIndex(isTableRule);
      rows.slice(rule + 1).forEach(l => {
        const [avoid = '', prefer = '', why = ''] = tableCells(l).map(strip);
        if (avoid || prefer) base.avoidTable.push({ avoid, prefer, why });
      });
    }
    if (kind === 'checklist') items.forEach(l => {
      const m = l.match(/^[-*]\s+\[([ xX])\]\s+(.+)/);
      if (m) base.checklist.push({ done: m[1].toLowerCase() === 'x', text: strip(m[2]) });
    });
    void head;
  });

  // Arquivo simples: cada "## Pergunta" com a resposta abaixo.
  if (questions.length === 0) {
    const simple = parsed.filter(p => !p.kind);
    questions = readQuestions(
      simple.map(p => `### ${p.head}\n${p.lines.join('\n')}`).join('\n'),
      base.defaultTargetSec
    );
  } else {
    parsed.filter(p => !p.kind).forEach(p => ignored.push(p.head));
  }
  if (questions.length === 0) return null;

  const list: Question[] = questions.map((q, i) => ({ ...q!, id: `q_${i + 1}`, number: i + 1, top5Rank: null }));

  top5.slice(0, 5).forEach((title, i) => {
    const wanted = norm(title);
    if (!wanted) return;
    const free = list.filter(q => q.top5Rank === null);
    const match =
      free.find(q => norm(q.title) === wanted) ||
      free.find(q => norm(q.title).includes(wanted) || wanted.includes(norm(q.title)));
    if (match) match.top5Rank = i + 1;
  });
  if (!list.some(q => q.top5Rank !== null)) {
    list.slice(0, 5).forEach((q, i) => { q.top5Rank = i + 1; });
  }

  const has: Record<SectionKind, boolean> = {
    role: found.has('role'),
    time: true,
    core: Boolean(base.coreMessage),
    top5: true,
    questions: true,
    ask: base.questionsToAsk.length > 0,
    phrases: base.rescuePhrases.length > 0,
    avoid: base.avoidTable.length > 0,
    checklist: base.checklist.length > 0
  };
  const missing = (Object.keys(has) as SectionKind[]).filter(k => !has[k]);
  return { roadmap: { ...base, questions: list }, report: { missing, ignored } };
}

// --- Validação do que volta do armazenamento -------------------------------

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback);
const arr = (v: unknown) => (Array.isArray(v) ? v : []);
const strs = (v: unknown) => arr(v).filter((x): x is string => typeof x === 'string');

export function sanitizeRoadmap(v: unknown): Roadmap | null {
  if (!isObj(v)) return null;
  const questions = arr(v.questions).filter(isObj).map((q, i): Question => ({
    id: `q_${i + 1}`,
    number: i + 1,
    title: str(q.title, `#${i + 1}`),
    targetSec: clampSec(Number(q.targetSec) || 60),
    paragraphs: strs(q.paragraphs),
    watchOut: str(q.watchOut),
    followUp: str(q.followUp),
    top5Rank: Number.isInteger(q.top5Rank) ? (q.top5Rank as number) : null
  }));
  if (!questions.length) return null;
  return {
    interviewer: str(v.interviewer, EMPTY.interviewer),
    company: str(v.company, EMPTY.company),
    version: str(v.version, EMPTY.version),
    role: str(v.role, EMPTY.role),
    when: str(v.when, EMPTY.when),
    format: str(v.format, EMPTY.format),
    summaryOneLine: str(v.summaryOneLine),
    topThreeReqs: strs(v.topThreeReqs),
    defaultTargetSec: clampSec(Number(v.defaultTargetSec) || 60),
    expectedQuestionsInfo: str(v.expectedQuestionsInfo),
    coreMessage: str(v.coreMessage),
    coreProof: str(v.coreProof),
    questions,
    questionsToAsk: strs(v.questionsToAsk),
    rescuePhrases: arr(v.rescuePhrases).filter(isObj).map(r => ({ situation: str(r.situation), phrase: str(r.phrase) })),
    avoidTable: arr(v.avoidTable).filter(isObj).map(r => ({ avoid: str(r.avoid), prefer: str(r.prefer), why: str(r.why) })),
    checklist: arr(v.checklist).filter(isObj).map(c => ({ done: c.done === true, text: str(c.text) }))
  };
}

export function sanitizeDebrief(v: unknown): Debrief {
  if (!isObj(v)) return createEmptyDebrief();
  const score = Number(v.selfScore);
  return {
    howWasIt: str(v.howWasIt),
    selfScore: score >= 1 && score <= 5 ? Math.round(score) : 4,
    selfEvaluation: str(v.selfEvaluation),
    doDifferently: str(v.doDifferently),
    candidatePerception: str(v.candidatePerception),
    finalResult: v.finalResult === 'positive' || v.finalResult === 'negative' ? v.finalResult : 'pending',
    receivedFeedback: v.receivedFeedback === true,
    feedbackDetails: str(v.feedbackDetails),
    updatedAt: typeof v.updatedAt === 'number' ? v.updatedAt : null
  };
}

// --- Escrita em Markdown -----------------------------------------------------

export function formatDebriefToMarkdown(jobRecord: { roadmap: Roadmap; debrief: Debrief }) {
  const r = jobRecord.roadmap;
  const d = jobRecord.debrief;
  const outcomeLabel =
    d.finalResult === 'positive'
      ? 'Positivo (Aprovado / Avançou)'
      : d.finalResult === 'negative'
      ? 'Negativo (Não avançou)'
      : 'Em andamento / Aguardando retorno';

  return `# Debriefing de Entrevista: ${r.interviewer} • ${r.company}

## Dados do Processo
- **Cargo:** ${r.role}
- **Quando / Formato:** ${r.when} • ${r.format}
- **Resultado Final:** ${outcomeLabel}
- **Autoavaliação (1 a 5):** ${d.selfScore}/5
- **Recebeu Feedback?** ${d.receivedFeedback ? 'Sim' : 'Não'}

---

## 1. Como foi a entrevista?
${d.howWasIt || '*(Não preenchido)*'}

## 2. Qual sua autoavaliação no processo?
**Nota:** ${d.selfScore}/5
${d.selfEvaluation || '*(Não preenchido)*'}

## 3. Faria algo diferente?
${d.doDifferently || '*(Não preenchido)*'}

## 4. Que imagem você acha que passou?
${d.candidatePerception || '*(Não preenchido)*'}

## 5. Resultado Final
**${outcomeLabel}**

## 6. Feedback recebido sobre a entrevista
**Recebeu feedback?** ${d.receivedFeedback ? 'Sim' : 'Não'}
${d.feedbackDetails ? `\n> ${d.feedbackDetails.replace(/\n/g, '\n> ')}` : ''}
`;
}

// Cada quebra de linha vira "\\" no fim da linha, para a importação devolver o mesmo texto.
const mdLines = (text: string, prefix: string) =>
  text.split('\n').map(l => l.trim().replace(/\\+$/, b => b + b)).join(`\\\n${prefix}`);

export function serializeRoadmapToMarkdown(data: Roadmap) {
  let out = `# Roteiro de entrevista: ${data.interviewer}, ${data.company} (${data.version})\n\n`;
  out += `## 1. A vaga\n\n`;
  out += `- **Cargo:** ${data.role}\n`;
  out += `- **Quando:** ${data.when}\n`;
  out += `- **Formato:** ${data.format}\n`;
  if (data.summaryOneLine) out += `- **O que a vaga pede, em uma frase:** ${data.summaryOneLine}\n`;
  if (data.topThreeReqs?.length) out += `- **As três exigências principais:** ${data.topThreeReqs.join(', ')}\n`;

  out += `\n## 2. Tempo de resposta\n\n`;
  out += data.expectedQuestionsInfo || `Fale por até ${data.defaultTargetSec} segundos em cada resposta e pare.\n`;

  out += `\n\n## 3. O que o recrutador deve lembrar\n\n`;
  out += `> ${data.coreMessage}\n\n`;
  if (data.coreProof) out += `**Prova:** ${data.coreProof}\n`;

  const top5List = [...data.questions]
    .filter(q => q.top5Rank)
    .sort((a, b) => a.top5Rank! - b.top5Rank!);

  out += `\n## 4. Treine estas cinco primeiro\n\n`;
  top5List.forEach((q, i) => {
    out += `${i + 1}. ${q.title} (${q.targetSec}s)\n`;
  });

  out += `\n## 5. Perguntas prováveis\n\n`;
  data.questions.forEach(q => {
    out += `### ${q.title} (${q.targetSec}s)\n\n`;
    q.paragraphs.forEach((p, idx) => {
      out += `> ${mdLines(p, '> ')}\n`;
      if (idx < q.paragraphs.length - 1) out += `>\n`;
    });
    out += `\n`;
    if (q.watchOut) out += `**Atenção:** ${mdLines(q.watchOut, '  ')}\n\n`;
    if (q.followUp) out += `**Se perguntarem mais:** ${mdLines(q.followUp, '  ')}\n\n`;
  });

  if (data.questionsToAsk?.length) {
    out += `## 6. Perguntas para o recrutador\n\n`;
    data.questionsToAsk.forEach((item, i) => {
      out += `${i + 1}. ${item}\n`;
    });
    out += `\n`;
  }

  if (data.rescuePhrases?.length) {
    out += `## 7. Frases úteis\n\n`;
    data.rescuePhrases.forEach(r => {
      out += r.situation ? `- **${r.situation}:** ${r.phrase}\n` : `- ${r.phrase}\n`;
    });
    out += `\n`;
  }

  if (data.avoidTable?.length) {
    out += `## 8. Erros a evitar\n\n`;
    out += `| Evite | Prefira | Por quê |\n|---|---|---|\n`;
    data.avoidTable.forEach(row => {
      out += `| ${row.avoid} | ${row.prefer} | ${row.why} |\n`;
    });
    out += `\n`;
  }

  if (data.checklist?.length) {
    out += `## 9. Antes da entrevista\n\n`;
    data.checklist.forEach(c => {
      out += `- [${c.done ? 'x' : ' '}] ${c.text}\n`;
    });
  }

  return out;
}

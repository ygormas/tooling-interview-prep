import { DEMO_SCRIPT_MD } from '../conteudo/templates';
import type { Job } from '../dominio/jobs';
import { MAX_MD_CHARS, createEmptyDebrief, exceedsLimits, parseRoadmap, type Debrief, type ImportReport, type Roadmap } from '../dominio/roadmap';

export const DEMO_ID = 'job_demo';

// O exemplo e as cópias dele, inclusive cópia de cópia.
export const isExample = (job: Job) => job.id === DEMO_ID || job.fromExample === true;

export type ImportResult =
  | { kind: 'rejected'; reason: 'fileSize' | 'noQuestions' | 'tooMany' }
  | { kind: 'existing'; job: Job }
  | { kind: 'created'; jobId: string; roadmap: Roadmap; debrief: Debrief; report: ImportReport };

export const demoRoadmap = () => parseRoadmap(DEMO_SCRIPT_MD)!.roadmap;

// Abre um roteiro em Markdown como vaga nova. O exemplo é sempre a mesma vaga: reabrir não perde o que foi feito nela.
export function importScript(md: string, jobs: Job[], newId: () => string): ImportResult {
  if (md.length > MAX_MD_CHARS) return { kind: 'rejected', reason: 'fileSize' };
  const parsed = parseRoadmap(md);
  if (!parsed) return { kind: 'rejected', reason: 'noQuestions' };
  if (exceedsLimits(parsed.roadmap)) return { kind: 'rejected', reason: 'tooMany' };
  const isDemo = md === DEMO_SCRIPT_MD;
  const existing = isDemo && jobs.find(j => j.id === DEMO_ID);
  if (existing) return { kind: 'existing', job: existing };
  return { kind: 'created', jobId: isDemo ? DEMO_ID : newId(), roadmap: parsed.roadmap, debrief: createEmptyDebrief(), report: parsed.report };
}

export function checkFile(file: { name: string; size: number }): 'fileType' | 'fileSize' | null {
  if (!/\.(md|markdown|txt)$/i.test(file.name)) return 'fileType';
  return file.size > MAX_MD_CHARS ? 'fileSize' : null;
}

// Vagas salvas: cada uma tem um roteiro e um debriefing.
import { sanitizeDebrief, sanitizeRoadmap, type Debrief, type Roadmap } from './roadmap';

// fromExample marca a vaga duplicada do exemplo, que fica fora dos indicadores. Quem não vem dele não tem o campo.
export type Job = { id: string; createdAt: number; updatedAt: number; roadmap: Roadmap; debrief: Debrief; fromExample?: true };
export type Store = { jobs: Job[]; activeJobId: string; lang: string; darkMode: boolean };

export const emptyStore = (): Store => ({ jobs: [], activeJobId: '', lang: 'pt', darkMode: true });

export function parseStore(raw: string): Store {
  const data = JSON.parse(raw);
  if (typeof data !== 'object' || data === null || !Array.isArray(data.jobs)) throw new Error('invalid store');
  const seen = new Set<string>();
  const jobs: Job[] = [];
  for (const j of data.jobs) {
    const roadmap = sanitizeRoadmap(j?.roadmap);
    if (!roadmap || typeof j.id !== 'string' || seen.has(j.id)) throw new Error('invalid job');
    seen.add(j.id);
    jobs.push({
      id: j.id,
      createdAt: Number(j.createdAt) || Date.now(),
      updatedAt: Number(j.updatedAt) || Date.now(),
      roadmap,
      debrief: sanitizeDebrief(j.debrief),
      ...(j.fromExample === true && { fromExample: true as const })
    });
  }
  return {
    jobs,
    activeJobId: jobs.some(j => j.id === data.activeJobId) ? data.activeJobId : jobs[0]?.id ?? '',
    lang: ['pt', 'en', 'es', 'fr'].includes(data.lang) ? data.lang : 'pt',
    darkMode: data.darkMode !== false
  };
}

// Atualiza a vaga, ou a põe no começo da lista quando é nova.
export function upsertJob(jobs: Job[], id: string, roadmap: Roadmap, debrief: Debrief, now: number): Job[] {
  const old = jobs.find(j => j.id === id);
  const job: Job = { ...old, id, createdAt: old?.createdAt ?? now, updatedAt: now, roadmap, debrief };
  return old ? jobs.map(j => (j.id === id ? job : j)) : [job, ...jobs];
}

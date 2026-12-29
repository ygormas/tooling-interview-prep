import type { Job } from '../dominio/jobs';
import { createEmptyDebrief } from '../dominio/roadmap';
import { isExample } from './importScript';

// A cópia leva o roteiro e começa com o debriefing em branco. A cópia do exemplo continua fora dos indicadores.
export function duplicateJob(jobs: Job[], source: Job, id: string, now: number): Job[] {
  const copy: Job = {
    id,
    createdAt: now,
    updatedAt: now,
    roadmap: { ...source.roadmap, version: `${source.roadmap.version}-COPY` },
    debrief: createEmptyDebrief(),
    ...(isExample(source) && { fromExample: true as const })
  };
  return [copy, ...jobs];
}

// Ao excluir a vaga aberta, abre a primeira que sobrar.
export function deleteJob(jobs: Job[], activeId: string, id: string): { jobs: Job[]; active: Job | undefined } {
  const remaining = jobs.filter(j => j.id !== id);
  return { jobs: remaining, active: remaining.find(j => j.id === activeId) ?? remaining[0] };
}

import { DEMO_ID } from './importScript';
import type { Job } from '../dominio/jobs';

export function historyInsights(records: Job[]) {
  const jobs = records.filter(j => j.id !== DEMO_ID);
  const total = jobs.length;
  const positive = jobs.filter(j => j.debrief.finalResult === 'positive').length;
  const negative = jobs.filter(j => j.debrief.finalResult === 'negative').length;

  // Só entra na média quem já registrou algo no debriefing.
  const scored = jobs.filter(({ debrief: d }) =>
    d.howWasIt || d.selfEvaluation || d.doDifferently || d.finalResult !== 'pending'
  );
  const avgScore = scored.length
    ? (scored.reduce((sum, j) => sum + (Number(j.debrief.selfScore) || 0), 0) / scored.length).toFixed(1)
    : '—';

  const lessons = jobs
    .filter(j => j.debrief.doDifferently.trim() || j.debrief.feedbackDetails.trim())
    .map(({ id, roadmap, debrief }) => ({
      id,
      company: roadmap.company || 'Empresa',
      role: roadmap.role || 'Cargo',
      result: debrief.finalResult,
      doDifferently: debrief.doDifferently,
      feedback: debrief.receivedFeedback ? debrief.feedbackDetails : ''
    }));

  return { total, positive, negative, pending: total - positive - negative, avgScore, lessons };
}

export const filterJobs = (jobs: Job[], result: string) =>
  result === 'all' ? jobs : jobs.filter(j => j.id !== DEMO_ID && j.debrief.finalResult === result);

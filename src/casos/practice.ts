import type { Question, Roadmap } from '../dominio/roadmap';

// Passa da última para a primeira pergunta, e o contrário.
export const wrapIndex = (index: number, total: number) => ((index % total) + total) % total;

export function questionAt(roadmap: Roadmap, index: number): Question | null {
  if (!roadmap?.questions?.length) return null;
  return roadmap.questions[Math.min(Math.max(0, index), roadmap.questions.length - 1)];
}

export function filterQuestions(roadmap: Roadmap, tab: string, query: string): Question[] {
  if (!roadmap?.questions) return [];
  let list = roadmap.questions;
  if (tab === 'top5') list = list.filter(q => q.top5Rank !== null).sort((a, b) => a.top5Rank! - b.top5Rank!);
  const text = query.trim().toLowerCase();
  if (!text) return list;
  return list.filter(q =>
    q.title.toLowerCase().includes(text)
    || q.paragraphs.some(p => p.toLowerCase().includes(text))
    || (q.watchOut && q.watchOut.toLowerCase().includes(text))
  );
}

export type Pace = 'good' | 'warn' | 'over';

export function pace(seconds: number, target: number): Pace {
  if (seconds > target) return 'over';
  return seconds >= target * 0.75 ? 'warn' : 'good';
}

export const formatTime = (seconds: number) =>
  `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

import type { Question, Roadmap } from '../dominio/roadmap';

export type EditForm = { title: string; targetSec: number; body: string; watchOut: string; followUp: string };

export const toEditForm = (q: Question): EditForm => ({
  title: q.title,
  targetSec: q.targetSec || 60,
  body: q.paragraphs.join('\n\n'),
  watchOut: q.watchOut || '',
  followUp: q.followUp || ''
});

// Devolve null quando a resposta está em branco: pergunta sem resposta não volta na importação do arquivo exportado.
export function editQuestion(roadmap: Roadmap, index: number, form: EditForm): Roadmap | null {
  if (!form.body.trim()) return null;
  const questions = roadmap.questions.map((q, i) =>
    i !== index
      ? q
      : {
          ...q,
          title: form.title.trim() || q.title,
          targetSec: Math.min(600, Math.max(5, Number(form.targetSec) || 60)),
          paragraphs: form.body.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean),
          watchOut: form.watchOut.trim(),
          followUp: form.followUp.trim()
        }
  );
  return { ...roadmap, questions };
}

export const toggleChecklistItem = (roadmap: Roadmap, index: number): Roadmap => ({
  ...roadmap,
  checklist: roadmap.checklist.map((item, i) => (i === index ? { ...item, done: !item.done } : item))
});

import { ThumbsUp, ThumbsDown, Clock } from 'lucide-react';
import type { Debrief } from '../../dominio/roadmap';
import { useStudioContext } from '../estado/StudioContext';

// Resultado da entrevista: positivo, negativo ou em andamento.
export default function OutcomeBadge({ result }: { result: Debrief['finalResult'] }) {
  const { t } = useStudioContext();
  if (result === 'positive') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-extrabold uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
        <ThumbsUp className="w-2.5 h-2.5" />
        {t.resPositive}
      </span>
    );
  }
  if (result === 'negative') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-extrabold uppercase bg-rose-500/20 text-rose-400 border border-rose-500/40">
        <ThumbsDown className="w-2.5 h-2.5" />
        {t.resNegative}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-extrabold uppercase bg-amber-500/20 text-amber-400 border border-amber-500/40">
      <Clock className="w-2.5 h-2.5" />
      {t.resPending}
    </span>
  );
}

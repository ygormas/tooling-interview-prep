import { AlertTriangle, LifeBuoy, ClipboardCheck, FolderKanban, Plus } from 'lucide-react';
import { useStudioContext } from '../estado/StudioContext';

// Atalhos para apoio, debriefing, vagas e novo roteiro.
export default function QuickActions() {
  const {
    t, darkMode, setScreen, jobsList, centerMode, setCenterMode, setViewLayout, mobileOptions, debriefForm
  } = useStudioContext();
  return (
    <div className={`${mobileOptions ? 'flex' : 'hidden md:flex'} items-center gap-1.5 pt-0.5 flex-wrap`}>
      <button
        onClick={() => {
          setViewLayout('prompter');
          setCenterMode(centerMode === 'rescue' ? 'question' : 'rescue');
        }}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
          centerMode === 'rescue'
            ? 'bg-sky-700 text-white border-sky-500'
            : darkMode
            ? 'bg-[#10192e] hover:bg-[#162340] text-sky-300 border-sky-800/70'
            : 'bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200'
        }`}
      >
        <LifeBuoy className="w-3.5 h-3.5 text-rose-400" />
        <span>{t.rescueBtn}</span>
      </button>

      <button
        onClick={() => {
          setViewLayout('prompter');
          setCenterMode(centerMode === 'avoid' ? 'question' : 'avoid');
        }}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
          centerMode === 'avoid'
            ? 'bg-amber-700 text-white border-amber-500'
            : darkMode
            ? 'bg-[#1c1610] hover:bg-[#2a2015] text-amber-300 border-amber-800/70'
            : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200'
        }`}
      >
        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        <span>{t.avoidBtn}</span>
      </button>

      {/* Botão Debriefing com Indicador Visual do Resultado da Vaga */}
      <button
        onClick={() => {
          setViewLayout('prompter');
          setCenterMode(centerMode === 'debrief' ? 'question' : 'debrief');
        }}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
          centerMode === 'debrief'
            ? 'bg-emerald-700 text-white border-emerald-500'
            : darkMode
            ? 'bg-[#0f1f1c] hover:bg-[#152e29] text-emerald-300 border-emerald-800/70'
            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200'
        }`}
      >
        <ClipboardCheck className="w-3.5 h-3.5" />
        <span>{t.debriefBtn}</span>
        <span
          className={`w-2 h-2 rounded-full ${
            debriefForm.finalResult === 'positive'
              ? 'bg-emerald-400'
              : debriefForm.finalResult === 'negative'
              ? 'bg-rose-400'
              : 'bg-amber-400'
          }`}
        />
      </button>

      {/* Botão Histórico de Vagas ("Minhas Vagas") */}
      <button
        onClick={() => setScreen('history')}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
          darkMode
            ? 'bg-[#131931] hover:bg-[#1a2242] text-indigo-300 border-indigo-800/70'
            : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border-indigo-200'
        }`}
      >
        <FolderKanban className="w-3.5 h-3.5" />
        <span>{t.myJobsBtn} ({jobsList.length})</span>
      </button>

      <button
        onClick={() => setScreen('setup')}
        className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium border transition ${
          darkMode
            ? 'bg-[#11182b] hover:bg-slate-800 text-slate-300 border-slate-700/80'
            : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
        }`}
      >
        <Plus className="w-3 h-3" />
        <span>{t.newScript}</span>
      </button>
    </div>
  );
}

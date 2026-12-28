import { Download } from 'lucide-react';
import { serializeRoadmapToMarkdown } from '../../dominio/roadmap';
import { useStudioContext } from '../estado/StudioContext';

// Roteiro inteiro, com checklist e exportação.
export default function FullScript() {
  const {
    t, darkMode, roadmap, selectQuestionByIndex, setViewLayout, fontSize, toggleChecklistItem, downloadMarkdownFile
  } = useStudioContext();
  return (
    <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-7 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/60 pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            {t.fullScript}
          </span>
          <h2 className="text-2xl font-extrabold mt-0.5">
            {roadmap.interviewer} • {roadmap.company} ({roadmap.role})
          </h2>
        </div>
        <button
          onClick={() =>
            downloadMarkdownFile(
              `roteiro-${roadmap.company.toLowerCase().replace(/\s+/g, '-')}.md`,
              serializeRoadmapToMarkdown(roadmap)
            )
          }
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.exportMdBtn}</span>
        </button>
      </div>

      {/* Todas as Questões em Sequência */}
      <div className="space-y-6">
        {roadmap.questions.map((q, idx) => (
          <div
            key={q.id}
            className={`rounded-2xl border p-6 space-y-4 ${
              darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-indigo-600 text-white">
                  Q{q.number}
                </span>
                <h3 className="text-lg font-bold">{q.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                {q.top5Rank && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                    ★ TOP 5 (#{q.top5Rank})
                  </span>
                )}
                <span className="text-xs text-slate-400">{q.targetSec}s</span>
                <button
                  onClick={() => {
                    setViewLayout('prompter');
                    selectQuestionByIndex(idx);
                  }}
                  className="text-xs font-semibold text-emerald-400 hover:underline"
                >
                  {t.backToPrompter}
                </button>
              </div>
            </div>

            <div
              style={{ fontSize: `${Math.max(16, Math.min(24, fontSize - 4))}px` }}
              className={`space-y-3 leading-relaxed ${
                darkMode ? 'text-white' : 'text-slate-900'
              }`}
            >
              {q.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="whitespace-pre-line">{p}</p>
              ))}
            </div>

            {(q.watchOut || q.followUp) && (
              <div className="space-y-2 pt-2">
                {q.watchOut && (
                  <div
                    className={`p-3 rounded-xl border text-xs ${
                      darkMode
                        ? 'bg-amber-950/30 border-amber-800/50 text-amber-200'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <strong className="uppercase tracking-wider block text-xs text-amber-400 mb-0.5">
                      {t.coachingWatchOut}
                    </strong>
                    <span className="whitespace-pre-line">{q.watchOut}</span>
                  </div>
                )}
                {q.followUp && (
                  <div
                    className={`p-3 rounded-xl border text-xs ${
                      darkMode
                        ? 'bg-slate-800/50 border-slate-700 text-slate-300'
                        : 'bg-slate-100 border-slate-300 text-slate-700'
                    }`}
                  >
                    <strong className="uppercase tracking-wider block text-xs text-slate-400 mb-0.5">
                      {t.coachingFollowUp}
                    </strong>
                    <span className="whitespace-pre-line">{q.followUp}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Perguntas para o Recrutador + Frases de Socorro + Tabela Evitar + Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={`rounded-2xl border p-5 space-y-3 ${darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200'}`}>
          <h3 className="font-bold text-base">{t.toAskTitle}</h3>
          <ol className="list-decimal pl-5 space-y-2 text-sm">
            {roadmap.questionsToAsk.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ol>
        </div>

        <div className={`rounded-2xl border p-5 space-y-3 ${darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200'}`}>
          <h3 className="font-bold text-base">{t.checklistTitle}</h3>
          <div className="space-y-2 text-sm">
            {roadmap.checklist.map((c, i) => (
              <label key={i} className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={c.done}
                  onChange={() => toggleChecklistItem(i)}
                  className="mt-1 accent-emerald-500"
                />
                <span className={c.done ? 'line-through opacity-60' : ''}>{c.text}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

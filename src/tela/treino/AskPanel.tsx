import { useStudioContext } from '../estado/StudioContext';

// Perguntas para o entrevistador.
export default function AskPanel() {
  const { t, darkMode, roadmap, currentQuestion, setCenterMode, fontSize } = useStudioContext();
  return (
    <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-7 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
            ● {t.webcamZoneNotice}
          </span>
          <h2 className="text-2xl font-extrabold mt-1">{t.toAskTitle}</h2>
          <p className={`text-xs sm:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            {t.toAskSubtitle}
          </p>
        </div>
        <button
          onClick={() => setCenterMode('question')}
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
        >
          ← Q{currentQuestion?.number || 1}
        </button>
      </div>

      <div className="space-y-4">
        {roadmap.questionsToAsk.map((qAsk, idx) => (
          <div
            key={idx}
            className={`rounded-2xl border-t-2 border-t-emerald-400 border p-5 flex items-start gap-3.5 ${
              darkMode ? 'bg-[#0e1526] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <span className="px-2.5 py-1 rounded-lg text-xs font-extrabold bg-indigo-600 text-white shrink-0 mt-1">
              #{idx + 1}
            </span>
            <p
              style={{ fontSize: `${Math.max(18, fontSize - 4)}px` }}
              className={`font-medium leading-snug ${darkMode ? 'text-white' : 'text-slate-900'}`}
            >
              {qAsk}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

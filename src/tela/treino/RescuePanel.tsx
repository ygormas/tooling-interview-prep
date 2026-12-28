import { LifeBuoy } from 'lucide-react';
import { useStudioContext } from '../estado/StudioContext';

// Frases úteis.
export default function RescuePanel() {
  const { t, darkMode, roadmap, currentQuestion, setCenterMode, fontSize } = useStudioContext();
  return (
    <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-7 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
            ● {t.webcamZoneNotice}
          </span>
          <h2 className="text-2xl font-extrabold mt-1 flex items-center gap-2">
            <LifeBuoy className="w-6 h-6 text-sky-400" />
            <span>{t.rescueTitle}</span>
          </h2>
          <p className={`text-xs sm:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            {t.rescueSubtitle}
          </p>
        </div>
        <button
          onClick={() => setCenterMode('question')}
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
        >
          ← Q{currentQuestion?.number || 1}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {roadmap.rescuePhrases.map((rp, idx) => (
          <div
            key={idx}
            className={`rounded-2xl border-t-2 border-t-sky-400 border p-5 space-y-2 ${
              darkMode ? 'bg-[#0e1628] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-400">
              {rp.situation || t.rescueTitle}
            </span>
            <p
              style={{ fontSize: `${Math.max(18, fontSize - 4)}px` }}
              className={`font-medium leading-snug ${darkMode ? 'text-white' : 'text-slate-900'}`}
            >
              “{rp.phrase}”
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

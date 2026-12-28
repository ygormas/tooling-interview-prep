import { AlertTriangle } from 'lucide-react';
import { useStudioContext } from '../estado/StudioContext';

// O que evitar e o que preferir.
export default function AvoidPanel() {
  const { t, darkMode, roadmap, currentQuestion, setCenterMode } = useStudioContext();
  return (
    <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-7 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
            <span>{t.avoidTitle}</span>
          </h2>
        </div>
        <button
          onClick={() => setCenterMode('question')}
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
        >
          ← Q{currentQuestion?.number || 1}
        </button>
      </div>

      <div
        className={`rounded-2xl border overflow-hidden ${
          darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
        }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead
              className={`text-xs uppercase tracking-wider ${
                darkMode ? 'bg-[#131c33] text-slate-300' : 'bg-slate-100 text-slate-700'
              }`}
            >
              <tr>
                <th className="p-4 text-rose-400">{t.avoidColAvoid}</th>
                <th className="p-4 text-emerald-400">{t.avoidColPrefer}</th>
                <th className="p-4">{t.avoidColWhy}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {roadmap.avoidTable.map((row, idx) => (
                <tr key={idx} className={darkMode ? 'hover:bg-slate-800/30' : 'hover:bg-slate-50'}>
                  <td className="p-4 font-medium text-rose-400">{row.avoid}</td>
                  <td className="p-4 font-semibold text-emerald-400">{row.prefer}</td>
                  <td className={`p-4 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{row.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

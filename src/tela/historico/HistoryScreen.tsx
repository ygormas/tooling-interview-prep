import { ArrowRight, Plus } from 'lucide-react';
import Overlays from '../comum/Overlays';
import ToolInfo from '../comum/ToolInfo';
import UtilityControls from '../comum/UtilityControls';
import { useStudioContext } from '../estado/StudioContext';
import Insights from './Insights';
import JobCard from './JobCard';

// Vagas salvas e aprendizados.
export default function HistoryScreen() {
  const {
    t, darkMode, setScreen, jobsList, historyInsights, filteredJobsHistory, historyFilter, setHistoryFilter
  } = useStudioContext();
  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        darkMode ? 'bg-[#070b14] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      <Overlays />

      {/* Header Histórico */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          darkMode ? 'bg-[#0a0f1d]/90 border-slate-800' : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2">
              <img className="w-8" alt="Moretti Ready" src={darkMode ? '/simbolo-escuro.svg' : '/simbolo-claro.svg'} />
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-base leading-tight">{t.historyTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setScreen('setup')}
              className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t.newJobBtn}</span>
            </button>
            <button
              onClick={() => setScreen('dashboard')}
              className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
            >
              <span>{t.btnBackToDashboard}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <UtilityControls />
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        <Insights />
        {jobsList.length > historyInsights.total && <p className="text-sm">{t.demoNote}</p>}

        {/* Filtros e Lista de Vagas Salvas */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'all', label: `${t.filterAll} (${jobsList.length})` },
                { id: 'positive', label: `${t.filterPositive} (${historyInsights.positive})` },
                { id: 'negative', label: `${t.filterNegative} (${historyInsights.negative})` },
                { id: 'pending', label: `${t.filterPending} (${historyInsights.pending})` }
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setHistoryFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                    historyFilter === f.id
                      ? 'bg-indigo-600 text-white border-indigo-500'
                      : darkMode
                      ? 'bg-[#0d1323] border-slate-800 text-slate-300 hover:bg-slate-800'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredJobsHistory.map(job => <JobCard key={job.id} job={job} />)}
          </div>
        </section>
        <ToolInfo />
      </main>
    </div>
  );
}

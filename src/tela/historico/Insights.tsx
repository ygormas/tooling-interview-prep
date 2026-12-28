import { TrendingUp, MessageSquareQuote } from 'lucide-react';
import OutcomeBadge from '../comum/OutcomeBadge';
import { useStudioContext } from '../estado/StudioContext';

// Números e lições de todas as entrevistas.
export default function Insights() {
  const { t, darkMode, historyInsights } = useStudioContext();
  return (
    <section
      className={`rounded-3xl border p-6 sm:p-7 space-y-6 ${
        darkMode ? 'bg-[#0d1323] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-400 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4" />
            {t.insightsTitle}
          </span>
          <p className={`text-xs sm:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            {t.historySubtitle}
          </p>
        </div>
      </div>

      {/* Cards de Métricas */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className={`rounded-2xl border p-4 ${
            darkMode ? 'bg-[#090e1a] border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <span className="text-xs text-slate-400 block">{t.statTotalJobs}</span>
          <span className="text-2xl sm:text-3xl font-extrabold mt-1 block">{historyInsights.total}</span>
        </div>

        <div
          className={`rounded-2xl border p-4 ${
            darkMode ? 'bg-emerald-950/20 border-emerald-800/40' : 'bg-emerald-50 border-emerald-200'
          }`}
        >
          <span className="text-xs text-emerald-400 font-semibold block">{t.statApproved}</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1 block">
            {historyInsights.positive}
          </span>
        </div>

        <div
          className={`rounded-2xl border p-4 ${
            darkMode ? 'bg-rose-950/20 border-rose-800/40' : 'bg-rose-50 border-rose-200'
          }`}
        >
          <span className="text-xs text-rose-400 font-semibold block">{t.statRejected}</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-rose-400 mt-1 block">
            {historyInsights.negative}
          </span>
        </div>

        <div
          className={`rounded-2xl border p-4 ${
            darkMode ? 'bg-indigo-950/25 border-indigo-800/40' : 'bg-indigo-50 border-indigo-200'
          }`}
        >
          <span className="text-xs text-indigo-400 font-semibold block">{t.statAvgScore}</span>
          <span className="text-2xl sm:text-3xl font-extrabold text-indigo-400 mt-1 block">
            {historyInsights.avgScore} <span className="text-sm font-normal opacity-70">/ 5</span>
          </span>
        </div>
      </div>

      {/* Feed de Lições Aprendidas ("Faria algo diferente?" + Feedbacks recebidos) */}
      <div className="space-y-3 pt-2 border-t border-slate-800/60">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
          <MessageSquareQuote className="w-4 h-4" />
          {t.lessonsFeedTitle}
        </h3>

        {historyInsights.lessons.length === 0 ? (
          <p className={`text-xs italic ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {t.noLessonsYet}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {historyInsights.lessons.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 space-y-2 text-xs ${
                  darkMode ? 'bg-[#090e1a] border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-indigo-400 truncate">
                    {item.company} • {item.role}
                  </span>
                  <OutcomeBadge result={item.result} />
                </div>
                {item.doDifferently && (
                  <p className={darkMode ? 'text-slate-300' : 'text-slate-700'}>
                    <strong className="text-amber-400">{t.wouldChange} </strong>
                    {item.doDifferently}
                  </p>
                )}
                {item.feedback && (
                  <p className={darkMode ? 'text-slate-300' : 'text-slate-700'}>
                    <strong className="text-emerald-400">Feedback: </strong>
                    {item.feedback}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

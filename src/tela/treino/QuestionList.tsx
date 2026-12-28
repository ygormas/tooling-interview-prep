import { Search, Star, X } from 'lucide-react';
import { useStudioContext } from '../estado/StudioContext';

// Busca, filtros e lista de perguntas.
export default function QuestionList() {
  const {
    t, darkMode, roadmap, currentQIndex, selectQuestionByIndex, filteredQuestions, searchQuery, setSearchQuery, searchInputRef,
    sidebarTab, setSidebarTab, centerMode, setCenterMode, setViewLayout, mobileList
  } = useStudioContext();
  return (
    <aside
      className={`w-full md:w-80 lg:w-[335px] shrink-0 border-b md:border-b-0 md:border-r flex-col max-h-[60dvh] md:max-h-none ${mobileList ? 'flex' : 'hidden md:flex'} ${
        darkMode ? 'bg-[#090e1a] border-slate-800/90' : 'bg-white border-slate-200'
      }`}
    >
      {/* Campo de Busca */}
      <div className="p-3 space-y-2.5 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label={t.searchPlaceholder}
            placeholder={t.searchPlaceholder}
            className={`w-full pl-8 pr-7 py-2 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-indigo-500 ${
              darkMode
                ? 'bg-[#0f1629] border-slate-800 text-slate-100 placeholder-slate-500'
                : 'bg-slate-100 border-slate-200 text-slate-900 placeholder-slate-400'
            }`}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label={t.clearSearch}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Abas de Filtro da Esquerda */}
        <div className="grid grid-cols-4 gap-1">
          <button
            onClick={() => {
              setSidebarTab('all');
              setCenterMode('question');
            }}
            className={`py-1.5 px-1.5 rounded-lg text-xs font-bold truncate transition ${
              sidebarTab === 'all' && centerMode === 'question'
                ? 'bg-indigo-600 text-white'
                : darkMode
                ? 'bg-[#11182b] text-slate-300 hover:bg-slate-800'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.tabAll} ({roadmap.questions.length})
          </button>

          <button
            onClick={() => {
              setSidebarTab('top5');
              setCenterMode('question');
            }}
            className={`py-1.5 px-1.5 rounded-lg text-xs font-bold truncate flex items-center justify-center gap-1 transition ${
              sidebarTab === 'top5' && centerMode === 'question'
                ? 'bg-amber-500 text-slate-950'
                : darkMode
                ? 'bg-[#11182b] text-amber-400 hover:bg-slate-800'
                : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            <Star className="w-3 h-3 fill-current shrink-0" />
            <span>{t.tabTop5}</span>
          </button>

          <button
            onClick={() => {
              setSidebarTab('ask');
              setViewLayout('prompter');
              setCenterMode('ask');
            }}
            className={`py-1.5 px-1.5 rounded-lg text-xs font-bold truncate transition ${
              centerMode === 'ask'
                ? 'bg-indigo-600 text-white'
                : darkMode
                ? 'bg-[#11182b] text-slate-300 hover:bg-slate-800'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.tabToAsk}
          </button>

          <button
            onClick={() => {
              setSidebarTab('rescue');
              setViewLayout('prompter');
              setCenterMode('rescue');
            }}
            className={`py-1.5 px-1.5 rounded-lg text-xs font-bold truncate transition ${
              centerMode === 'rescue' || centerMode === 'avoid'
                ? 'bg-sky-700 text-white'
                : darkMode
                ? 'bg-[#11182b] text-slate-300 hover:bg-slate-800'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.tabRescueAvoid}
          </button>
        </div>
      </div>

      {/* Lista Rolável à Esquerda */}
      <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1.5">
        {sidebarTab === 'ask' ? (
          <div className="space-y-2 pt-1">
            {roadmap.questionsToAsk.map((qAsk, i) => (
              <button
                key={i}
                onClick={() => {
                  setViewLayout('prompter');
                  setCenterMode('ask');
                }}
                className={`block w-full p-3 text-left rounded-xl border text-xs transition ${
                  darkMode
                    ? 'bg-[#10172a] border-slate-800 hover:border-indigo-500 text-slate-200'
                    : 'bg-slate-50 border-slate-200 hover:border-indigo-400 text-slate-800'
                }`}
              >
                <span className="font-bold text-indigo-400 mr-1.5">#{i + 1}</span>
                {qAsk}
              </button>
            ))}
          </div>
        ) : sidebarTab === 'rescue' ? (
          <div className="space-y-2 pt-1">
            <button
              onClick={() => setCenterMode('rescue')}
              className={`w-full text-left p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${
                centerMode === 'rescue'
                  ? 'bg-sky-600/20 border-sky-500 text-sky-300'
                  : darkMode
                  ? 'bg-[#10172a] border-slate-800 text-slate-300'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <span>{t.rescueTitle}</span>
              <span>({roadmap.rescuePhrases.length})</span>
            </button>
            <button
              onClick={() => setCenterMode('avoid')}
              className={`w-full text-left p-3 rounded-xl border text-xs font-bold flex items-center justify-between ${
                centerMode === 'avoid'
                  ? 'bg-amber-600/20 border-amber-500 text-amber-300'
                  : darkMode
                  ? 'bg-[#10172a] border-slate-800 text-slate-300'
                  : 'bg-slate-50 border-slate-200 text-slate-800'
              }`}
            >
              <span>{t.avoidTitle}</span>
              <span>({roadmap.avoidTable.length})</span>
            </button>
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const realIdx = roadmap.questions.findIndex(item => item.id === q.id);
            const isSelected = centerMode === 'question' && realIdx === currentQIndex;
            return (
              <button
                key={q.id}
                onClick={() => {
                  setViewLayout('prompter');
                  selectQuestionByIndex(realIdx);
                }}
                className={`w-full text-left px-3 py-2.5 rounded-xl border flex items-center justify-between gap-2 transition ${
                  isSelected
                    ? darkMode
                      ? 'bg-[#1b2145] border-indigo-500/80 text-white shadow-sm'
                      : 'bg-indigo-50 border-indigo-500 text-indigo-950 font-semibold'
                    : darkMode
                    ? 'bg-[#0e1424] border-slate-800/80 text-slate-300 hover:bg-[#131b30]'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className={`px-1.5 py-0.5 rounded text-xs font-bold shrink-0 ${
                      isSelected
                        ? 'bg-indigo-600 text-white'
                        : darkMode
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    Q{q.number}
                  </span>
                  <span className="text-xs font-medium truncate">{q.title}</span>
                </div>

                {q.top5Rank && (
                  <span className="px-1.5 py-0.5 rounded text-xs font-extrabold uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
                    ★ TOP 5
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      {/* Rodapé Fixo de Atalhos na Barra Lateral */}
      <div
        className={`hidden md:flex shrink-0 px-3 py-2 border-t text-xs font-medium items-center justify-between ${
          darkMode
            ? 'bg-[#070b14] border-slate-800/90 text-slate-400'
            : 'bg-slate-100 border-slate-200 text-slate-600'
        }`}
      >
        <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-200">{t.kSpace}</kbd> {t.kTimer}</span>
        <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-200">R</kbd> {t.kReset}</span>
        <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-200">← →</kbd> {t.kMove}</span>
        <span><kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-200">/</kbd> {t.kFind}</span>
      </div>
    </aside>
  );
}

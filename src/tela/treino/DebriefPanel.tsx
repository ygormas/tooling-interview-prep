import { Star, Copy, Download, Check, CheckCircle2, X, ClipboardCheck, FolderKanban, ThumbsUp, ThumbsDown, Clock } from 'lucide-react';
import { formatDebriefToMarkdown } from '../../dominio/roadmap';
import OutcomeBadge from '../comum/OutcomeBadge';
import { useStudioContext } from '../estado/StudioContext';

// Debriefing depois da entrevista.
export default function DebriefPanel() {
  const {
    t, darkMode, setScreen, roadmap, currentQuestion, setCenterMode, debriefForm, updateDebrief, handleSaveDebriefing,
    copyTextToClipboard, downloadMarkdownFile
  } = useStudioContext();
  return (
    <div className="max-w-4xl w-full mx-auto px-5 sm:px-10 py-7 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/60 pb-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400">
              ● {roadmap.interviewer} • {roadmap.company}
            </span>
            <OutcomeBadge result={debriefForm.finalResult} />
          </div>
          <h2 className="text-2xl font-extrabold mt-1 flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-emerald-400" />
            <span>{t.debriefTitle}</span>
          </h2>
          <p className={`text-xs sm:text-sm mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            {t.debriefSubtitle}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setScreen('history')}
            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
              darkMode
                ? 'bg-[#11182b] border-slate-700 text-indigo-300 hover:bg-slate-800'
                : 'bg-slate-100 border-slate-300 text-indigo-800 hover:bg-slate-200'
            }`}
          >
            <FolderKanban className="w-3.5 h-3.5" />
            <span>{t.myJobsBtn}</span>
          </button>
          <button
            onClick={() => setCenterMode('question')}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold"
          >
            ← Q{currentQuestion?.number || 1}
          </button>
        </div>
      </div>

      {/* Formulário Estruturado com as 6 Perguntas de Reflexão */}
      <div className="space-y-5">
        {/* Bloco Superior: Resultado Final & Feedback Recebido (Sim/Não) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 5. Qual o resultado final? Positivo ou Negativo (ou Em andamento) */}
          <div
            className={`rounded-2xl border p-4 space-y-3 ${
              darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <p className="block text-xs sm:text-sm font-bold">{t.q5FinalResult}</p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => updateDebrief({ finalResult: 'positive' })}
                className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                  debriefForm.finalResult === 'positive'
                    ? 'bg-emerald-700 text-white border-emerald-400 shadow-md shadow-emerald-600/20'
                    : darkMode
                    ? 'bg-[#090e1a] border-slate-700 text-slate-300 hover:border-emerald-500/60'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-emerald-50'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>{t.resPositive}</span>
              </button>

              <button
                type="button"
                onClick={() => updateDebrief({ finalResult: 'negative' })}
                className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                  debriefForm.finalResult === 'negative'
                    ? 'bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-600/20'
                    : darkMode
                    ? 'bg-[#090e1a] border-slate-700 text-slate-300 hover:border-rose-500/60'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-rose-50'
                }`}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                <span>{t.resNegative}</span>
              </button>

              <button
                type="button"
                onClick={() => updateDebrief({ finalResult: 'pending' })}
                className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                  debriefForm.finalResult === 'pending'
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                    : darkMode
                    ? 'bg-[#090e1a] border-slate-700 text-slate-300 hover:border-amber-500/60'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-amber-50'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span className="truncate">{t.resPending}</span>
              </button>
            </div>
          </div>

          {/* 6. Recebeu feedback sobre a entrevista? */}
          <div
            className={`rounded-2xl border p-4 space-y-3 ${
              darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <p className="block text-xs sm:text-sm font-bold">{t.q6ReceivedFeedback}</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => updateDebrief({ receivedFeedback: true })}
                className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                  debriefForm.receivedFeedback
                    ? 'bg-indigo-600 text-white border-indigo-400'
                    : darkMode
                    ? 'bg-[#090e1a] border-slate-700 text-slate-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
                <span>{t.yesOption}</span>
              </button>

              <button
                type="button"
                onClick={() => updateDebrief({ receivedFeedback: false })}
                className={`py-2.5 px-3 rounded-xl border text-xs font-extrabold flex items-center justify-center gap-1.5 transition ${
                  !debriefForm.receivedFeedback
                    ? 'bg-slate-700 text-white border-slate-500'
                    : darkMode
                    ? 'bg-[#090e1a] border-slate-700 text-slate-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700'
                }`}
              >
                <X className="w-3.5 h-3.5" />
                <span>{t.noOption}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Campo detalhado de Feedback quando "Sim" está selecionado (ou se já houver notas) */}
        {(debriefForm.receivedFeedback || debriefForm.feedbackDetails) && (
          <div
            className={`rounded-2xl border p-5 space-y-2 ${
              darkMode ? 'bg-indigo-950/20 border-indigo-800/60' : 'bg-indigo-50/70 border-indigo-200'
            }`}
          >
            <label htmlFor="f-feedbackDetails" className="block text-xs sm:text-sm font-bold text-indigo-400">
              {t.feedbackLabel}
            </label>
            <textarea
            id="f-feedbackDetails"
              rows={3}
              value={debriefForm.feedbackDetails}
              onChange={(e) => updateDebrief({ feedbackDetails: e.target.value })}
              placeholder={t.q6Placeholder}
              className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
                darkMode
                  ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                  : 'bg-white border-slate-300 text-slate-900'
              }`}
            />
          </div>
        )}

        {/* 1. Como foi a entrevista? */}
        <div
          className={`rounded-2xl border p-5 space-y-2.5 ${
            darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <label htmlFor="f-howWasIt" className="block text-sm font-bold">{t.q1HowWasIt}</label>
          <textarea
            id="f-howWasIt"
            rows={3}
            value={debriefForm.howWasIt}
            onChange={(e) => updateDebrief({ howWasIt: e.target.value })}
            placeholder={t.q1Placeholder}
            className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
              darkMode
                ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
          />
        </div>

        {/* 2. Qual sua autoavaliação no processo? (Escala 1-5 + Reflexão) */}
        <div
          className={`rounded-2xl border p-5 space-y-3 ${
            darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="f-selfEvaluation" className="block text-sm font-bold">{t.q2SelfEval}</label>
            <span className="text-xs font-bold text-amber-400">
              {t.ratingLabels[(debriefForm.selfScore || 4) - 1]}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {[1, 2, 3, 4, 5].map((starVal) => {
              const active = (debriefForm.selfScore || 4) >= starVal;
              return (
                <button
                  key={starVal}
                  type="button"
                  aria-label={`${starVal}/5`}
                  aria-pressed={debriefForm.selfScore === starVal}
                  onClick={() => updateDebrief({ selfScore: starVal })}
                  className={`flex-1 justify-center px-1 sm:flex-none sm:px-3.5 py-2 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 text-amber-400'
                      : darkMode
                      ? 'bg-[#090e1a] border-slate-800 text-slate-400'
                      : 'bg-slate-100 border-slate-200 text-slate-400'
                  }`}
                >
                  <Star className={`w-4 h-4 ${active ? 'fill-amber-400 text-amber-400' : ''}`} />
                  <span>{starVal}</span>
                </button>
              );
            })}
          </div>

          <textarea
            id="f-selfEvaluation"
            rows={3}
            value={debriefForm.selfEvaluation}
            onChange={(e) => updateDebrief({ selfEvaluation: e.target.value })}
            placeholder={t.q2Placeholder}
            className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
              darkMode
                ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
          />
        </div>

        {/* 3. Faria algo diferente? */}
        <div
          className={`rounded-2xl border p-5 space-y-2.5 ${
            darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <label htmlFor="f-doDifferently" className="block text-sm font-bold text-amber-400">{t.q3DoDifferently}</label>
          <textarea
            id="f-doDifferently"
            rows={3}
            value={debriefForm.doDifferently}
            onChange={(e) => updateDebrief({ doDifferently: e.target.value })}
            placeholder={t.q3Placeholder}
            className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
              darkMode
                ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
          />
        </div>

        {/* 4. Qual sua percepção em relação ao candidato? */}
        <div
          className={`rounded-2xl border p-5 space-y-2.5 ${
            darkMode ? 'bg-[#0d1424] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <label htmlFor="f-candidatePerception" className="block text-sm font-bold">{t.q4CandidatePerception}</label>
          <textarea
            id="f-candidatePerception"
            rows={3}
            value={debriefForm.candidatePerception}
            onChange={(e) => updateDebrief({ candidatePerception: e.target.value })}
            placeholder={t.q4Placeholder}
            className={`w-full rounded-xl border p-3.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 ${
              darkMode
                ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
          />
        </div>

        {/* Barra de Ações do Debriefing: Salvar, Copiar para IA e Exportar .MD */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                copyTextToClipboard(
                  formatDebriefToMarkdown({ roadmap, debrief: debriefForm })
                )
              }
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                darkMode
                  ? 'bg-[#11182b] border-slate-700 hover:bg-slate-800 text-slate-200'
                  : 'bg-white border-slate-300 hover:bg-slate-100 text-slate-800'
              }`}
            >
              <Copy className="w-3.5 h-3.5 text-indigo-400" />
              <span>{t.copyDebriefAiBtn}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                downloadMarkdownFile(
                  `debriefing-${roadmap.company.toLowerCase().replace(/\s+/g, '-')}.md`,
                  formatDebriefToMarkdown({ roadmap, debrief: debriefForm })
                )
              }
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
                darkMode
                  ? 'bg-[#11182b] border-slate-700 hover:bg-slate-800 text-slate-200'
                  : 'bg-white border-slate-300 hover:bg-slate-100 text-slate-800'
              }`}
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.exportDebriefMdBtn}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleSaveDebriefing}
            className="px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-emerald-600/20 flex items-center gap-2 transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{t.saveDebriefBtn}</span>
          </button>
          <p className="w-full text-right text-xs opacity-80">{t.autosave}</p>
        </div>
      </div>
    </div>
  );
}

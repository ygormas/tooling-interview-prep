import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStudioContext } from '../estado/StudioContext';

// Teleprompter com a pergunta aberta.
export default function PrompterPanel() {
  const {
    t, darkMode, roadmap, currentQuestion, currentQIndex, selectQuestionByIndex, fontSize, prompterCardRef, scrollProgress,
    handlePrompterScroll
  } = useStudioContext();
  return (
    <div className="ready-prompter max-w-4xl w-full mx-auto px-5 sm:px-10 py-5 flex-1 flex flex-col justify-between gap-4">
      {currentQuestion && (
        <div className="space-y-4">
          {/* Linha Webcam Eye-Line Reading Zone + Contador Q1 (1 / 22) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold tracking-wider uppercase">
            <div className={`flex items-center gap-2 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
              <span>{t.webcamZoneNotice}</span>
            </div>
            <span className={darkMode ? 'text-slate-400' : 'text-slate-600'}>
              Q{currentQuestion.number} ({currentQIndex + 1} / {roadmap.questions.length})
            </span>
          </div>

          {/* Título da Questão + Badge Dourado PRACTICE TOP 5 */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                  darkMode
                    ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60'
                    : 'bg-indigo-100 text-indigo-800'
                }`}
              >
                Q{currentQuestion.number}
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">
                {currentQuestion.title}
              </h2>
            </div>

            {currentQuestion.top5Rank && (
              <span className="px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/40">
                ★ {t.practiceTop5Badge} (#{currentQuestion.top5Rank})
              </span>
            )}
          </div>

          {/* CARTÃO PRINCIPAL DE LEITURA EM VOZ ALTA (TELEPROMPTER CARD) */}
          <div className="relative">
            {/* Barra fina de progresso de rolagem do Teleprompter quando houver texto longo */}
            {scrollProgress > 0 && (
              <div className="w-full h-1 bg-slate-800 rounded-t-2xl overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-150"
                  style={{ width: `${scrollProgress}%` }}
                />
              </div>
            )}

            <div
              ref={prompterCardRef}
              onScroll={handlePrompterScroll}
              style={{ fontSize: `${fontSize}px` }}
              className={`max-h-[52dvh] overflow-y-auto rounded-2xl border-t-2 border-t-emerald-400/90 border p-6 sm:p-8 space-y-6 leading-[1.52] font-normal transition-colors ${
                darkMode
                  ? 'bg-[#0e1526] border-slate-800/90 text-white shadow-[0_10px_40px_rgba(0,0,0,0.45)]'
                  : 'bg-white border-slate-200 text-slate-900 shadow-md'
              }`}
            >
              {currentQuestion.paragraphs.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">{para}</p>
              ))}
            </div>
          </div>

          {/* NOTAS DE COACHING (SLATE / AMBER — IGNORE WHEN READING OUT LOUD) */}
          {(currentQuestion.watchOut || currentQuestion.followUp) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              {currentQuestion.watchOut && (
                <div
                  className={`rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed ${
                    darkMode
                      ? 'bg-amber-950/25 border-amber-700/40 text-amber-200/90'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  <span className="block text-xs font-extrabold uppercase tracking-wider text-amber-400 mb-1">
                    {t.coachingWatchOut}
                  </span>
                  <span className="whitespace-pre-line">{currentQuestion.watchOut}</span>
                </div>
              )}

              {currentQuestion.followUp && (
                <div
                  className={`rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed ${
                    darkMode
                      ? 'bg-slate-800/40 border-slate-700/70 text-slate-300'
                      : 'bg-slate-100 border-slate-300 text-slate-700'
                  }`}
                >
                  <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    {t.coachingFollowUp}
                  </span>
                  <span className="whitespace-pre-line">{currentQuestion.followUp}</span>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Rodapé Central: Botões Anterior / Próxima + Dica de Setas */}
      <div className="pt-3 border-t border-slate-800/50 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={() => selectQuestionByIndex(currentQIndex - 1)}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
            darkMode
              ? 'bg-[#10182b] hover:bg-slate-800 border-slate-700 text-slate-200'
              : 'bg-white hover:bg-slate-100 border-slate-300 text-slate-800'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{t.prevBtn}</span>
        </button>

        <span className={`hidden md:inline text-xs font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          {t.tipArrows}
        </span>

        <div className="flex items-center gap-2 pr-14 sm:pr-16">
          <button
            onClick={() => selectQuestionByIndex(currentQIndex + 1)}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm transition"
          >
            <span>{t.nextBtn}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

import { FastForward } from 'lucide-react';
import UtilityControls from '../comum/UtilityControls';
import { useStudioContext } from '../estado/StudioContext';

// Opções de leitura: rolagem, tamanho do texto, modo, idioma e tema.
export default function ReadingControls() {
  const {
    t, darkMode, viewLayout, setViewLayout, fontSize, setFontSize, mobileOptions, autoResetTimer, setAutoResetTimer,
    autoScrollActive, setAutoScrollActive, scrollSpeed, setScrollSpeed
  } = useStudioContext();
  return (
    <div className={`${mobileOptions ? 'flex' : 'hidden md:flex'} flex-wrap items-center justify-end gap-2`}>
      {/* Auto-00:00 */}
      <label
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer ${
          darkMode
            ? 'bg-[#11182b] border-slate-700/80 text-slate-300'
            : 'bg-slate-100 border-slate-300 text-slate-700'
        }`}
      >
        <input
          type="checkbox"
          checked={autoResetTimer}
          onChange={(e) => setAutoResetTimer(e.target.checked)}
          className="accent-emerald-500 rounded cursor-pointer"
        />
        <span>{t.autoReset}</span>
      </label>

      {/* Acelerador de Teleprompter (Auto-Scroll + Velocidade) */}
      {viewLayout === 'prompter' && (
        <div
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-xs ${
            darkMode
              ? 'bg-[#11182b] border-slate-700/80 text-slate-200'
              : 'bg-slate-100 border-slate-300 text-slate-800'
          }`}
        >
          <button
            onClick={() => setAutoScrollActive(prev => !prev)}
            title={t.autoScrollLabel}
            aria-label={t.autoScrollLabel}
            aria-pressed={autoScrollActive}
            className={`min-h-7 px-2 py-0.5 rounded font-semibold flex items-center gap-1 transition ${
              autoScrollActive
                ? 'bg-emerald-500 text-slate-950'
                : 'hover:text-emerald-400'
            }`}
          >
            <FastForward className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.autoScrollLabel}</span>
          </button>
          <select
            aria-label={t.speed}
            value={scrollSpeed}
            onChange={(e) => setScrollSpeed(Number(e.target.value))}
            className="bg-transparent font-bold outline-none cursor-pointer text-xs"
          >
            <option value={0.5} className="text-slate-900">0.5x</option>
            <option value={1} className="text-slate-900">1.0x</option>
            <option value={1.5} className="text-slate-900">1.5x</option>
            <option value={2} className="text-slate-900">2.0x</option>
            <option value={3} className="text-slate-900">3.0x</option>
          </select>
        </div>
      )}

      {/* Controle de Fonte: A- 26px A+ */}
      <div
        className={`inline-flex items-center rounded-lg border px-1.5 py-1 text-xs font-semibold ${
          darkMode
            ? 'bg-[#11182b] border-slate-700/80 text-slate-200'
            : 'bg-slate-100 border-slate-300 text-slate-800'
        }`}
      >
        <button
          onClick={() => setFontSize(s => Math.max(16, s - 2))}
          aria-label={t.smaller}
          className="min-h-7 min-w-7 px-1.5 hover:text-indigo-400 font-bold"
        >
          A-
        </button>
        <span className="px-1.5 text-xs tabular-nums opacity-80">{fontSize}px</span>
        <button
          onClick={() => setFontSize(s => Math.min(42, s + 2))}
          aria-label={t.larger}
          className="min-h-7 min-w-7 px-1.5 hover:text-indigo-400 font-bold"
        >
          A+
        </button>
      </div>

      {/* Toggle Focus Prompter vs Full Script */}
      <div
        className={`inline-flex p-0.5 rounded-lg border text-xs font-bold ${
          darkMode ? 'bg-[#0c1222] border-slate-700/80' : 'bg-slate-100 border-slate-300'
        }`}
      >
        <button
          onClick={() => setViewLayout('prompter')}
          className={`px-2.5 py-1 rounded-md transition ${
            viewLayout === 'prompter'
              ? 'bg-indigo-600 text-white shadow-sm'
              : darkMode
              ? 'text-slate-400 hover:text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.focusPrompter}
        </button>
        <button
          onClick={() => setViewLayout('full')}
          className={`px-2.5 py-1 rounded-md transition ${
            viewLayout === 'full'
              ? 'bg-indigo-600 text-white shadow-sm'
              : darkMode
              ? 'text-slate-400 hover:text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.fullScript}
        </button>
      </div>

      {/* Idioma e Tema */}
      <UtilityControls />


    </div>
  );
}

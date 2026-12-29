import { Play, Pause, RotateCcw } from 'lucide-react';
import { formatTime, pace, type Pace } from '../../casos/practice';
import { useStudioContext } from '../estado/StudioContext';
import type { Studio } from '../estado/useStudio';

function paceStyle(status: Pace, t: Studio['t'], darkMode: boolean) {
  if (status === 'over') {
    return {
      label: t.paceOver,
      textColor: darkMode ? 'text-rose-400' : 'text-rose-600',
      pillBg: darkMode ? 'bg-rose-950/80 border-rose-500/40 text-rose-300' : 'bg-rose-100 border-rose-300 text-rose-800',
      barColor: 'bg-rose-500',
      capsuleBorder: darkMode ? 'border-rose-500/60 shadow-[0_0_24px_rgba(244,63,94,0.18)]' : 'border-rose-400 shadow-sm'
    };
  }
  if (status === 'warn') {
    return {
      label: t.paceWarn,
      textColor: darkMode ? 'text-amber-400' : 'text-amber-600',
      pillBg: darkMode ? 'bg-amber-950/80 border-amber-500/40 text-amber-300' : 'bg-amber-100 border-amber-300 text-amber-800',
      barColor: 'bg-amber-400',
      capsuleBorder: darkMode ? 'border-amber-500/60 shadow-[0_0_24px_rgba(245,158,11,0.16)]' : 'border-amber-400 shadow-sm'
    };
  }
  return {
    label: t.paceGood,
    textColor: darkMode ? 'text-emerald-400' : 'text-emerald-600',
    pillBg: darkMode ? 'bg-emerald-950/80 border-emerald-500/30 text-emerald-300' : 'bg-emerald-100 border-emerald-300 text-emerald-800',
    barColor: 'bg-emerald-500',
    capsuleBorder: darkMode ? 'border-emerald-500/40 shadow-[0_0_25px_rgba(16,185,129,0.14)]' : 'border-emerald-400 shadow-sm'
  };
}

// Cronômetro, ritmo e meta.
export default function TimerPanel() {
  const { t, darkMode, roadmap, currentQuestion, timerSec, timerRunning, toggleTimer, resetTimer } = useStudioContext();
  const targetSeconds = currentQuestion?.targetSec || roadmap?.defaultTargetSec || 60;
  const timerProgressPct = Math.min(100, (timerSec / targetSeconds) * 100);
  const paceStatus = paceStyle(pace(timerSec, targetSeconds), t, darkMode);
  return (
    <div
      className={`ready-timer mx-auto rounded-2xl border px-4 sm:px-5 py-2 flex flex-col gap-1.5 transition-all ${
        darkMode ? 'bg-[#071118]' : 'bg-white'
      } ${paceStatus.capsuleBorder}`}
    >
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Relógio Digital Grande */}
        <div
          className={`font-mono text-3xl sm:text-4xl font-extrabold tracking-wider tabular-nums ${paceStatus.textColor}`}
        >
          {formatTime(timerSec)}
        </div>

        {/* Indicador de Ritmo e Meta */}
        <div className="flex flex-col">
          <span
            className={`w-fit whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-extrabold tracking-wider uppercase border ${paceStatus.pillBg}`}
          >
            {paceStatus.label}
          </span>
          <span className={`whitespace-nowrap text-xs mt-0.5 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {t.targetUnder} {targetSeconds}s
          </span>
        </div>

        {/* Ligar / Pausar e Reiniciar */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={toggleTimer}
            className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-sm transition ${
              timerRunning
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
            }`}
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{timerRunning ? t.pauseBtn : t.startBtn}</span>
          </button>

          <button
            onClick={resetTimer}
            title={`${t.kReset} (R)`}
            aria-label={t.kReset}
            className={`p-2 rounded-xl border transition ${
              darkMode
                ? 'bg-[#101c26] border-slate-700/80 text-slate-300 hover:bg-slate-800'
                : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Barra de Visualização de Avanço (abaixo do cronômetro) */}
      <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
        <div
          className={`h-full transition-all duration-300 ${paceStatus.barColor}`}
          style={{ width: `${timerProgressPct}%` }}
        />
      </div>
    </div>
  );
}

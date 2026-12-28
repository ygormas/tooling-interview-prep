import { useStudioContext } from '../estado/StudioContext';
import JobSummary from './JobSummary';
import ReadingControls from './ReadingControls';
import TimerPanel from './TimerPanel';

// Cabeçalho do treino.
export default function StudioHeader() {
  const { darkMode } = useStudioContext();
  return (
    <header
      className={`shrink-0 border-b px-3 sm:px-5 py-2.5 ${
        darkMode ? 'bg-[#0a0f1d] border-slate-800/90' : 'bg-white border-slate-200 shadow-sm'
      }`}
    >
      <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-3">
        <JobSummary />
        <TimerPanel />
        <ReadingControls />
      </div>
    </header>
  );
}

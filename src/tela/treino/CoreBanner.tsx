import { useStudioContext } from '../estado/StudioContext';

// Mensagem que o recrutador deve lembrar.
export default function CoreBanner() {
  const { t, darkMode, roadmap, mobileOptions, showCoreBanner, setShowCoreBanner } = useStudioContext();
  return showCoreBanner ? (
    <div
      className={`${mobileOptions ? 'flex' : 'hidden md:flex'} shrink-0 px-4 sm:px-6 py-2 border-b items-center justify-between gap-3 ${
        darkMode
          ? 'bg-[#171836] border-indigo-900/60 text-slate-100'
          : 'bg-indigo-50 border-indigo-200 text-indigo-950'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-wrap sm:flex-nowrap">
        <span
          className={`px-2.5 py-0.5 rounded text-xs font-extrabold uppercase tracking-wider shrink-0 ${
            darkMode
              ? 'bg-indigo-950/90 text-indigo-300 border border-indigo-700/60'
              : 'bg-indigo-200/80 text-indigo-900'
          }`}
        >
          {t.rememberBadge}
        </span>
        <p className="text-xs sm:text-sm font-bold truncate" title={roadmap.coreProof || roadmap.coreMessage}>
          “{roadmap.coreMessage}”
        </p>
      </div>
      <button
        onClick={() => setShowCoreBanner(false)}
        className="min-h-7 px-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 shrink-0"
      >
        {t.hideBtn}
      </button>
    </div>
  ) : (
    <div className={`hidden md:block shrink-0 px-4 py-1 border-b text-right ${darkMode ? 'bg-[#090d19] border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
      <button
        onClick={() => setShowCoreBanner(true)}
        className="text-xs font-semibold text-indigo-400 hover:underline"
      >
        {t.showBannerBtn}
      </button>
    </div>
  );
}

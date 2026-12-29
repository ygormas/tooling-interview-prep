import { Briefcase } from 'lucide-react';
import { useStudioContext } from '../estado/StudioContext';
import QuickActions from './QuickActions';

// Vaga aberta: pessoa, empresa, cargo e data.
export default function JobSummary() {
  const {
    t, darkMode, roadmap, mobileList, setMobileList, mobileOptions, setMobileOptions, setShowRoleModal
  } = useStudioContext();
  return (
    <div className="flex w-full flex-col gap-1.5 md:w-auto md:min-w-[250px]">
      <div className="grid grid-cols-[3rem_minmax(0,1fr)] items-center">
        <img className="mx-2 w-8" alt="Moretti Ready" src={darkMode ? '/simbolo-escuro.svg' : '/simbolo-claro.svg'} />
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-extrabold text-xs sm:text-sm tracking-wide uppercase [overflow-wrap:anywhere]">
            {roadmap.interviewer} • {roadmap.company}
          </span>
          <span
            className={`px-1.5 py-0.5 rounded text-xs font-bold ${
              darkMode
                ? 'bg-indigo-950 text-indigo-300 border border-indigo-700/60'
                : 'bg-indigo-100 text-indigo-700 border border-indigo-200'
            }`}
          >
            {roadmap.version}
          </span>
          <div className="ml-auto flex gap-1.5 md:hidden">
            <button aria-expanded={mobileList} onClick={() => { setMobileList(v => !v); setMobileOptions(false); }} className="min-h-9 rounded-lg bg-indigo-600 px-2.5 text-xs font-bold text-white">
              {t.listBtn}
            </button>
            <button aria-expanded={mobileOptions} onClick={() => { setMobileOptions(v => !v); setMobileList(false); }} className="min-h-9 rounded-lg border border-indigo-500 px-2.5 text-xs font-bold">
              {t.optionsBtn}
            </button>
        </div>
        <button
          onClick={() => setShowRoleModal(true)}
          title={t.roleDetailsTitle}
          className={`${mobileOptions ? 'inline-flex' : 'hidden md:inline-flex'} items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium truncate max-w-[210px] border transition ${
            darkMode
              ? 'bg-[#11182c] border-slate-700/80 text-slate-300 hover:border-indigo-500'
              : 'bg-slate-100 border-slate-300 text-slate-700 hover:border-indigo-500'
          }`}
        >
          <Briefcase className="w-3 h-3 text-indigo-400 shrink-0" />
          <span className="truncate">{roadmap.role}</span>
        </button>
        </div>
      </div>

      <div className={`${mobileOptions ? '' : 'hidden md:block'} max-w-md truncate text-xs ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
        {roadmap.when} • {roadmap.format}
      </div>

      <QuickActions />
    </div>
  );
}

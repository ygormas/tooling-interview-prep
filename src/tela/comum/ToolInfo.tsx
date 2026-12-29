import { useStudioContext } from '../estado/StudioContext';
import DataButtons from './DataButtons';

// Recursos da ferramenta e aviso de privacidade.
export default function ToolInfo() {
  const { t, darkMode } = useStudioContext();
  const panel = darkMode ? 'bg-[#0d1323] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  return (
    <>
      {/* Recursos da ferramenta */}
      <section aria-label={t.toolTitle} className={`rounded-3xl border p-6 sm:p-8 ${darkMode ? 'bg-[#0d1323] border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}>
        <h2 className="text-lg font-bold">{t.toolTitle}</h2>
        <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
          {t.toolItems.map(([name, body]) => (
            <div key={name}>
              <dt className="text-sm font-bold">{name}</dt>
              <dd className={`mt-1 text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>{body}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-sm ${panel}`}>
        <p className="max-w-3xl">{t.privacy}</p>
        <DataButtons />
      </div>
    </>
  );
}

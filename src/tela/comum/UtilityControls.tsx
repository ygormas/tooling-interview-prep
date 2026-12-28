import { Sun, Moon, Globe } from 'lucide-react';
import type { Lang } from '../../conteudo/i18n';
import { useStudioContext } from '../estado/StudioContext';

// Idioma e tema.
export default function UtilityControls() {
  const { t, lang, setLang, darkMode, setDarkMode } = useStudioContext();
  return (
    <div className="flex items-center gap-1.5">
      {/* Seletor de Idioma (PT, EN, ES, FR) */}
      <div
        className={`flex items-center gap-1 px-2 py-1 rounded-lg border text-xs font-semibold ${
          darkMode
            ? 'bg-[#11182b] border-slate-700/80 text-slate-200'
            : 'bg-slate-100 border-slate-300 text-slate-800'
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-indigo-400" />
        <select
          aria-label={t.language}
          value={lang}
          onChange={(e) => setLang(e.target.value as Lang)}
          className="bg-transparent outline-none cursor-pointer pr-0.5"
        >
          <option value="pt" className="text-slate-900">PT</option>
          <option value="en" className="text-slate-900">EN</option>
          <option value="es" className="text-slate-900">ES</option>
          <option value="fr" className="text-slate-900">FR</option>
        </select>
      </div>

      {/* Toggle Tema Claro / Escuro */}
      <button
        onClick={() => setDarkMode(prev => !prev)}
        title={darkMode ? t.lightMode : t.darkModeLabel}
        className={`p-1.5 rounded-lg border transition ${
          darkMode
            ? 'bg-[#11182b] border-slate-700/80 text-amber-300 hover:bg-slate-800'
            : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
        }`}
      >
        {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    </div>
  );
}

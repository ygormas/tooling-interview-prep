import { useState } from 'react';
import { Play, ArrowRight, FolderKanban } from 'lucide-react';
import Overlays from '../comum/Overlays';
import ToolInfo from '../comum/ToolInfo';
import UtilityControls from '../comum/UtilityControls';
import { useStudioContext } from '../estado/StudioContext';
import ImportPanel from './ImportPanel';
import Stage from './Stage';
import TemplateButtons from './TemplateButtons';
import TemplatePreview from './TemplatePreview';
import type { TemplateKind } from './templateFiles';

// Primeira tela: o processo, os modelos e a importação.
export default function SetupScreen() {
  const { t, darkMode, setScreen, jobsList, openDemo } = useStudioContext();
  const [preview, setPreview] = useState<TemplateKind | null>(null);
  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        darkMode ? 'bg-[#070b14] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      <Overlays />

      {/* Header do Setup */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          darkMode ? 'bg-[#0b1020]/90 border-slate-800' : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            </div>
            <div>
              <h1 className="font-bold text-sm sm:text-base leading-tight">PrepStudio • {t.setupTitle}</h1>
            </div>
          </div>

          <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
            {jobsList.length > 0 && (
              <button
                onClick={() => setScreen('history')}
                className={`px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition ${
                  darkMode
                    ? 'bg-[#11182b] border-slate-700 text-slate-200 hover:bg-slate-800'
                    : 'bg-slate-100 border-slate-300 text-slate-800 hover:bg-slate-200'
                }`}
              >
                <FolderKanban className="w-3.5 h-3.5 text-indigo-400" />
                <span>{t.myJobsBtn} ({jobsList.length})</span>
              </button>
            )}
            {jobsList.length > 0 && (
              <button
                onClick={() => setScreen('dashboard')}
                className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <span>{t.btnBackToDashboard}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <UtilityControls />
          </div>
        </div>
      </header>

      {/* Corpo do Wizard de Setup Inicial */}
      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Introdução da Proposta */}
        <div
          className={`rounded-3xl border p-6 sm:p-8 space-y-4 ${
            darkMode ? 'bg-[#0d1323] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              {t.setupBadge}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="#roteiro"
                className={`px-4 py-2 rounded-xl border text-xs sm:text-sm font-bold transition ${
                  darkMode ? 'border-slate-700 bg-[#131c33] hover:bg-slate-800 text-slate-200' : 'border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-800'
                }`}
              >
                {t.haveScript}
              </a>
              <button
                onClick={openDemo}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold shadow-md shadow-emerald-600/20 transition"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>{t.btnLoadDemo}</span>
              </button>
            </div>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">{t.setupTitle}</h2>
          <p className={`text-sm sm:text-base leading-relaxed max-w-4xl ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
            {t.setupIntro}
          </p>
          <p className={`rounded-xl border p-3 text-sm ${darkMode ? 'border-amber-500/40 bg-amber-500/10 text-amber-100' : 'border-amber-300 bg-amber-50 text-amber-950'}`}>
            <strong>{t.wip[0]}.</strong> {t.wip[1]}
          </p>
        </div>

        {/* Etapas do processo, cada uma com seu modelo */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Stage dark={darkMode} tone="indigo" tag={t.stage1Tag} title={t.stage1Title} intro={t.stage1Intro} steps={t.stage1Steps} note={t.stage1Note} file="modelo-coleta-mentorado.md">
            <TemplateButtons kind="coleta" onPreview={() => setPreview('coleta')} />
          </Stage>
          <Stage dark={darkMode} tone="amber" tag={t.stage2Tag} title={t.stage2Title} intro={t.stage2Intro} steps={t.stage2Steps} note={t.stage2Note} file="modelo-roteiro-entrevista.md">
            <TemplateButtons kind="roteiro" onPreview={() => setPreview('roteiro')} />
          </Stage>
        </div>

        <ImportPanel />
        <ToolInfo />
      </main>

      {preview && <TemplatePreview kind={preview} onClose={() => setPreview(null)} />}
    </div>
  );
}

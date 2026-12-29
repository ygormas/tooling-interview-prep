import { useState } from 'react';
import { Upload, CheckCircle2, ClipboardPaste } from 'lucide-react';
import { useStudioContext } from '../estado/StudioContext';

// Envio de arquivo ou colagem do roteiro gerado.
export default function ImportPanel() {
  const {
    t, darkMode, importMethod, setImportMethod, pastedMdText, setPastedMdText, applyMarkdownRoadmap, handleFileUpload
  } = useStudioContext();
  const [isDragging, setIsDragging] = useState(false);
  return (
    <div
      id="roteiro"
      className={`scroll-mt-32 rounded-3xl border p-6 sm:p-8 space-y-5 ${
        darkMode ? 'bg-[#0d1323] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold">{t.step3Title}</h2>
          <p className={`text-xs sm:text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
            {t.step3Desc}
          </p>
        </div>

        <div className={`flex p-1 rounded-xl border ${darkMode ? 'bg-[#080c17] border-slate-800' : 'bg-slate-100 border-slate-200'}`}>
          <button
            onClick={() => setImportMethod('upload')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              importMethod === 'upload'
                ? 'bg-indigo-600 text-white'
                : darkMode
                ? 'text-slate-400 hover:text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{t.tabUploadFile}</span>
          </button>
          <button
            onClick={() => setImportMethod('paste')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              importMethod === 'paste'
                ? 'bg-indigo-600 text-white'
                : darkMode
                ? 'text-slate-400 hover:text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardPaste className="w-3.5 h-3.5" />
            <span>{t.tabPasteText}</span>
          </button>
        </div>
      </div>

      {importMethod === 'upload' ? (
        // Arrastar é um atalho: o campo de arquivo dentro do rótulo funciona pelo teclado.
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.[0]) {
              handleFileUpload(e.dataTransfer.files[0]);
            }
          }}
          className={`border-2 border-dashed rounded-2xl block focus-within:ring-4 focus-within:ring-indigo-400 p-10 text-center cursor-pointer transition ${
            isDragging
              ? 'border-emerald-400 bg-emerald-500/10'
              : darkMode
              ? 'border-slate-700 hover:border-indigo-500 bg-[#090e1a]'
              : 'border-slate-300 hover:border-indigo-500 bg-slate-50'
          }`}
        >
          <input
            type="file"
            accept=".md,.markdown,.txt"
            className="sr-only"
            onChange={(e) => {
              if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
              e.target.value = '';
            }}
          />
          <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 mx-auto flex items-center justify-center mb-3">
            <Upload className="w-7 h-7" />
          </div>
          <p className="font-bold text-sm sm:text-base">{t.dropzoneTitle}</p>
          <p className={`text-xs mt-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {t.dropzoneSub}
          </p>
        </label>
      ) : (
        <div className="space-y-3">
          <textarea
            rows={10}
            value={pastedMdText}
            onChange={(e) => setPastedMdText(e.target.value)}
            aria-label={t.tabPasteText}
            placeholder={t.pastePlaceholder}
            className={`w-full font-mono text-xs sm:text-sm rounded-2xl border p-4 outline-none focus:ring-2 focus:ring-indigo-500 ${
              darkMode
                ? 'bg-[#090e1a] border-slate-700 text-slate-100'
                : 'bg-slate-50 border-slate-300 text-slate-900'
            }`}
          />
          <div className="flex justify-end">
            <button
              onClick={() => applyMarkdownRoadmap(pastedMdText)}
              disabled={!pastedMdText.trim()}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-white text-sm font-bold flex items-center gap-2 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{t.btnApplyScript}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

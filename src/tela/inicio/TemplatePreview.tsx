import { Copy, X } from 'lucide-react';
import Modal from '../comum/Modal';
import { useStudioContext } from '../estado/StudioContext';
import { TEMPLATES, type TemplateKind } from './templateFiles';

// Texto completo de um dos modelos.
export default function TemplatePreview({ kind, onClose }: { kind: TemplateKind; onClose: () => void }) {
  const { t, darkMode, toastMsg, copyTextToClipboard } = useStudioContext();
  const { file, content } = TEMPLATES[kind];
  return (
    <Modal label={file} onClose={onClose} className={`max-w-4xl rounded-3xl border open:flex flex-col overflow-hidden shadow-2xl ${
      darkMode ? 'bg-[#0d1323] border-slate-700' : 'bg-white border-slate-200'
    }`}>
      <div className="px-6 py-4 border-b border-slate-800/60 flex items-center justify-between gap-3">
        <span className="font-bold text-sm sm:text-base">
          {file}
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => copyTextToClipboard(content)}
            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{toastMsg === t.copiedToast ? t.copiedToast : t.btnCopyMd}</span>
          </button>
          <button
            onClick={onClose} aria-label={t.close}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      <pre
        className={`p-6 overflow-y-auto text-xs font-mono whitespace-pre-wrap leading-relaxed ${
          darkMode ? 'text-slate-200 bg-[#080c17]' : 'text-slate-800 bg-slate-50'
        }`}
      >
        {content}
      </pre>
    </Modal>
  );
}

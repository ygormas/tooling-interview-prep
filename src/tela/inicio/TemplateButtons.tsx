import { Copy, Download, Eye } from 'lucide-react';
import { useStudioContext } from '../estado/StudioContext';
import { TEMPLATES, type TemplateKind } from './templateFiles';

// Baixar, ver ou copiar um modelo.
export default function TemplateButtons({ kind, onPreview }: { kind: TemplateKind; onPreview: () => void }) {
  const { t, darkMode, copyTextToClipboard, downloadMarkdownFile } = useStudioContext();
  const { file, content } = TEMPLATES[kind];
  const secondary = `px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
    darkMode ? 'bg-[#131c33] border-slate-700 hover:bg-slate-800 text-slate-200' : 'bg-slate-100 border-slate-300 hover:bg-slate-200 text-slate-800'
  }`;
  return (
    <>
      <button
        onClick={() => downloadMarkdownFile(file, content)}
        className="px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white transition"
      >
        <Download className="w-3.5 h-3.5" />
        <span>{t.btnDownloadMd}</span>
      </button>
      <button onClick={onPreview} className={secondary}>
        <Eye className="w-3.5 h-3.5" />
        <span>{t.btnViewTemplate}</span>
      </button>
      <button onClick={() => copyTextToClipboard(content)} className={secondary}>
        <Copy className="w-3.5 h-3.5" />
        <span>{t.btnCopyMd}</span>
      </button>
    </>
  );
}

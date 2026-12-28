import { Download, X } from 'lucide-react';
import { serializeRoadmapToMarkdown } from '../../dominio/roadmap';
import Modal from '../comum/Modal';
import { useStudioContext } from '../estado/StudioContext';

// Edição da pergunta aberta.
export default function EditModal() {
  const {
    t, darkMode, roadmap, currentQuestion, setShowEditModal, saveQuickEdit, editForm, setEditForm, editError, setEditError,
    downloadMarkdownFile
  } = useStudioContext();
  return (
    <Modal label={t.editModalTitle} onClose={() => setShowEditModal(false)} className={`max-w-2xl rounded-3xl border p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto ${
      darkMode ? 'bg-[#0d1323] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg">{t.editModalTitle} (Q{currentQuestion?.number})</h3>
        <button onClick={() => setShowEditModal(false)} aria-label={t.close} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="sm:col-span-3">
          <label htmlFor="e-title" className="block text-xs font-semibold text-slate-400 mb-1">{t.fQuestion}</label>
          <input
            id="e-title"
            type="text"
            value={editForm.title}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-[#090e1a] border-slate-700' : 'bg-slate-50 border-slate-300'
            }`}
          />
        </div>
        <div>
          <label htmlFor="e-targetSec" className="block text-xs font-semibold text-slate-400 mb-1">{t.fTarget}</label>
          <input
            id="e-targetSec"
            type="number"
            value={editForm.targetSec}
            onChange={(e) => setEditForm({ ...editForm, targetSec: Number(e.target.value) })}
            className={`w-full px-3.5 py-2 rounded-xl border text-sm outline-none ${
              darkMode ? 'bg-[#090e1a] border-slate-700' : 'bg-slate-50 border-slate-300'
            }`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="e-body" className="block text-xs font-semibold text-slate-400 mb-1">
          {t.fBody}
        </label>
        <textarea
            id="e-body"
          aria-invalid={editError}
          aria-describedby={editError ? 'e-body-error' : undefined}
          rows={6}
          value={editForm.body}
          onChange={(e) => { setEditForm({ ...editForm, body: e.target.value }); setEditError(false); }}
          className={`w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none leading-relaxed ${
            darkMode ? 'bg-[#090e1a] border-slate-700' : 'bg-slate-50 border-slate-300'
          }`}
        />
        {editError && <p id="e-body-error" role="alert" className="mt-1 text-xs font-semibold text-rose-400">{t.emptyAnswer}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="e-watchOut" className="block text-xs font-semibold text-amber-400 mb-1">{t.fWatch}</label>
          <textarea
            id="e-watchOut"
            rows={2}
            value={editForm.watchOut}
            onChange={(e) => setEditForm({ ...editForm, watchOut: e.target.value })}
            className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
              darkMode ? 'bg-[#090e1a] border-slate-700' : 'bg-slate-50 border-slate-300'
            }`}
          />
        </div>
        <div>
          <label htmlFor="e-followUp" className="block text-xs font-semibold text-slate-400 mb-1">{t.fFollow}</label>
          <textarea
            id="e-followUp"
            rows={2}
            value={editForm.followUp}
            onChange={(e) => setEditForm({ ...editForm, followUp: e.target.value })}
            className={`w-full px-3 py-2 rounded-xl border text-xs outline-none ${
              darkMode ? 'bg-[#090e1a] border-slate-700' : 'bg-slate-50 border-slate-300'
            }`}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <button
          onClick={() =>
            downloadMarkdownFile(
              `roteiro-${roadmap.company.toLowerCase().replace(/\s+/g, '-')}.md`,
              serializeRoadmapToMarkdown(roadmap)
            )
          }
          className="px-3.5 py-2 rounded-xl border border-indigo-500/40 text-indigo-400 hover:bg-indigo-500/10 text-xs font-bold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.exportMdBtn}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowEditModal(false)}
            className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold"
          >
            {t.cancel}
          </button>
          <button
            onClick={saveQuickEdit}
            className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
          >
            {t.saveChanges}
          </button>
        </div>
      </div>
    </Modal>
  );
}

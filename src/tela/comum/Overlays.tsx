import type { SectionKind } from '../../dominio/roadmap';
import { useStudioContext } from '../estado/StudioContext';
import Modal from './Modal';

// Avisos e janelas comuns a todas as telas.
export default function Overlays() {
  const {
    t, darkMode, toastMsg, saveFailed, damaged, resolveDamaged, downloadUnreadable, confirmAction, setConfirmAction,
    runConfirmedAction, importReport, setImportReport
  } = useStudioContext();
  const panel = darkMode ? 'bg-[#0d1323] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900';
  const sectionNames: Record<SectionKind, string> = {
    role: t.roleDetailsTitle,
    time: t.targetUnder,
    core: t.rememberBadge,
    top5: t.tabTop5,
    questions: t.tabAll,
    ask: t.toAskTitle,
    phrases: t.rescueTitle,
    avoid: t.avoidTitle,
    checklist: t.checklistTitle
  };
  return (
    <>
      {(saveFailed || damaged) && (
        <div role="alert" className="sticky top-0 z-40 shrink-0 bg-rose-700 px-4 py-2 text-center text-sm font-semibold text-white">
          {damaged ? (damaged.backedUp ? t.damaged : t.damagedNoCopy) : t.saveFailed}
          {damaged && (
            <>
              <button onClick={() => { downloadUnreadable(damaged.raw); resolveDamaged(); }} className="ml-3 min-h-7 underline">{t.downloadCopy}</button>
              <button onClick={resolveDamaged} className="ml-3 min-h-7 underline">{damaged.backedUp ? t.close : t.discardOld}</button>
            </>
          )}
        </div>
      )}
      <div role="status" className="pointer-events-none fixed bottom-20 right-5 z-50">
        {toastMsg && (
          <div className="rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white shadow-lg">{toastMsg}</div>
        )}
      </div>
      {confirmAction && (
        <Modal
          label={confirmAction.kind === 'wipe' ? t.wipeTitle : t.deleteTitle}
          onClose={() => setConfirmAction(null)}
          className={`max-w-md rounded-3xl border p-6 shadow-2xl ${panel}`}
        >
          <h2 className="text-lg font-bold">{confirmAction.kind === 'wipe' ? t.wipeTitle : t.deleteTitle}</h2>
          <p className="mt-2 text-sm">{confirmAction.kind === 'wipe' ? t.wipeBody : t.deleteBody}</p>
          <div className="mt-5 flex justify-end gap-2">
            <button autoFocus onClick={() => setConfirmAction(null)} className="rounded-xl bg-slate-700 px-4 py-2 text-sm font-bold text-white">
              {t.cancel}
            </button>
            <button
              onClick={runConfirmedAction}
              className="rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-600"
            >
              {confirmAction.kind === 'wipe' ? t.wipeBtn : t.deleteJobBtn}
            </button>
          </div>
        </Modal>
      )}
      {importReport && (
        <Modal label={t.reportTitle} onClose={() => setImportReport(null)} className={`max-w-lg rounded-3xl border p-6 shadow-2xl ${panel}`}>
          <h2 className="text-lg font-bold">{t.reportTitle}</h2>
          {importReport.missing.length > 0 && (
            <>
              <p className="mt-3 text-sm font-semibold">{t.reportMissing}</p>
              <ul className="list-disc pl-5 text-sm">{importReport.missing.map(k => <li key={k}>{sectionNames[k]}</li>)}</ul>
            </>
          )}
          {importReport.ignored.length > 0 && (
            <>
              <p className="mt-3 text-sm font-semibold">{t.reportIgnored}</p>
              <ul className="list-disc pl-5 text-sm">{importReport.ignored.map((h, i) => <li key={i}>{h}</li>)}</ul>
            </>
          )}
          <p className="mt-3 text-sm">{t.reportHint}</p>
          <div className="mt-5 text-right">
            <button autoFocus onClick={() => setImportReport(null)} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">
              {t.understood}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

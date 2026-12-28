import { X } from 'lucide-react';
import Modal from '../comum/Modal';
import { useStudioContext } from '../estado/StudioContext';

// Detalhes da vaga.
export default function RoleModal() {
  const { t, darkMode, roadmap, setShowRoleModal } = useStudioContext();
  return (
    <Modal label={t.roleDetailsTitle} onClose={() => setShowRoleModal(false)} className={`max-w-lg rounded-3xl border p-6 space-y-4 shadow-2xl ${
      darkMode ? 'bg-[#0d1323] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-lg">{t.roleDetailsTitle}</h3>
        <button onClick={() => setShowRoleModal(false)} aria-label={t.close} className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400">
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="space-y-2.5 text-sm">
        <p><strong>{t.interviewerLabel}:</strong> {roadmap.interviewer} ({roadmap.company})</p>
        <p><strong>{t.roleLabel}:</strong> {roadmap.role}</p>
        <p><strong>{t.whenLabel}:</strong> {roadmap.when}</p>
        <p><strong>{t.formatLabel}:</strong> {roadmap.format}</p>
        {roadmap.summaryOneLine && (
          <p className={`p-3 rounded-xl border text-xs leading-relaxed ${darkMode ? 'bg-[#090e1a] border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            {roadmap.summaryOneLine}
          </p>
        )}
        {roadmap.topThreeReqs?.length > 0 && (
          <div>
            <strong className="block text-xs uppercase tracking-wider text-indigo-400 mb-1.5">
              {t.reqsLabel}
            </strong>
            <ul className="list-disc pl-5 space-y-1 text-xs">
              {roadmap.topThreeReqs.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        )}
        {roadmap.coreProof && (
          <p className="text-xs text-emerald-400 pt-1">
            <strong>{t.proofLabel}:</strong> {roadmap.coreProof}
          </p>
        )}
      </div>
    </Modal>
  );
}

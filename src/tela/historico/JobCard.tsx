import { Play, Copy, ClipboardCheck, Trash2 } from 'lucide-react';
import type { Job } from '../../dominio/jobs';
import OutcomeBadge from '../comum/OutcomeBadge';
import { useStudioContext } from '../estado/StudioContext';

// Uma vaga salva, com o resumo do debriefing.
export default function JobCard({ job }: { job: Job }) {
  const { t, darkMode, activeJobId, handleSelectSavedJob, handleDuplicateJob, setConfirmAction } = useStudioContext();
  const isCurrent = job.id === activeJobId;
  const d = job.debrief;
  const hasDebriefNotes = Boolean(d.howWasIt.trim() || d.selfEvaluation.trim() || d.doDifferently.trim());
  return (
    <div
      className={`rounded-3xl border p-6 flex flex-col justify-between gap-5 transition ${
        isCurrent
          ? darkMode
            ? 'bg-[#111933] border-indigo-500/80 shadow-lg'
            : 'bg-indigo-50/50 border-indigo-500 shadow-md'
          : darkMode
          ? 'bg-[#0d1323] border-slate-800 hover:border-slate-700'
          : 'bg-white border-slate-200 shadow-sm'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-sm uppercase tracking-wide">
                {job.roadmap.interviewer} • {job.roadmap.company}
              </span>
              <span className="px-1.5 py-0.5 rounded text-xs font-bold bg-indigo-500/20 text-indigo-300">
                {job.roadmap.version}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-indigo-400 mt-0.5">
              {job.roadmap.role}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {job.roadmap.when} • {job.roadmap.questions?.length || 0} Qs
            </p>
          </div>
          <OutcomeBadge result={d.finalResult} />
        </div>

        {/* Resumo do Debriefing no Card da Vaga */}
        <div
          className={`rounded-2xl border p-3.5 text-xs space-y-1.5 ${
            darkMode ? 'bg-[#090e1a] border-slate-800/90' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-400">
              {t.selfScoreLabel} <strong className="text-amber-400">{d.selfScore}/5 ★</strong>
            </span>
            <span className="text-xs text-slate-400">
              Feedback: {d.receivedFeedback ? t.yesOption : t.noOption}
            </span>
          </div>
          {hasDebriefNotes ? (
            <p className={`line-clamp-2 ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              {d.howWasIt || d.doDifferently || d.selfEvaluation}
            </p>
          ) : (
            <p className="italic text-slate-400">
              {t.noDebrief}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800/50">
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSelectSavedJob(job, false)}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{t.openStudioBtn}</span>
          </button>
          <button
            onClick={() => handleSelectSavedJob(job, true)}
            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition ${
              darkMode
                ? 'bg-[#151e36] border-slate-700 hover:border-emerald-500 text-emerald-300'
                : 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100 text-emerald-800'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>{t.openDebriefBtn}</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => handleDuplicateJob(job)}
            title={t.duplicateJobBtn}
            className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setConfirmAction({ kind: 'delete', jobId: job.id })}
            title={t.deleteJobBtn}
            className="p-2 rounded-xl hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

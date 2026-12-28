import { useStudioContext } from '../estado/StudioContext';

// Baixar a cópia de dados ilegíveis e apagar tudo.
export default function DataButtons() {
  const { t, backup, downloadUnreadable, setConfirmAction } = useStudioContext();
  return (
    <div className="flex flex-wrap gap-2">
      {backup !== null && (
        <button onClick={() => downloadUnreadable(backup)} className="rounded-xl border border-indigo-500 px-3 py-2 text-xs font-bold text-indigo-400">
          {t.downloadCopy}
        </button>
      )}
      <button onClick={() => setConfirmAction({ kind: 'wipe' })} className="rounded-xl border border-rose-500 px-3 py-2 text-xs font-bold text-rose-400">
        {t.wipeBtn}
      </button>
    </div>
  );
}

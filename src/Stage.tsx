import type { ReactNode } from 'react';

type Props = {
  dark: boolean;
  tone: 'indigo' | 'amber';
  tag: string;
  title: string;
  intro: string;
  steps: readonly (readonly [string, string])[];
  note: readonly [string, string];
  file: string;
  children: ReactNode;
};

const TONES = {
  indigo: { dark: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40', light: 'bg-indigo-50 text-indigo-800 border-indigo-300' },
  amber: { dark: 'bg-amber-500/20 text-amber-300 border-amber-500/40', light: 'bg-amber-50 text-amber-900 border-amber-300' }
};

// Cartão de uma etapa do processo: passos numerados, aviso e botões do modelo.
export default function Stage({ dark, tone, tag, title, intro, steps, note, file, children }: Props) {
  const accent = TONES[tone][dark ? 'dark' : 'light'];
  const muted = dark ? 'text-slate-300' : 'text-slate-600';
  return (
    <section
      aria-label={`${tag}: ${title}`}
      className={`rounded-3xl border p-6 flex flex-col gap-5 ${dark ? 'bg-[#0d1323] border-slate-800' : 'bg-white border-slate-200 shadow-sm'}`}
    >
      <div className="space-y-2">
        <span className={`inline-block rounded-lg border px-2.5 py-1 text-xs font-bold ${accent}`}>{tag}</span>
        <h3 className="text-lg font-bold text-balance">{title}</h3>
        <p className={`text-sm leading-relaxed ${muted}`}>{intro}</p>
      </div>
      <ol className="space-y-4">
        {steps.map(([name, body], i) => (
          <li key={name} className="flex gap-3">
            <span aria-hidden="true" className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold tabular-nums ${accent}`}>
              {i + 1}
            </span>
            <div className="min-w-0 pt-0.5">
              <h4 className="text-sm font-bold">{name}</h4>
              <p className={`mt-1 text-sm leading-relaxed ${muted}`}>{body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className={`rounded-xl border p-4 text-sm leading-relaxed ${dark ? 'border-slate-700 bg-[#131c33] text-slate-200' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
        <strong className="block">{note[0]}</strong>
        {note[1]}
      </div>
      <div className={`mt-auto space-y-3 border-t pt-4 ${dark ? 'border-slate-800' : 'border-slate-200'}`}>
        <p className="break-all font-mono text-xs font-semibold">{file}</p>
        <div className="flex flex-wrap items-center gap-2">{children}</div>
      </div>
    </section>
  );
}

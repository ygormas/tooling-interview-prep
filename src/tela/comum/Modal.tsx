import React, { useEffect, useRef } from 'react';

// <dialog> nativo: prende o foco, fecha com Esc e devolve o foco ao botão de origem.
export default function Modal({ label, onClose, className, children }: {
  label: string;
  onClose: () => void;
  className: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const opener = document.activeElement as HTMLElement | null;
    if (!el.open) el.showModal();
    return () => {
      el.close();
      opener?.focus?.();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] backdrop:bg-black/70 ${className}`}
    >
      {children}
    </dialog>
  );
}

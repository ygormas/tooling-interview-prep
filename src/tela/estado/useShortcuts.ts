import { useEffect } from 'react';

type Actions = { toggleTimer: () => void; resetTimer: () => void; next: () => void; previous: () => void; search: () => void };

// Espaço (cronômetro), R (zerar), setas (trocar de pergunta) e / (buscar).
export function useShortcuts(enabled: boolean, { toggleTimer, resetTimer, next, previous, search }: Actions) {
  useEffect(() => {
    if (!enabled) return undefined;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+R, Cmd+F e outros atalhos do navegador continuam funcionando.
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
      const target = e.target as HTMLElement;
      if (target.closest('textarea, select, input:not([type="checkbox"])')) {
        if (e.key === 'Escape') target.blur();
        return;
      }

      // Em um botão ou caixa de seleção, Espaço aciona o próprio controle.
      if (e.code === 'Space' && target.closest('button, a, input, label')) return;
      const action = e.code === 'Space' ? toggleTimer : { r: resetTimer, R: resetTimer, ArrowRight: next, ArrowLeft: previous, '/': search }[e.key];
      if (!action) return;
      e.preventDefault();
      action();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, toggleTimer, resetTimer, next, previous, search]);
}

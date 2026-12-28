import { useCallback, useEffect, useRef, useState } from 'react';

// Rolagem do teleprompter: automática, quando ligada, e a barra de avanço.
export function useAutoScroll(visible: boolean) {
  const prompterCardRef = useRef<HTMLDivElement>(null);
  const [autoScrollActive, setAutoScrollActive] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(1); // 0.5, 1, 1.5, 2, 3
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (!autoScrollActive || !visible) return undefined;
    const el = prompterCardRef.current;
    if (!el) return undefined;
    const id = setInterval(() => {
      const maxScroll = el.scrollHeight - el.clientHeight;
      if (maxScroll <= 2) return;
      if (el.scrollTop >= maxScroll - 1) {
        setAutoScrollActive(false);
        return;
      }
      el.scrollTop += 0.9 * scrollSpeed;
      setScrollProgress(Math.min(100, (el.scrollTop / maxScroll) * 100));
    }, 45);
    return () => clearInterval(id);
  }, [autoScrollActive, scrollSpeed, visible]);

  const handlePrompterScroll = () => {
    const el = prompterCardRef.current;
    if (!el) return;
    const maxScroll = el.scrollHeight - el.clientHeight;
    setScrollProgress(maxScroll <= 0 ? 0 : Math.min(100, (el.scrollTop / maxScroll) * 100));
  };

  const resetScroll = useCallback(() => {
    setAutoScrollActive(false);
    setScrollProgress(0);
    if (prompterCardRef.current) prompterCardRef.current.scrollTop = 0;
  }, []);

  return { prompterCardRef, autoScrollActive, setAutoScrollActive, scrollSpeed, setScrollSpeed, scrollProgress, handlePrompterScroll, resetScroll };
}

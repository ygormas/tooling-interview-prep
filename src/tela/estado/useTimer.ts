import { useCallback, useEffect, useState } from 'react';

export function useTimer() {
  const [timerSec, setTimerSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => setTimerSec(prev => prev + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const toggleTimer = useCallback(() => setTimerRunning(prev => !prev), []);
  // Volta a 00:00 sem parar a contagem.
  const restartTimer = useCallback(() => setTimerSec(0), []);
  const resetTimer = useCallback(() => {
    setTimerRunning(false);
    setTimerSec(0);
  }, []);

  return { timerSec, timerRunning, toggleTimer, restartTimer, resetTimer };
}

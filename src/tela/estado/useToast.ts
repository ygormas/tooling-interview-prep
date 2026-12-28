import { useCallback, useState } from 'react';

export function useToast() {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const triggerToast = useCallback((message: string) => {
    setToastMsg(message);
    setTimeout(() => setToastMsg(prev => (prev === message ? null : prev)), 2800);
  }, []);
  return { toastMsg, triggerToast };
}

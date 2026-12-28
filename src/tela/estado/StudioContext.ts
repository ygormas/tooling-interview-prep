import { createContext, useContext } from 'react';
import type { Studio } from './useStudio';

export const StudioContext = createContext<Studio | null>(null);

export function useStudioContext(): Studio {
  const studio = useContext(StudioContext);
  if (!studio) throw new Error('Componente fora do StudioContext.');
  return studio;
}

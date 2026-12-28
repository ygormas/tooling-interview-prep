import type { Store } from '../dominio/jobs';

// Conteúdo salvo que não deu para ler, e se a cópia dele foi mesmo gravada.
export type Damaged = { raw: string; backedUp: boolean };

export type Loaded = { store: Store; damaged: Damaged | null };

// Onde as vagas ficam guardadas. Nenhuma função lança erro.
export interface StoragePort {
  load(): Loaded;
  // Informa se gravou de verdade: a tela só diz "salvo" quando volta true.
  save(store: Store): boolean;
  clear(): boolean;
  readBackup(): string | null;
  // Avisa quando outra aba muda os dados. Devolve a função que cancela o aviso.
  onExternalChange(listener: () => void): () => void;
}

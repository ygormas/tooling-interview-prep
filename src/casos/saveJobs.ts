import type { Store } from '../dominio/jobs';
import type { Damaged, StoragePort } from '../portas/storage';

// Sem cópia dos dados ilegíveis, gravar por cima os apagaria: fica bloqueado até a pessoa escolher.
export function saveJobs(storage: StoragePort, store: Store, damaged: Damaged | null): 'saved' | 'failed' | 'blocked' {
  if (damaged && !damaged.backedUp) return 'blocked';
  return storage.save(store) ? 'saved' : 'failed';
}

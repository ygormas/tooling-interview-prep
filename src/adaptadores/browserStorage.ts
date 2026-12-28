// Tudo fica no localStorage deste navegador. Nada é enviado para fora.
import { emptyStore, parseStore, type Store } from '../dominio/jobs';
import type { Loaded, StoragePort } from '../portas/storage';

export const STORE_KEY = 'interview-prep:v1';
export const BACKUP_KEY = `${STORE_KEY}:backup`;

function readBackup(): string | null {
  try {
    return localStorage.getItem(BACKUP_KEY);
  } catch {
    return null;
  }
}

function backUp(raw: string): boolean {
  try {
    // Uma cópia anterior diferente não é apagada: a tela oferece baixar o conteúdo novo.
    if (localStorage.getItem(BACKUP_KEY) === null) localStorage.setItem(BACKUP_KEY, raw);
    return localStorage.getItem(BACKUP_KEY) === raw;
  } catch {
    return false;
  }
}

function load(): Loaded {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { store: emptyStore(), damaged: null };
    return { store: parseStore(raw), damaged: null };
  } catch {
    return { store: emptyStore(), damaged: raw ? { raw, backedUp: backUp(raw) } : null };
  }
}

function save(store: Store): boolean {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

function clear(): boolean {
  try {
    localStorage.removeItem(STORE_KEY);
    localStorage.removeItem(BACKUP_KEY);
    return true;
  } catch {
    return false;
  }
}

function onExternalChange(listener: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORE_KEY || e.key === null) listener();
  };
  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
}

export const browserStorage: StoragePort = { load, save, clear, readBackup, onExternalChange };

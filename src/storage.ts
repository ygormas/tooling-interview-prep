// Tudo fica no localStorage deste navegador. Nada é enviado para fora.
import { sanitizeDebrief, sanitizeRoadmap, type Debrief, type Roadmap } from './roadmap';

export type Job = { id: string; createdAt: number; updatedAt: number; roadmap: Roadmap; debrief: Debrief };
export type Store = { jobs: Job[]; activeJobId: string; lang: string; darkMode: boolean };

export const STORE_KEY = 'interview-prep:v1';
export const BACKUP_KEY = `${STORE_KEY}:backup`;

export const emptyStore = (): Store => ({ jobs: [], activeJobId: '', lang: 'pt', darkMode: true });

export function parseStore(raw: string): Store {
  const data = JSON.parse(raw);
  if (typeof data !== 'object' || data === null || !Array.isArray(data.jobs)) throw new Error('invalid store');
  const seen = new Set<string>();
  const jobs: Job[] = [];
  for (const j of data.jobs) {
    const roadmap = sanitizeRoadmap(j?.roadmap);
    if (!roadmap || typeof j.id !== 'string' || seen.has(j.id)) throw new Error('invalid job');
    seen.add(j.id);
    jobs.push({
      id: j.id,
      createdAt: Number(j.createdAt) || Date.now(),
      updatedAt: Number(j.updatedAt) || Date.now(),
      roadmap,
      debrief: sanitizeDebrief(j.debrief)
    });
  }
  return {
    jobs,
    activeJobId: jobs.some(j => j.id === data.activeJobId) ? data.activeJobId : jobs[0]?.id ?? '',
    lang: ['pt', 'en', 'es', 'fr'].includes(data.lang) ? data.lang : 'pt',
    darkMode: data.darkMode !== false
  };
}

// Conteúdo salvo que não deu para ler, e se a cópia dele foi mesmo gravada.
export type Damaged = { raw: string; backedUp: boolean };

export function readBackup(): string | null {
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

export function loadStore(): { store: Store; damaged: Damaged | null } {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { store: emptyStore(), damaged: null };
    return { store: parseStore(raw), damaged: null };
  } catch {
    return { store: emptyStore(), damaged: raw ? { raw, backedUp: backUp(raw) } : null };
  }
}

export function saveStore(store: Store): boolean {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
    return true;
  } catch {
    return false;
  }
}

export function clearStore(): boolean {
  try {
    localStorage.removeItem(STORE_KEY);
    localStorage.removeItem(BACKUP_KEY);
    return true;
  } catch {
    return false;
  }
}

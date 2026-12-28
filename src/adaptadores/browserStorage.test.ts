import { afterEach, describe, expect, it, vi } from 'vitest';
import { BACKUP_KEY, STORE_KEY, browserStorage } from './browserStorage';

describe('dados no navegador', () => {
  const memory = (refuse: (key: string) => boolean = () => false) => {
    const m = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => { if (refuse(k)) throw new Error('QuotaExceededError'); m.set(k, v); },
      removeItem: (k: string) => m.delete(k)
    });
    return m;
  };
  afterEach(() => vi.unstubAllGlobals());

  it('guarda a cópia e informa que guardou', () => {
    memory().set(STORE_KEY, '{ruim');
    expect(browserStorage.load().damaged).toEqual({ raw: '{ruim', backedUp: true });
    expect(browserStorage.readBackup()).toBe('{ruim');
    expect(browserStorage.load().damaged?.backedUp).toBe(true);
  });

  it('sem espaço, informa que não há cópia e mantém o original', () => {
    const m = memory(k => k === BACKUP_KEY);
    m.set(STORE_KEY, '{ruim');
    expect(browserStorage.load().damaged).toEqual({ raw: '{ruim', backedUp: false });
    expect(m.get(STORE_KEY)).toBe('{ruim');
    expect(browserStorage.readBackup()).toBeNull();
  });

  it('não apaga uma cópia anterior diferente', () => {
    const m = memory();
    m.set(BACKUP_KEY, 'antiga').set(STORE_KEY, '{nova');
    expect(browserStorage.load().damaged).toEqual({ raw: '{nova', backedUp: false });
    expect(browserStorage.readBackup()).toBe('antiga');
  });

  it('acesso negado não gera aviso falso', () => {
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('SecurityError'); } });
    expect(browserStorage.load().damaged).toBeNull();
    expect(browserStorage.readBackup()).toBeNull();
    expect(browserStorage.save(browserStorage.load().store)).toBe(false);
  });

  it('salva e lê de volta', () => {
    memory();
    const store = { jobs: [], activeJobId: '', lang: 'fr', darkMode: false };
    expect(browserStorage.save(store)).toBe(true);
    expect(browserStorage.load()).toEqual({ store, damaged: null });
  });

  it('avisa só quando outra aba muda os dados do app', () => {
    const target = new EventTarget();
    vi.stubGlobal('window', target);
    const listener = vi.fn();
    const stop = browserStorage.onExternalChange(listener);
    const change = (key: string | null) => target.dispatchEvent(Object.assign(new Event('storage'), { key }));
    change('outra-chave');
    expect(listener).not.toHaveBeenCalled();
    change(STORE_KEY);
    change(null);
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    change(STORE_KEY);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('apagar os dados remove também a cópia', () => {
    const m = memory();
    m.set(STORE_KEY, '{ruim');
    browserStorage.load();
    expect(browserStorage.clear()).toBe(true);
    expect(m.size).toBe(0);
  });
});

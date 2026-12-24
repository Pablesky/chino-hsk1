// Persistence in IndexedDB (idb-keyval) plus a tiny global store with a Preact hook.
import { get, set, del } from 'idb-keyval';
import { useEffect, useState } from 'preact/hooks';
import { emptyState, importBackup, type AppState } from './state';

const KEY = 'chino-hsk1-state';
let state: AppState = emptyState();
let loaded = false;
/** True if this launch converted a v1 (flashcard) state. */
export let migratedFromV1 = false;
const listeners = new Set<() => void>();

export async function loadState(): Promise<void> {
  try {
    const raw = await get<string>(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = importBackup(JSON.stringify({ kind: 'chino-hsk1-backup', state: parsed }));
      if (parsed.version === 1) { migratedFromV1 = true; await set(KEY, JSON.stringify(state)); }
    }
  } catch (e) {
    console.error('No se pudo leer el progreso', e);
  }
  loaded = true;
  if (navigator.storage?.persist) navigator.storage.persist().catch(() => {});
  emit();
}

export function getState(): AppState { return state; }
export function isLoaded() { return loaded; }

let saving: Promise<void> = Promise.resolve();
export function update(fn: (s: AppState) => AppState | void): void {
  const draft = structuredClone(state);
  state = fn(draft) ?? draft;
  emit();
  const snapshot = JSON.stringify(state);
  saving = saving.then(() => set(KEY, snapshot)).catch((e) => console.error('No se pudo guardar', e));
}
export function replaceState(s: AppState) { update(() => s); }
export async function resetAll() {
  state = emptyState();
  await del(KEY);
  emit();
}
export const flush = () => saving;

function emit() { listeners.forEach((l) => l()); }

export function useAppState(): AppState {
  const [, force] = useState(0);
  useEffect(() => {
    const l = () => force((n) => n + 1);
    listeners.add(l);
    return () => { listeners.delete(l); };
  }, []);
  return state;
}

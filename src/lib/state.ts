// App state model and JSON backup (pure, unit-tested).
import type { CardType, Word } from './types';
import type { CardRec } from './srs';

export interface Settings {
  courseId: string;
  newPerDay: number;
  dailyGoal: number; // reviews per day
  types: CardType[];
  rate: number; // normal speech rate
  showPinyinFront: boolean;
  academyUrl: string; // "Enlace a mi academia" (empty by default)
}
export interface DayStat { reviews: number; correct: number; newWords: number }
export interface AppState {
  version: 1;
  settings: Settings;
  cards: Record<string, CardRec>;
  days: Record<string, DayStat>;
  classWords: Word[];
  chars: Record<string, { quizzes: number; mistakes: number; last: string }>;
  tones: { right: number; total: number };
  speech: { right: number; total: number };
}

export const DEFAULT_SETTINGS: Settings = {
  courseId: 'hsk20-1',
  newPerDay: 10,
  dailyGoal: 30,
  types: ['hz2es', 'es2hz', 'audio2es'],
  rate: 0.9,
  showPinyinFront: false,
  academyUrl: '',
};

export function emptyState(): AppState {
  return {
    version: 1, settings: { ...DEFAULT_SETTINGS }, cards: {}, days: {}, classWords: [], chars: {},
    tones: { right: 0, total: 0 }, speech: { right: 0, total: 0 },
  };
}

export const BACKUP_KIND = 'chino-hsk1-backup';

export function exportBackup(s: AppState, now = new Date()): string {
  return JSON.stringify({ kind: BACKUP_KIND, exportedAt: now.toISOString(), state: s }, null, 1);
}

const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/** Parses and validates a backup file. Throws an Error with a Spanish message if invalid. */
export function importBackup(text: string): AppState {
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new Error('El archivo no es un JSON válido.'); }
  if (!isObj(data) || data.kind !== BACKUP_KIND || !isObj(data.state)) throw new Error('El archivo no es una copia de seguridad de Chino HSK1.');
  const st = data.state;
  if (st.version !== 1) throw new Error('Versión de copia de seguridad no compatible.');
  if (!isObj(st.cards) || !isObj(st.days) || !Array.isArray(st.classWords)) throw new Error('La copia de seguridad está incompleta.');
  for (const [id, c] of Object.entries(st.cards)) {
    if (!isObj(c) || typeof c.due !== 'string' || isNaN(Date.parse(c.due)) || typeof c.wordId !== 'string' || c.id !== id)
      throw new Error('Hay una tarjeta dañada en la copia: ' + id);
  }
  for (const w of st.classWords) {
    if (!isObj(w) || typeof w.hanzi !== 'string' || !Array.isArray(w.pinyin) || typeof w.es !== 'string')
      throw new Error('Hay una palabra de clase dañada en la copia.');
  }
  const base = emptyState();
  return {
    ...base,
    ...(st as unknown as AppState),
    settings: { ...base.settings, ...(isObj(st.settings) ? (st.settings as Partial<Settings>) : {}) },
    chars: isObj(st.chars) ? (st.chars as AppState['chars']) : {},
    tones: isObj(st.tones) ? (st.tones as AppState['tones']) : base.tones,
    speech: isObj(st.speech) ? (st.speech as AppState['speech']) : base.speech,
  };
}

/** Consecutive study days ending today (or yesterday if today has no reviews yet). */
export function streak(days: Record<string, DayStat>, today: string, addDays: (k: string, n: number) => string): number {
  let k = days[today]?.reviews ? today : addDays(today, -1);
  let n = 0;
  while (days[k]?.reviews) { n++; k = addDays(k, -1); }
  return n;
}

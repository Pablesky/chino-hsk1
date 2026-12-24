// App state (v2: guided course) and JSON backup. Pure functions, unit-tested.
import type { Word } from './types';
import type { CardRec } from './srs';

export type PinyinMode = 'siempre' | 'nuevas' | 'nunca';
export interface Settings {
  pinyin: PinyinMode;
  dailyXp: number;
  rate: number;
  sound: boolean;
  vibrate: boolean;
  academyUrl: string; // "Enlace a mi academia" (empty by default)
}
export interface DayStat { xp: number; lessons: number; correct: number; total: number; ms: number }
export interface LessonRec { times: number; best: number; xp: number; last: string }
export interface AppState {
  version: 2;
  settings: Settings;
  onboarded: boolean;
  /** Units before this one were skipped with the placement question (their lessons stay open). */
  startUnit: number;
  lessons: Record<string, LessonRec>;
  /** Spaced repetition per word, driven by exercise results. */
  words: Record<string, CardRec>;
  days: Record<string, DayStat>;
  classWords: Word[];
  chars: Record<string, { quizzes: number; mistakes: number; last: string }>;
  tones: { right: number; total: number };
  speech: { right: number; total: number };
  coach: Record<string, boolean>;
  speakOffUntil: number;
}

export const DEFAULT_SETTINGS: Settings = { pinyin: 'nuevas', dailyXp: 30, rate: 0.9, sound: true, vibrate: true, academyUrl: '' };

export function emptyState(): AppState {
  return {
    version: 2, settings: { ...DEFAULT_SETTINGS }, onboarded: false, startUnit: 0, lessons: {}, words: {}, days: {},
    classWords: [], chars: {}, tones: { right: 0, total: 0 }, speech: { right: 0, total: 0 }, coach: {}, speakOffUntil: 0,
  };
}

export const BACKUP_KIND = 'chino-hsk1-backup';
export function exportBackup(s: AppState, now = new Date()): string {
  return JSON.stringify({ kind: BACKUP_KIND, exportedAt: now.toISOString(), state: s }, null, 1);
}
const isObj = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);

/**
 * v1 (self-graded flashcards) → v2. The flashcard schedule and its daily stats do not map onto the
 * guided course, so v2 starts the course fresh but keeps class words, written characters, tone and
 * speech stats, the voice speed and the academy link.
 */
export function migrateV1(st: Record<string, unknown>): AppState {
  const base = emptyState();
  const s1 = isObj(st.settings) ? st.settings : {};
  return {
    ...base,
    settings: { ...base.settings, rate: typeof s1.rate === 'number' ? s1.rate : base.settings.rate, academyUrl: typeof s1.academyUrl === 'string' ? s1.academyUrl : '' },
    classWords: Array.isArray(st.classWords) ? (st.classWords as Word[]) : [],
    chars: isObj(st.chars) ? (st.chars as AppState['chars']) : {},
    tones: isObj(st.tones) ? (st.tones as AppState['tones']) : base.tones,
    speech: isObj(st.speech) ? (st.speech as AppState['speech']) : base.speech,
  };
}

/** Parses and validates a backup file (v1 or v2). Throws an Error with a Spanish message if invalid. */
export function importBackup(text: string): AppState {
  let data: unknown;
  try { data = JSON.parse(text); } catch { throw new Error('El archivo no es un JSON válido.'); }
  if (!isObj(data) || data.kind !== BACKUP_KIND || !isObj(data.state)) throw new Error('El archivo no es una copia de seguridad de Chino HSK1.');
  const st = data.state;
  if (st.version === 1) return migrateV1(st);
  if (st.version !== 2) throw new Error('Versión de copia de seguridad no compatible.');
  if (!isObj(st.words) || !isObj(st.days) || !isObj(st.lessons) || !Array.isArray(st.classWords)) throw new Error('La copia de seguridad está incompleta.');
  for (const [id, c] of Object.entries(st.words)) {
    if (!isObj(c) || typeof c.due !== 'string' || isNaN(Date.parse(c.due)) || c.wordId !== id) throw new Error('Hay una palabra dañada en la copia: ' + id);
  }
  for (const w of st.classWords) {
    if (!isObj(w) || typeof w.hanzi !== 'string' || !Array.isArray(w.pinyin) || typeof w.es !== 'string') throw new Error('Hay una palabra de clase dañada en la copia.');
  }
  const base = emptyState();
  return {
    ...base,
    ...(st as unknown as AppState),
    settings: { ...base.settings, ...(isObj(st.settings) ? (st.settings as Partial<Settings>) : {}) },
    coach: isObj(st.coach) ? (st.coach as AppState['coach']) : {},
    chars: isObj(st.chars) ? (st.chars as AppState['chars']) : {},
    tones: isObj(st.tones) ? (st.tones as AppState['tones']) : base.tones,
    speech: isObj(st.speech) ? (st.speech as AppState['speech']) : base.speech,
  };
}

/** Consecutive days with XP, ending today (or yesterday if today is still empty). */
export function streak(days: Record<string, { xp?: number; reviews?: number }>, today: string, addDays: (k: string, n: number) => string): number {
  const active = (k: string) => (days[k]?.xp ?? days[k]?.reviews ?? 0) > 0;
  let k = active(today) ? today : addDays(today, -1);
  let n = 0;
  while (active(k)) { n++; k = addDays(k, -1); }
  return n;
}

/** XP for a finished lesson: 10 for finishing, +1 per 2 first-try correct answers, +5 if perfect. */
export function lessonXp(firstTryCorrect: number, graded: number): number {
  return 10 + Math.floor(firstTryCorrect / 2) + (graded > 0 && firstTryCorrect === graded ? 5 : 0);
}

// Course progress: lesson states on the path, recording answers into spaced repetition, XP.
import { allLessons, lessonsOf, ALL_UNIT_IDS, UNITS } from './engine';
import type { Answer, LessonDef } from './types';
import { newCard, review, isLearned } from '../lib/srs';
import { dayKey, addDays } from '../lib/date';
import { lessonXp, streak, type AppState } from '../lib/state';

/** Units that have content (built). Units beyond are shown as "próximamente". */
export const BUILT_UNITS = new Set(ALL_UNIT_IDS);

export type LessonStatus = 'done' | 'current' | 'open' | 'locked';

/** The next lesson to do: first lesson not done, starting at the placement unit. */
export function currentLesson(s: AppState): LessonDef | undefined {
  return allLessons().find((l) => l.unit >= s.startUnit && !s.lessons[l.id]);
}
export function lessonStatus(s: AppState, l: LessonDef): LessonStatus {
  if (s.lessons[l.id]) return 'done';
  const cur = currentLesson(s);
  if (cur?.id === l.id) return 'current';
  if (l.unit < s.startUnit) return 'open';
  return 'locked';
}
export function unitDone(s: AppState, unitId: number) {
  return lessonsOf(unitId).every((l) => s.lessons[l.id]);
}

/** Words the learner has met (introduced in a lesson, placement or review). */
export function knownWords(s: AppState): string[] {
  return Object.keys(s.words);
}

/**
 * Records one exercise result into spaced repetition (first attempt only).
 * New words get a card; a correct answer counts as "Good", a mistake as "Again".
 */
export function recordAnswer(s: AppState, a: Answer, now = new Date()): void {
  if (a.skipped) return;
  for (const w of a.words) {
    const card = s.words[w] ?? newCard(w, 'hz2es', now);
    s.words[w] = review(card, a.correct ? 'good' : 'again', now);
  }
}
/** Introduces words (new-word cards) without grading them. */
export function introduce(s: AppState, words: string[], now = new Date()): void {
  for (const w of words) if (!s.words[w]) s.words[w] = newCard(w, 'hz2es', now);
}

export interface LessonResult { lessonId?: string; firstTryCorrect: number; graded: number; ms: number; newWords: string[] }
export function finishLesson(s: AppState, r: LessonResult, now = new Date()): number {
  const xp = lessonXp(r.firstTryCorrect, r.graded);
  const k = dayKey(now);
  const d = (s.days[k] ??= { xp: 0, lessons: 0, correct: 0, total: 0, ms: 0 });
  d.xp += xp; d.lessons++; d.correct += r.firstTryCorrect; d.total += r.graded; d.ms += r.ms;
  if (r.lessonId) {
    const prev = s.lessons[r.lessonId];
    const acc = r.graded ? Math.round((r.firstTryCorrect / r.graded) * 100) : 100;
    s.lessons[r.lessonId] = { times: (prev?.times ?? 0) + 1, best: Math.max(prev?.best ?? 0, acc), xp: (prev?.xp ?? 0) + xp, last: k };
  }
  return xp;
}

/** Placement: skip to a unit of the book; words of earlier units enter spaced repetition as already seen. */
export function placeAt(s: AppState, unitId: number, now = new Date()): void {
  s.startUnit = unitId;
  for (const u of UNITS) if (u.id < unitId) for (const w of u.words) if (!s.words[w]) s.words[w] = review(newCard(w, 'hz2es', now), 'good', now);
}

export const todayXp = (s: AppState) => s.days[dayKey()]?.xp ?? 0;
export const currentStreak = (s: AppState) => streak(s.days, dayKey(), addDays);
export const learnedWords = (s: AppState) => Object.keys(s.words).filter((w) => isLearned({ [`${w}::hz2es`]: s.words[w] }, w));
export const dueCount = (s: AppState, now = new Date()) => Object.values(s.words).filter((c) => new Date(c.due) <= now).length;

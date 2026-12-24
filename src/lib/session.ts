// Glue between app state and the scheduler: which words are active, today's counts.
import { courseById } from './data';
import { addDays, dayKey } from './date';
import { buildQueue, isLearned, type Queue } from './srs';
import { streak, type AppState } from './state';

export function activeWordIds(s: AppState): string[] {
  return [...courseById(s.settings.courseId).wordIds, ...s.classWords.map((w) => w.id)];
}
export function today(s: AppState) {
  return s.days[dayKey()] ?? { reviews: 0, correct: 0, newWords: 0 };
}
export function queueFor(s: AppState, now = new Date()): Queue {
  return buildQueue({
    wordIds: activeWordIds(s), cards: s.cards, types: s.settings.types,
    newPerDay: s.settings.newPerDay, newToday: today(s).newWords, now,
  });
}
export function learnedCount(s: AppState, ids = activeWordIds(s)) {
  return ids.filter((id) => isLearned(s.cards, id)).length;
}
export function seenCount(s: AppState, ids = activeWordIds(s)) {
  const set = new Set(Object.values(s.cards).map((c) => c.wordId));
  return ids.filter((id) => set.has(id)).length;
}
export const currentStreak = (s: AppState) => streak(s.days, dayKey(), addDays);

import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { emptyState, exportBackup, importBackup, DEFAULT_SETTINGS, lessonXp, streak } from '../src/lib/state';
import { newCard, review } from '../src/lib/srs';
import { finishLesson, recordAnswer, introduce, placeAt, currentLesson, lessonStatus } from '../src/course/progress';
import { lessonsOf } from '../src/course/engine';
import { addDays } from '../src/lib/date';

const T = new Date('2026-12-24T10:00:00Z');
function sample() {
  const s = emptyState();
  s.onboarded = true;
  s.words['爱'] = review(newCard('爱', 'hz2es', T), 'good', T);
  s.days['2026-12-24'] = { xp: 27, lessons: 2, correct: 20, total: 24, ms: 400000 };
  s.lessons['u1-l0'] = { times: 1, best: 90, xp: 14, last: '2026-12-24' };
  s.classWords.push({ id: 'c-1', hanzi: '书法', pinyin: ['shū', 'fǎ'], pos: '', topic: 'clase', es: 'caligrafía', tag: 'Clase 24/12/2026', custom: true });
  s.settings.pinyin = 'siempre';
  s.settings.academyUrl = 'https://example.org/campus';
  s.coach.choose = true;
  return s;
}

describe('backup export / import (v2)', () => {
  it('round-trips the whole state', () => {
    const s = sample();
    const text = exportBackup(s, T);
    expect(JSON.parse(text).kind).toBe('chino-hsk1-backup');
    expect(importBackup(text)).toEqual(s);
  });
  it('rejects files that are not backups or are damaged', () => {
    expect(() => importBackup('no es json')).toThrow(/JSON válido/);
    expect(() => importBackup('{"hola":1}')).toThrow(/no es una copia/);
    expect(() => importBackup(JSON.stringify({ kind: 'chino-hsk1-backup', state: { version: 7 } }))).toThrow(/Versión/);
    const bad = JSON.parse(exportBackup(sample()));
    bad.state.words['爱'].due = 'mañana';
    expect(() => importBackup(JSON.stringify(bad))).toThrow(/dañada/);
  });
  it('fills settings added later with defaults', () => {
    const s = JSON.parse(exportBackup(sample()));
    delete s.state.settings.dailyXp;
    expect(importBackup(JSON.stringify(s)).settings.dailyXp).toBe(DEFAULT_SETTINGS.dailyXp);
  });
  it('migrates a v1 (flashcard) backup: keeps class words, characters, voice speed and academy link; course starts fresh', () => {
    const v1 = {
      version: 1, settings: { courseId: 'hsk20-1', rate: 0.75, academyUrl: 'https://example.org' },
      cards: { '爱::hz2es': { id: '爱::hz2es' } }, days: { '2026-12-20': { reviews: 9, correct: 8, newWords: 3 } },
      classWords: [{ id: 'c-9', hanzi: '书法', pinyin: ['shū', 'fǎ'], pos: '', topic: 'clase', es: 'caligrafía' }],
      chars: { 你: { quizzes: 2, mistakes: 1, last: '2026-12-20' } }, tones: { right: 3, total: 4 }, speech: { right: 1, total: 2 },
    };
    const s = importBackup(JSON.stringify({ kind: 'chino-hsk1-backup', state: v1 }));
    expect(s.version).toBe(2);
    expect(s.settings.rate).toBe(0.75);
    expect(s.settings.academyUrl).toBe('https://example.org');
    expect(s.classWords).toHaveLength(1);
    expect(s.chars['你'].quizzes).toBe(2);
    expect(s.words).toEqual({});
    expect(s.days).toEqual({});
    expect(s.onboarded).toBe(false);
  });
  it('persists to IndexedDB and loads back', async () => {
    const store = await import('../src/lib/store');
    store.update((st) => { st.settings.dailyXp = 50; st.onboarded = true; });
    await store.flush();
    await store.loadState();
    expect(store.getState().settings.dailyXp).toBe(50);
    await store.resetAll();
    await store.loadState();
    expect(store.getState()).toEqual(emptyState());
  });
  it('the academy link is empty by default', () => {
    expect(emptyState().settings.academyUrl).toBe('');
  });
});

describe('progress, XP and implicit spaced repetition', () => {
  it('XP: 10 for finishing, +1 per two first-try correct answers, +5 if perfect', () => {
    expect(lessonXp(0, 10)).toBe(10);
    expect(lessonXp(9, 10)).toBe(14);
    expect(lessonXp(10, 10)).toBe(20);
  });
  it('a correct answer schedules the word later; a mistake brings it back soon', () => {
    const s = emptyState();
    introduce(s, ['你', '好'], T);
    recordAnswer(s, { key: 'a', correct: true, words: ['你'] }, T);
    recordAnswer(s, { key: 'b', correct: false, words: ['好'] }, T);
    expect(new Date(s.words['你'].due).getTime()).toBeGreaterThan(new Date(s.words['好'].due).getTime());
    expect(s.words['好'].lapses + s.words['好'].reps).toBeGreaterThan(0);
    recordAnswer(s, { key: 'c', correct: false, skipped: true, words: ['你'] }, T);
    expect(s.words['你'].reps).toBe(1);
  });
  it('finishing lessons adds XP, unlocks the next lesson and builds a streak', () => {
    const s = emptyState();
    const [first, second] = lessonsOf(0);
    expect(currentLesson(s)!.id).toBe(first.id);
    expect(lessonStatus(s, second)).toBe('locked');
    const xp = finishLesson(s, { lessonId: first.id, firstTryCorrect: 8, graded: 8, ms: 120000, newWords: [] }, T);
    expect(xp).toBe(19);
    expect(lessonStatus(s, first)).toBe('done');
    expect(lessonStatus(s, second)).toBe('current');
    expect(streak(s.days, '2026-12-24', addDays)).toBe(1);
  });
  it('placement opens earlier units and puts their words into review', () => {
    const s = emptyState();
    placeAt(s, 5, T);
    expect(currentLesson(s)!.id).toBe('u5-l0');
    expect(lessonStatus(s, lessonsOf(3)[0])).toBe('open');
    expect(Object.keys(s.words)).toContain('什么');
    expect(Object.keys(s.words)).not.toContain('岁');
  });
});

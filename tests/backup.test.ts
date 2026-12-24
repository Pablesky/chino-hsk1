import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { emptyState, exportBackup, importBackup, DEFAULT_SETTINGS } from '../src/lib/state';
import { newCard, review } from '../src/lib/srs';

function sample() {
  const s = emptyState();
  const c = review(newCard('爱', 'hz2es', new Date('2026-12-24T10:00:00Z')), 'good', new Date('2026-12-24T10:00:00Z'));
  s.cards[c.id] = c;
  s.days['2026-12-24'] = { reviews: 12, correct: 10, newWords: 5 };
  s.classWords.push({ id: 'c-1', hanzi: '书法', pinyin: ['shū', 'fǎ'], pos: '', topic: 'clase', es: 'caligrafía', tag: 'Clase 24/12/2026', custom: true });
  s.settings.courseId = 'hsk30-2025-1';
  s.settings.academyUrl = 'https://example.org/campus';
  s.chars['爱'] = { quizzes: 2, mistakes: 1, last: '2026-12-24' };
  s.tones = { right: 7, total: 9 };
  return s;
}

describe('backup export / import', () => {
  it('round-trips the whole state', () => {
    const s = sample();
    const text = exportBackup(s, new Date('2026-12-24T12:00:00Z'));
    const parsed = JSON.parse(text);
    expect(parsed.kind).toBe('chino-hsk1-backup');
    expect(parsed.exportedAt).toBe('2026-12-24T12:00:00.000Z');
    expect(importBackup(text)).toEqual(s);
  });

  it('rejects files that are not backups', () => {
    expect(() => importBackup('no es json')).toThrow(/JSON válido/);
    expect(() => importBackup('{"hola":1}')).toThrow(/no es una copia/);
    expect(() => importBackup(JSON.stringify({ kind: 'chino-hsk1-backup', state: { version: 2 } }))).toThrow(/Versión/);
  });

  it('rejects damaged cards and class words', () => {
    const s = sample();
    const bad = JSON.parse(exportBackup(s));
    bad.state.cards['爱::hz2es'].due = 'mañana';
    expect(() => importBackup(JSON.stringify(bad))).toThrow(/tarjeta dañada/);
    const bad2 = JSON.parse(exportBackup(s));
    bad2.state.classWords[0].pinyin = 'shū fǎ';
    expect(() => importBackup(JSON.stringify(bad2))).toThrow(/palabra de clase/);
  });

  it('fills settings added in newer versions with defaults', () => {
    const s = sample() as unknown as Record<string, unknown>;
    const settings = { ...(s.settings as object) } as Record<string, unknown>;
    delete settings.academyUrl;
    delete settings.rate;
    const text = JSON.stringify({ kind: 'chino-hsk1-backup', state: { ...s, settings, tones: undefined } });
    const out = importBackup(text);
    expect(out.settings.rate).toBe(DEFAULT_SETTINGS.rate);
    expect(out.settings.academyUrl).toBe('');
    expect(out.settings.courseId).toBe('hsk30-2025-1');
    expect(out.tones).toEqual({ right: 0, total: 0 });
  });

  it('persists to IndexedDB and loads back', async () => {
    const store = await import('../src/lib/store');
    store.update((st) => { st.days['2026-12-24'] = { reviews: 3, correct: 2, newWords: 1 }; st.settings.newPerDay = 15; });
    await store.flush();
    store.replaceState(emptyState());
    await store.flush();
    store.update((st) => { st.settings.newPerDay = 7; });
    await store.flush();
    await store.loadState();
    expect(store.getState().settings.newPerDay).toBe(7);
    await store.resetAll();
    await store.loadState();
    expect(store.getState()).toEqual(emptyState());
  });

  it('the default academy link is empty (set by the user on the phone)', () => {
    expect(emptyState().settings.academyUrl).toBe('');
  });
});

import { describe, expect, it } from 'vitest';
import { buildQueue, cardId, formatInterval, isDue, isLearned, newCard, review, previewIntervals, type CardRec } from '../src/lib/srs';
import { addDays, dayKey, endOfStudyDay } from '../src/lib/date';
import { streak } from '../src/lib/state';

const T0 = new Date('2026-12-24T10:00:00');
const minutes = (a: string, b: Date) => (new Date(a).getTime() - b.getTime()) / 60000;

describe('FSRS scheduling', () => {
  it('a new card is due immediately', () => {
    const c = newCard('爱', 'hz2es', T0);
    expect(c.id).toBe('爱::hz2es');
    expect(c.reps).toBe(0);
    expect(isDue(c, T0)).toBe(true);
    expect(c.introduced).toBe('2026-12-24');
  });

  it('"Otra vez" brings the card back within minutes, "Fácil" pushes it days away', () => {
    const c = newCard('爱', 'hz2es', T0);
    const again = review(c, 'again', T0);
    const easy = review(c, 'easy', T0);
    expect(minutes(again.due, T0)).toBeLessThanOrEqual(10);
    expect(minutes(easy.due, T0)).toBeGreaterThan(24 * 60);
    expect(again.reps).toBe(1);
    expect(again.last_review).toBe(T0.toISOString());
  });

  it('grades are ordered: again ≤ hard ≤ good ≤ easy', () => {
    let c: CardRec = newCard('好', 'es2hz', T0);
    c = review(c, 'good', T0);
    const t1 = new Date(c.due);
    c = review(c, 'good', t1);
    const t2 = new Date(c.due);
    const due = (['again', 'hard', 'good', 'easy'] as const).map((g) => new Date(review(c, g, t2).due).getTime());
    for (let i = 1; i < due.length; i++) expect(due[i]).toBeGreaterThanOrEqual(due[i - 1]);
    const p = previewIntervals(c, t2);
    expect(Object.keys(p)).toEqual(['again', 'hard', 'good', 'easy']);
  });

  it('repeated success grows the interval and the word becomes learned', () => {
    let c = newCard('茶', 'hz2es', T0);
    let now = T0;
    let last = 0;
    for (let i = 0; i < 6; i++) {
      c = review(c, 'good', now);
      const next = new Date(c.due);
      const gap = next.getTime() - now.getTime();
      if (i > 1) expect(gap).toBeGreaterThanOrEqual(last);
      last = gap;
      now = next;
    }
    expect(isLearned({ [c.id]: c }, '茶')).toBe(true);
    expect(isLearned({}, '茶')).toBe(false);
  });

  it('a lapse counts and resets to relearning', () => {
    let c = newCard('水', 'hz2es', T0);
    c = review(c, 'easy', T0);
    const later = new Date(c.due);
    c = review(c, 'again', later);
    expect(c.lapses).toBe(1);
    expect(minutes(c.due, later)).toBeLessThan(60);
  });
});

describe('daily queue', () => {
  const ids = ['一', '二', '三', '四', '五'];
  it('limits new words per day and skips words already started', () => {
    const cards = { [cardId('一', 'hz2es')]: newCard('一', 'hz2es', T0) };
    const q = buildQueue({ wordIds: ids, cards, types: ['hz2es'], newPerDay: 2, newToday: 0, now: T0 });
    expect(q.newWordIds).toEqual(['二', '三']);
    expect(q.due.map((c) => c.wordId)).toEqual(['一']);
  });
  it('adds the missing card types of words already started, without using new-word slots', () => {
    const c = review(newCard('一', 'hz2es', T0), 'good', T0);
    const q = buildQueue({ wordIds: ids, cards: { [c.id]: c }, types: ['hz2es', 'es2hz', 'audio2es'], newPerDay: 1, newToday: 0, now: T0 });
    expect(q.missing).toEqual([{ wordId: '一', type: 'es2hz' }, { wordId: '一', type: 'audio2es' }]);
    expect(q.newWordIds).toEqual(['二']);
  });
  it('subtracts words already introduced today', () => {
    const q = buildQueue({ wordIds: ids, cards: {}, types: ['hz2es'], newPerDay: 3, newToday: 2, now: T0 });
    expect(q.newWordIds).toEqual(['一']);
    expect(buildQueue({ wordIds: ids, cards: {}, types: ['hz2es'], newPerDay: 3, newToday: 5, now: T0 }).newWordIds).toEqual([]);
  });
  it('only counts due cards of the active course and enabled card types, oldest first', () => {
    const a = { ...newCard('一', 'hz2es', T0), due: '2026-12-20T10:00:00.000Z' };
    const b = { ...newCard('二', 'hz2es', T0), due: '2026-12-22T10:00:00.000Z' };
    const c = { ...newCard('二', 'audio2es', T0), due: '2026-12-21T10:00:00.000Z' };
    const future = { ...newCard('三', 'hz2es', T0), due: '2027-01-10T10:00:00.000Z' };
    const other = { ...newCard('猫', 'hz2es', T0), due: '2026-12-01T10:00:00.000Z' };
    const cards = Object.fromEntries([a, b, c, future, other].map((x) => [x.id, x]));
    const q = buildQueue({ wordIds: ids, cards, types: ['hz2es'], newPerDay: 0, newToday: 0, now: T0 });
    expect(q.due.map((x) => x.id)).toEqual([a.id, b.id]);
    const q2 = buildQueue({ wordIds: ids, cards, types: ['hz2es', 'audio2es'], newPerDay: 0, newToday: 0, now: T0 });
    expect(q2.due.map((x) => x.id)).toEqual([a.id, c.id, b.id]);
  });
  it('a card due later today (before 04:00 tomorrow) counts as due today', () => {
    const c = { ...newCard('一', 'hz2es', T0), due: new Date('2026-12-24T23:30:00').toISOString() };
    expect(isDue(c, T0)).toBe(true);
    const d = { ...c, due: new Date('2026-12-25T05:00:00').toISOString() };
    expect(isDue(d, T0)).toBe(false);
    expect(endOfStudyDay(T0).toISOString()).toBe(new Date('2026-12-25T04:00:00').toISOString());
  });
});

describe('dates and streaks', () => {
  it('the study day starts at 04:00', () => {
    expect(dayKey(new Date('2026-12-24T03:59:00'))).toBe('2026-12-23');
    expect(dayKey(new Date('2026-12-24T04:00:00'))).toBe('2026-12-24');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('counts consecutive days, allowing today to be still empty', () => {
    const d = (n: number) => ({ reviews: n, correct: n, newWords: 0 });
    const days = { '2026-12-21': d(5), '2026-12-22': d(3), '2026-12-23': d(1) };
    expect(streak(days, '2026-12-24', addDays)).toBe(3);
    expect(streak({ ...days, '2026-12-24': d(2) }, '2026-12-24', addDays)).toBe(4);
    expect(streak({ '2026-12-20': d(1) }, '2026-12-24', addDays)).toBe(0);
  });
  it('formats intervals in Spanish', () => {
    expect(formatInterval(60_000)).toBe('1 min');
    expect(formatInterval(3 * 3600_000)).toBe('3 h');
    expect(formatInterval(4 * 86400_000)).toBe('4 d');
    expect(formatInterval(90 * 86400_000)).toBe('3 meses');
  });
});

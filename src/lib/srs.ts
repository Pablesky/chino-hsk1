// Spaced repetition with FSRS (ts-fsrs). Pure functions so they can be unit-tested.
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs';
import type { CardType } from './types';
import { dayKey, endOfStudyDay } from './date';

export const CARD_TYPES: CardType[] = ['hz2es', 'es2hz', 'audio2es'];
export const CARD_TYPE_LABEL: Record<CardType, string> = {
  hz2es: 'Hanzi → significado',
  es2hz: 'Significado → hanzi',
  audio2es: 'Audio → significado',
};
export type GradeName = 'again' | 'hard' | 'good' | 'easy';
export const GRADES: { name: GradeName; label: string; rating: Grade }[] = [
  { name: 'again', label: 'Otra vez', rating: Rating.Again as Grade },
  { name: 'hard', label: 'Difícil', rating: Rating.Hard as Grade },
  { name: 'good', label: 'Bien', rating: Rating.Good as Grade },
  { name: 'easy', label: 'Fácil', rating: Rating.Easy as Grade },
];

/** Card as stored (dates as ISO strings, JSON-friendly). */
export interface CardRec {
  id: string; // `${wordId}::${type}`
  wordId: string;
  type: CardType;
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review?: string;
  introduced: string; // day key
}

const scheduler = fsrs(generatorParameters({ enable_fuzz: true, enable_short_term: true, request_retention: 0.9 }));

export const cardId = (wordId: string, type: CardType) => `${wordId}::${type}`;

export function newCard(wordId: string, type: CardType, now = new Date()): CardRec {
  const c = createEmptyCard(now);
  return { ...toRec(c), id: cardId(wordId, type), wordId, type, introduced: dayKey(now) };
}

function toRec(c: Card) {
  return {
    due: c.due.toISOString(), stability: c.stability, difficulty: c.difficulty, elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days, learning_steps: c.learning_steps, reps: c.reps, lapses: c.lapses,
    state: c.state, last_review: c.last_review ? c.last_review.toISOString() : undefined,
  };
}
function fromRec(r: CardRec): Card {
  return {
    due: new Date(r.due), stability: r.stability, difficulty: r.difficulty, elapsed_days: r.elapsed_days,
    scheduled_days: r.scheduled_days, learning_steps: r.learning_steps, reps: r.reps, lapses: r.lapses,
    state: r.state as State, last_review: r.last_review ? new Date(r.last_review) : undefined,
  };
}

export function review(rec: CardRec, grade: GradeName, now = new Date()): CardRec {
  const g = GRADES.find((x) => x.name === grade)!.rating;
  const { card } = scheduler.next(fromRec(rec), now, g);
  return { ...rec, ...toRec(card) };
}

/** Human-readable interval preview for each grade ("10 min", "3 d"). */
export function previewIntervals(rec: CardRec, now = new Date()): Record<GradeName, string> {
  const p = scheduler.repeat(fromRec(rec), now);
  const out = {} as Record<GradeName, string>;
  for (const g of GRADES) out[g.name] = formatInterval(p[g.rating].card.due.getTime() - now.getTime());
  return out;
}
export function formatInterval(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60000));
  if (min < 60) return `${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h`;
  const d = Math.round(h / 24);
  if (d < 31) return `${d} d`;
  const mo = Math.round(d / 30);
  return mo < 12 ? `${mo} mes${mo > 1 ? 'es' : ''}` : `${(d / 365).toFixed(1)} años`;
}

export const isDue = (r: CardRec, now = new Date()) => new Date(r.due) <= endOfStudyDay(now);
/** Due right now (learning steps are minutes apart, so within the session only those already due). */
export const isDueNow = (r: CardRec, now = new Date()) => new Date(r.due) <= now;

/** A word counts as learned when its hanzi→meaning card has graduated to review with ≥ 7 days of stability. */
export function isLearned(cards: Record<string, CardRec>, wordId: string): boolean {
  const c = cards[cardId(wordId, 'hz2es')];
  return !!c && c.state === State.Review && c.stability >= 7;
}

export interface QueueInput {
  wordIds: string[]; // words in the active course (+ class words), in teaching order
  cards: Record<string, CardRec>;
  types: CardType[];
  newPerDay: number;
  newToday: number; // new words already introduced today
  now?: Date;
}
export interface Queue {
  due: CardRec[];
  newWordIds: string[];
  /** Missing card types of words already started (e.g. session interrupted, or a card type enabled later). */
  missing: { wordId: string; type: CardType }[];
}

/** Cards due today (most overdue first) and the next new words allowed today. */
export function buildQueue({ wordIds, cards, types, newPerDay, newToday, now = new Date() }: QueueInput): Queue {
  const inCourse = new Set(wordIds);
  const due = Object.values(cards)
    .filter((c) => inCourse.has(c.wordId) && types.includes(c.type) && isDue(c, now))
    .sort((a, b) => a.due.localeCompare(b.due));
  const slots = Math.max(0, newPerDay - newToday);
  const newWordIds: string[] = [];
  const missing: Queue['missing'] = [];
  const missingCap = Math.max(10, newPerDay * 2);
  for (const id of wordIds) {
    const started = CARD_TYPES.some((t) => cards[cardId(id, t)]);
    if (!started) {
      if (newWordIds.length < slots) newWordIds.push(id);
    } else if (missing.length < missingCap) {
      for (const t of types) if (!cards[cardId(id, t)] && missing.length < missingCap) missing.push({ wordId: id, type: t });
    }
  }
  return { due, newWordIds, missing };
}

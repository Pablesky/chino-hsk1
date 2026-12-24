import { describe, expect, it } from 'vitest';
import { allLessons, buildLesson, lessonsOf, knownBefore, UNITS, NAMES, buildPractice, reviewWords, normEs, esTiles } from '../src/course/engine';
import { checkBuild, grade } from '../src/course/grade';
import type { Exercise } from '../src/course/types';
import old from '../data/source/hsk1-old.json';

const han = (t: { t: string; py?: string[] }) => !!t.py;

describe('course content', () => {
  it('every HSK1 word (150) is taught in exactly one unit', () => {
    const taught = UNITS.flatMap((u) => u.words);
    for (const w of old as { simplified: string }[]) expect(taught, w.simplified).toContain(w.simplified);
    expect(new Set(taught).size).toBe(taught.length);
  });
  it('has 15 book units plus unit 0, each with 2-6 characters, grammar, sentences and a dialogue', () => {
    expect(UNITS.map((u) => u.id)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]);
    for (const u of UNITS) {
      expect(u.chars.length).toBeGreaterThanOrEqual(2);
      expect(u.chars.length).toBeLessThanOrEqual(6);
      expect(u.grammar.length).toBeGreaterThanOrEqual(1);
      expect(u.grammar.length).toBeLessThanOrEqual(3);
      expect(u.dialogues.length).toBeGreaterThanOrEqual(1);
      expect(u.sentences.length).toBeGreaterThanOrEqual(5);
    }
    expect(lessonsOf(0).length).toBe(4);
  });
  it('sentences, examples, gaps and dialogues only use words taught so far (or names)', () => {
    const known = new Set<string>();
    for (const u of UNITS) {
      u.words.forEach((w) => known.add(w));
      const texts = [...u.sentences, ...u.grammar.flatMap((g) => [...g.examples, ...g.gaps]), ...u.dialogues.flatMap((d) => d.lines)];
      for (const s of texts) for (const t of s.tokens.filter(han)) expect(known.has(t.t) || NAMES.has(t.t), `U${u.id}: ${t.t} en ${'zh' in s ? s.zh : ''}`).toBe(true);
    }
  });
});

describe('lesson engine', () => {
  const lessons = allLessons();
  it('builds every lesson with 8 to 16 exercises', () => {
    expect(lessons.length).toBeGreaterThanOrEqual(15 * 4 + 4);
    for (const l of lessons) {
      const ex = buildLesson(l);
      expect(ex.length, l.id).toBeGreaterThanOrEqual(8);
      expect(ex.length, l.id).toBeLessThanOrEqual(16);
    }
  });
  it('book units have 3 to 5 short lessons plus a unit review', () => {
    for (const u of UNITS) {
      const ls = lessonsOf(u.id);
      expect(ls.at(-1)!.kind).toBe('review');
      expect(ls.length - 1).toBeGreaterThanOrEqual(3);
      expect(ls.length - 1).toBeLessThanOrEqual(5);
    }
  });
  it('is deterministic for the same seed', () => {
    const l = lessons.find((x) => x.id === 'u3-l1')!;
    expect(buildLesson(l).map((e) => e.key)).toEqual(buildLesson(l).map((e) => e.key));
  });
  it('the first lesson of unit 1 contains every exercise type', () => {
    const kinds = new Set(buildLesson(lessons.find((x) => x.id === 'u1-l0')!).map((e) => e.kind));
    for (const k of ['tip', 'new', 'choose', 'listen', 'match', 'build', 'gap', 'tone', 'write', 'speak', 'dialogue']) expect(kinds, k).toContain(k);
  });
  it('word lessons never use words from later lessons', () => {
    for (const l of lessons.filter((x) => x.kind === 'words')) {
      const known = new Set([...knownBefore(l), ...l.words]);
      for (const e of buildLesson(l)) {
        const texts = e.kind === 'build' ? [e.sentence] : e.kind === 'speak' ? [e] : e.kind === 'dialogue' ? e.dialogue.lines : [];
        for (const s of texts) for (const t of s.tokens.filter(han)) expect(known.has(t.t) || NAMES.has(t.t), `${l.id}: ${t.t}`).toBe(true);
        if (e.kind === 'choose' || e.kind === 'listen') for (const o of e.options) expect(known.has(o), `${l.id} opción ${o}`).toBe(true);
      }
    }
  });
  it('a grammar tip is always shown before its gap-fill exercises', () => {
    for (const l of lessons.filter((x) => x.kind === 'words')) {
      const ex = buildLesson(l);
      ex.forEach((e, i) => {
        if (e.kind !== 'gap') return;
        const gid = e.key.split('-').slice(1, -1).join('-');
        expect(ex.slice(0, i).some((x) => x.key === `tip-${gid}`), `${l.id} ${e.key}`).toBe(true);
      });
    }
  });
  it('every exercise has a unique key within its lesson', () => {
    for (const l of lessons) {
      const keys = buildLesson(l).map((e) => e.key);
      expect(new Set(keys).size, l.id).toBe(keys.length);
    }
  });
});

describe('grading', () => {
  const ex = buildLesson(allLessons().find((x) => x.id === 'u7-l2')!).find((e) => e.kind === 'build') as Extract<Exercise, { kind: 'build' }>;
  it('accepts the main answer and every listed alternative for sentence building', () => {
    const s = { id: 't', zh: '我明天去学校。', es: 'Mañana voy a la escuela.', tokens: [], zhAlt: ['明天我去学校。'], esAlt: ['mañana voy al colegio'] };
    const zh = { ...ex, dir: 'es2zh' as const, sentence: s };
    expect(checkBuild(zh, ['我', '明天', '去', '学校'])).toBe(true);
    expect(checkBuild(zh, ['明天', '我', '去', '学校'])).toBe(true);
    expect(checkBuild(zh, ['我', '去', '明天', '学校'])).toBe(false);
    const es = { ...zh, dir: 'zh2es' as const };
    expect(checkBuild(es, esTiles(s.es))).toBe(true);
    expect(checkBuild(es, ['Mañana', 'voy', 'al', 'colegio'])).toBe(true);
    expect(checkBuild(es, ['voy', 'mañana', 'a', 'la'])).toBe(false);
  });
  it('normalises Spanish punctuation, case and notes in parentheses', () => {
    expect(normEs('¡Hola! (de usted)')).toBe('hola');
    expect(esTiles('¿Cómo te llamas?')).toEqual(['cómo', 'te', 'llamas']);
  });
  it('gives the correct answer and a reason for gap-fills', () => {
    const gap = UNITS[2].grammar[2].gaps[0];
    const e = { kind: 'gap', key: 'g', words: [], gap } as Exercise;
    expect(grade(e, '吗').correct).toBe(true);
    const v = grade(e, '什么');
    expect(v.correct).toBe(false);
    expect(v.solution).toBe('你是老师吗？');
    expect(v.why.length).toBeGreaterThan(5);
  });
  it('every gap answer is among its options and every dialogue answer index is valid', () => {
    for (const u of UNITS) {
      for (const g of u.grammar) for (const gap of g.gaps) expect(gap.options).toContain(gap.answer);
      for (const d of u.dialogues) for (const q of d.questions) expect(q.options[q.answer]).toBeTruthy();
    }
  });
});

describe('review scheduling', () => {
  const card = (due: string, lapses = 0, stability = 5) => ({ due, lapses, reps: 2, stability });
  it('puts due words first (most overdue first), then the weakest', () => {
    const now = new Date('2026-12-24T10:00:00Z');
    const cards = { 你: card('2026-12-20T00:00:00Z'), 好: card('2026-12-23T00:00:00Z'), 谢谢: card('2026-12-30T00:00:00Z', 3), 再见: card('2026-12-30T00:00:00Z', 0, 20) };
    expect(reviewWords({ cards, now })).toEqual(['你', '好', '谢谢', '再见']);
    expect(reviewWords({ cards, now, max: 2 })).toEqual(['你', '好']);
  });
  it('builds review, listening and speaking sessions from known words', () => {
    const known = UNITS.slice(0, 4).flatMap((u) => u.words);
    const words = known.slice(0, 8);
    const rev = buildPractice('review', words, known);
    expect(rev.length).toBeGreaterThanOrEqual(8);
    expect(rev.some((e) => e.kind === 'build')).toBe(true);
    expect(buildPractice('listen', words, known).every((e) => ['listen', 'match', 'build', 'tone'].includes(e.kind))).toBe(true);
    expect(buildPractice('speak', words, known).every((e) => e.kind === 'speak')).toBe(true);
  });
});

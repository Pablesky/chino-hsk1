import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
// @ts-expect-error plain JS helper
import { COURSES as COURSE_META, loadWords, loadSource, checkWordPinyin, isHan, ROOT, stripTones } from '../scripts/lib-data.mjs';
// @ts-expect-error plain JS helper
import { buildSentences } from '../scripts/lib-sentences.mjs';
import { pinyin } from 'pinyin-pro';
import words from '../src/data/gen/words.json';
import courses from '../src/data/gen/courses.json';
import dialogues from '../src/data/gen/dialogues.json';
import syllables from '../src/data/gen/syllables.json';
import type { Word } from '../src/lib/types';

const W = words as unknown as Record<string, Word>;
const strokeFile = (ch: string) => join(ROOT, 'public', 'strokes', ch.codePointAt(0)!.toString(16) + '.json');
const TONE_RE = /^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]+$/;

describe('word data', () => {
  it('ships the three HSK level 1 lists with the expected sizes', () => {
    const by = Object.fromEntries(courses.map((c) => [c.id, c]));
    expect(by['hsk20-1'].wordIds).toHaveLength(150);
    expect(by['hsk30-2025-1'].wordIds.length).toBeGreaterThanOrEqual(290);
    expect(by['hsk30-2021-1'].wordIds.length).toBeGreaterThanOrEqual(500);
    for (const c of courses) {
      const src = loadSource(COURSE_META.find((m: { id: string }) => m.id === c.id).source);
      expect(new Set(c.wordIds)).toEqual(new Set(src.map((w: { simplified: string }) => w.simplified)));
    }
  });

  it('every word has hanzi, pinyin (one syllable per character) and a Spanish meaning', () => {
    for (const c of courses) for (const id of c.wordIds) {
      const w = W[id];
      expect(w, id).toBeTruthy();
      expect(w.hanzi.length).toBeGreaterThan(0);
      expect([...w.hanzi].every(isHan), id).toBe(true);
      expect(w.pinyin.length, id).toBe([...w.hanzi].length);
      for (const s of w.pinyin) expect(s.toLowerCase(), `${id} ${s}`).toMatch(TONE_RE);
      expect(w.es.trim().length, id).toBeGreaterThan(1);
      expect(w.pos, id).toBeTruthy();
      expect(w.topic, id).toBeTruthy();
    }
  });

  it('every syllable is one of pinyin-pro\'s readings for that character', () => {
    for (const w of Object.values(W)) [...w.hanzi].forEach((ch, i) => {
      const s = stripTones(w.pinyin[i]);
      if (ch === '儿' && s === 'r') return;
      const readings = pinyin(ch, { multiple: true, type: 'array', toneType: 'none', v: false }).map((x) => x.replace('v', 'ü'));
      expect(readings, `${w.hanzi}: ${w.pinyin[i]}`).toContain(s);
    });
  });

  it('pinyin matches the source list (allowing written 一/不 sandhi and neutral tones)', () => {
    const mine = loadWords();
    for (const meta of COURSE_META) for (const sw of loadSource(meta.source)) {
      expect(checkWordPinyin(mine.get(sw.simplified), sw.forms), sw.simplified).toBeNull();
    }
  });

  it('pinyin agrees with pinyin-pro except for reviewed neutral tones, erhua and chosen readings', () => {
    const REVIEWED: Record<string, string> = { 了: 'le', 谁: 'shéi', 干: 'gàn', 教: 'jiāo' };
    const diffs: string[] = [];
    for (const w of Object.values(W)) {
      const pp = pinyin(w.hanzi, { type: 'array', toneSandhi: true });
      w.pinyin.forEach((s, i) => {
        const m = s.toLowerCase();
        const ref = pp[i];
        const ch = [...w.hanzi][i];
        if (m === ref) return;
        if (ch === '儿' && m === 'r') return;
        if (stripTones(m) === stripTones(ref) && !/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(m)) return; // neutral tone
        if (w.hanzi === ch && REVIEWED[ch] === m) return;
        diffs.push(`${w.hanzi}: ${m} ≠ ${ref}`);
      });
    }
    expect(diffs).toEqual([]);
  });

  it('polyphonic characters use the HSK1 reading', () => {
    const expected: Record<string, string> = {
      了: 'le', 的: 'de', 都: 'dōu', 还: 'hái', 好: 'hǎo', 少: 'shǎo', 会: 'huì', 没: 'méi', 行: 'xíng', 地: 'dì', 着: 'zhe',
    };
    for (const [ch, py] of Object.entries(expected)) expect(W[ch].pinyin.join(''), ch).toBe(py);
    expect(W['觉得'].pinyin).toEqual(['jué', 'de']);
    expect(W['睡觉'].pinyin).toEqual(['shuì', 'jiào']);
    expect(W['怎么'].pinyin).toEqual(['zěn', 'me']);
    expect(W['不客气'].pinyin).toEqual(['bú', 'kè', 'qi']);
    expect(W['一起'].pinyin).toEqual(['yì', 'qǐ']);
    expect(W['一样'].pinyin).toEqual(['yí', 'yàng']);
    expect(W['一'].pinyin).toEqual(['yī']);
  });
});

describe('sentences and dialogues', () => {
  const rebuilt = buildSentences(loadWords(), loadWords('extra-words.txt'));

  it('the sentence pinyin check passes (no unexplained differences with pinyin-pro)', () => {
    expect(rebuilt.report.errors).toEqual([]);
  });

  it('generated data is up to date with data/*.txt', () => {
    for (const [id, list] of Object.entries(rebuilt.sentences)) expect(W[id].sentences, id).toEqual((list as unknown[]).map((s) => s));
    expect(dialogues).toEqual(rebuilt.dialogues);
  });

  it('every word of the 150-word course has at least one example sentence with pinyin and translation', () => {
    const c = courses.find((x) => x.id === 'hsk20-1')!;
    for (const id of c.wordIds) {
      const ss = W[id].sentences!;
      expect(ss.length, id).toBeGreaterThan(0);
      for (const s of ss) {
        expect(s.zh).toContain(id);
        expect(s.es.length).toBeGreaterThan(1);
        expect(s.tokens.filter((t) => [...t.t].some(isHan)).every((t) => t.py && t.py.length === [...t.t].length), s.zh).toBe(true);
      }
    }
  });

  it('sentences only use HSK1 vocabulary plus the small listed extras', () => {
    const extras = loadWords('extra-words.txt');
    const allowed = new Set<string>();
    for (const w of Object.values(W)) for (const ch of w.hanzi) allowed.add(ch);
    for (const w of extras.values()) for (const ch of w.hanzi) allowed.add(ch);
    const texts = [...Object.values(W).flatMap((w) => (w.sentences ?? []).map((s) => s.zh)), ...dialogues.flatMap((d) => d.lines.map((l) => l.zh))];
    for (const t of texts) for (const ch of t) if (isHan(ch)) expect(allowed.has(ch), `${ch} en ${t}`).toBe(true);
    expect(extras.size).toBeLessThan(40);
  });

  it('there are at least 8 dialogues of 5+ lines', () => {
    expect(dialogues.length).toBeGreaterThanOrEqual(8);
    for (const d of dialogues) expect(d.lines.length).toBeGreaterThanOrEqual(5);
  });
});

describe('characters', () => {
  it('every character used by the courses, sentences and dialogues has bundled stroke data', () => {
    const chars = new Set<string>();
    for (const c of courses) c.chars.forEach((ch) => chars.add(ch));
    for (const w of Object.values(W)) for (const s of w.sentences ?? []) for (const ch of s.zh) if (isHan(ch)) chars.add(ch);
    for (const d of dialogues) for (const l of d.lines) for (const ch of l.zh) if (isHan(ch)) chars.add(ch);
    const missing = [...chars].filter((ch) => !existsSync(strokeFile(ch)));
    expect(missing).toEqual([]);
    const sample = JSON.parse(readFileSync(strokeFile('爱'), 'utf8'));
    expect(sample.strokes.length).toBe(10);
    expect(sample.medians.length).toBe(10);
  });

  it('course character counts', () => {
    const by = Object.fromEntries(courses.map((c) => [c.id, c.chars.length]));
    expect(by['hsk20-1']).toBe(178);
    expect(by['hsk30-2025-1']).toBeGreaterThanOrEqual(240);
    expect(by['hsk30-2021-1']).toBe(300);
  });

  it('the tone trainer minimal set 妈麻马骂 exists', () => {
    expect(syllables.ma).toMatchObject({ 1: '妈', 2: '麻', 3: '马', 4: '骂' });
  });
});

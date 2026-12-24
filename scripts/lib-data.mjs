// Shared data helpers used by the build script and by the Vitest data tests.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { pinyin } from 'pinyin-pro';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DATA = join(ROOT, 'data');

export const COURSES = [
  {
    id: 'hsk20-1',
    name: 'HSK1 · 150 palabras',
    short: 'HSK 2.0 · nivel 1',
    description: 'Lista oficial del HSK 2.0, nivel 1 (la que siguen la mayoría de libros, como HSK Standard Course 1).',
    source: 'hsk1-old.json',
    level: 1,
  },
  {
    id: 'hsk30-2025-1',
    name: 'HSK 3.0 · nivel 1 · 300 palabras',
    short: 'HSK 3.0 (examen 2026)',
    description: 'Programa del examen HSK 3.0 (2025), en vigor en los exámenes desde el 13 de diciembre de 2026.',
    source: 'hsk1-newest.json',
    level: 1,
  },
  {
    id: 'hsk30-2021-1',
    name: 'HSK 3.0 · nivel 1 · 500 palabras',
    short: 'Estándar 2021 · nivel 1',
    description: 'Estándar nacional de 2021 (GF0025-2021), nivel 1 ampliado.',
    source: 'hsk1-new.json',
    level: 1,
  },
];

const TONE_MARKS = {
  a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ',
};
const MARK_TO = {};
for (const [base, marks] of Object.entries(TONE_MARKS)) {
  [...marks].forEach((m, i) => (MARK_TO[m] = [base, i + 1]));
}

/** Tone of one pinyin syllable (1-4, 0 = neutral). */
export function toneOf(syl) {
  for (const ch of syl) if (MARK_TO[ch]) return MARK_TO[ch][1];
  return 0;
}
/** Remove tone marks, lower-case. */
export function stripTones(s) {
  return [...s.normalize('NFC')].map((c) => (MARK_TO[c] ? MARK_TO[c][0] : c)).join('').toLowerCase();
}
/** Neutralise one syllable (drop the tone mark). */
export function neutral(syl) {
  return [...syl].map((c) => (MARK_TO[c] ? MARK_TO[c][0] : c)).join('');
}

export function readLines(file) {
  return readFileSync(join(DATA, file), 'utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
}

export function loadWords(file = 'words.txt') {
  const words = new Map();
  for (const line of readLines(file)) {
    const [hanzi, py, pos, topic, es, mw] = line.split('|').map((x) => x.trim());
    if (!es) throw new Error('Bad word line: ' + line);
    if (words.has(hanzi)) throw new Error('Duplicate word: ' + hanzi);
    words.set(hanzi, { id: hanzi, hanzi, pinyin: py.split(/\s+/), pos, topic, es, mw: mw || undefined });
  }
  return words;
}

export function loadSource(file) {
  return JSON.parse(readFileSync(join(DATA, 'source', file), 'utf8'));
}

/** Characters that are not hanzi (punctuation, digits, latin). */
export const isHan = (c) => /\p{Script=Han}/u.test(c);

/**
 * Checks a word's pinyin (array of syllables) against the source forms.
 * Returns null if OK, or a reason string.
 * Accepted differences: 一/不 tone change written out, and a neutral tone where the source has a full tone.
 */
export function checkWordPinyin(word, sourceForms) {
  const mine = word.pinyin.map((s) => s.toLowerCase());
  const chars = [...word.hanzi];
  for (const f of sourceForms) {
    const src = f.transcriptions.pinyin.toLowerCase().split(/\s+/);
    if (src.length !== mine.length) continue;
    let ok = true;
    for (let i = 0; i < src.length && ok; i++) {
      if (src[i] === mine[i]) continue;
      if (stripTones(src[i]) !== stripTones(mine[i])) { ok = false; break; }
      const c = chars[i];
      if ((c === '一' || c === '不') && src[i] !== mine[i]) continue; // sandhi written out
      if (toneOf(mine[i]) === 0) continue; // neutral tone in speech
      ok = false;
    }
    if (ok) return null;
  }
  return `pinyin «${word.pinyin.join(' ')}» no coincide con la fuente: ${sourceForms.map((f) => f.transcriptions.pinyin).join(' / ')}`;
}

/** pinyin-pro reading of a word, with 一/不 sandhi, one syllable per character (erhua 儿 → r). */
export function pinyinPro(text) {
  const arr = pinyin(text, { type: 'array', toneSandhi: true });
  return arr;
}

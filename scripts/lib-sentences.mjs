// Tokenises sentences/dialogues with the course dictionary and assigns pinyin.
// Rule: dictionary words use their hand-checked pinyin; standalone 一/不 and polyphonic single characters
// take pinyin-pro's context reading unless the text fixes it with 字{pinyin}. Every syllable is then
// compared against pinyin-pro: letters must match; tone differences must be neutral tones, erhua,
// hand-reviewed dictionary readings or explicit {annotations}. Differences are listed in docs/pinyin-review.txt.
import { pinyin } from 'pinyin-pro';
import { readLines, isHan, stripTones, toneOf } from './lib-data.mjs';

// Accepted reading variants (hand-reviewed): 谁 is taught as shéi (colloquial standard), pinyin-pro gives shuí.
export const VARIANTS = { 谁: 'shéi' };
export const POLY = new Set([...'了的得觉行都还长好少地着会么没教干只重差便分号要中看和大几说喝听哪那呢吗为空种发']);

/** Parse "他跑得{de}很快" → { text: '他跑得很快', fixed: {2:'de'} } */
export function parseAnnotated(src) {
  let text = '';
  const fixed = {};
  const re = /\{([^}]+)\}/y;
  for (let i = 0; i < src.length; ) {
    re.lastIndex = i;
    const m = re.exec(src);
    if (m) { fixed[[...text].length - 1] = m[1]; i = re.lastIndex; continue; }
    const ch = String.fromCodePoint(src.codePointAt(i));
    text += ch;
    i += ch.length;
  }
  return { text, fixed };
}

export function tokenize(text, dict) {
  const chars = [...text];
  const out = [];
  for (let i = 0; i < chars.length; ) {
    if (!isHan(chars[i])) {
      let j = i;
      while (j < chars.length && !isHan(chars[j])) j++;
      out.push({ t: chars.slice(i, j).join(''), start: i });
      i = j;
      continue;
    }
    let len = Math.min(5, chars.length - i);
    for (; len > 1; len--) if (dict.has(chars.slice(i, i + len).join(''))) break;
    out.push({ t: chars.slice(i, i + len).join(''), start: i });
    i += len;
  }
  return out;
}

export function annotate(src, words, extras, errors, reviewed) {
  const dict = new Map([...extras, ...words]);
  const { text, fixed } = parseAnnotated(src);
  const pp = pinyin(text, { type: 'array', toneSandhi: true });
  const tokens = tokenize(text, dict);
  for (const tok of tokens) {
    const tch = [...tok.t];
    if (!isHan(tch[0])) continue;
    const entry = dict.get(tok.t);
    const contextual = tch.length === 1 && (tok.t === '一' || tok.t === '不' || POLY.has(tok.t));
    tok.py = tch.map((c, k) => {
      const pos = tok.start + k;
      if (fixed[pos]) return fixed[pos];
      if (entry && !contextual) return entry.pinyin[k];
      return pp[pos];
    });
    if (!entry) errors.push(`Palabra fuera del diccionario «${tok.t}» en: ${text}`);
    tch.forEach((c, k) => {
      const mine = tok.py[k].toLowerCase();
      const ref = pp[tok.start + k];
      if (mine === ref) return;
      const why =
        fixed[tok.start + k] ? 'anotado a mano' :
        c === '儿' && mine === 'r' ? 'erhua' :
        VARIANTS[c] === mine ? 'variante revisada' :
        stripTones(mine) !== stripTones(ref) ? null :
        toneOf(mine) === 0 ? 'tono neutro' :
        entry && !contextual ? 'lectura del diccionario revisada' : null;
      if (!why) errors.push(`Pinyin «${mine}» ≠ pinyin-pro «${ref}» para ${c} en: ${text}`);
      else reviewed.push(`${text}\t${c}\t${mine} (pinyin-pro: ${ref})\t${why}`);
    });
    delete tok.start;
  }
  for (const t of tokens) delete t.start;
  return { zh: text, tokens };
}

export function buildSentences(words, extras) {
  const errors = [], reviewed = [];
  const sentences = {};
  for (const line of readLines('sentences.txt')) {
    const [key, zh, es] = line.split('|').map((x) => x.trim());
    if (!words.has(key)) { errors.push('Frase para palabra desconocida: ' + key); continue; }
    const s = annotate(zh, words, extras, errors, reviewed);
    if (!s.zh.includes(key)) errors.push(`La frase no contiene «${key}»: ${s.zh}`);
    (sentences[key] ??= []).push({ ...s, es });
  }
  return { sentences, dialogues: parseDialogues(words, extras, errors, reviewed), report: { errors, reviewed } };
}

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DATA } from './lib-data.mjs';
function parseDialogues(words, extras, errors, reviewed) {
  const out = [];
  let cur = null;
  for (const raw of readFileSync(join(DATA, 'dialogues.txt'), 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('## ')) {
      const [id, title, topic, a, b] = line.slice(3).split('|').map((x) => x.trim());
      cur = { id, title, topic, speakers: { A: a, B: b }, lines: [] };
      for (const n of [a, b]) annotate(n, words, extras, errors, reviewed); // names must be known words
      out.push(cur);
      continue;
    }
    if (line.startsWith('#')) continue;
    const m = /^([AB]):\s*(.+?)\s*\|\s*(.+)$/.exec(line);
    if (!m || !cur) { errors.push('Línea de diálogo no válida: ' + line); continue; }
    cur.lines.push({ who: m[1], ...annotate(m[2], words, extras, errors, reviewed), es: m[3] });
  }
  return out;
}

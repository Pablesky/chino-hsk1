// Lesson engine: turns the authored unit content into short lessons of exercises.
// Pure and deterministic for a given seed, so it can be unit-tested.
import courseJson from '../data/gen/course.json';
import { WORDS, SYLLABLES, EXTRAS } from '../lib/data';
import { stripTones, toneOf, addTone } from '../lib/pinyin';
import type { CDialogue, CSentence, CUnit, Exercise, LessonDef } from './types';
import type { Word } from '../lib/types';

export const UNITS = courseJson as unknown as CUnit[];
export const NAMES = new Set(['安娜', '小明', '李', '西班牙']);

// ---------- random helpers ----------
export function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
type R = () => number;
export const shuffle = <T,>(arr: T[], r: R): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const pick = <T,>(arr: T[], r: R): T => arr[Math.floor(r() * arr.length)];

const classWords = new Map<string, Word>();
/** Class words (added by the learner) take part in reviews like course words. */
export function registerClassWords(ws: Word[]) { classWords.clear(); ws.forEach((w) => classWords.set(w.id, w)); }
export const word = (id: string): Word => WORDS[id] ?? EXTRAS[id] ?? classWords.get(id)!;

// ---------- lesson definitions ----------
export const UNIT0 = { id: 0, title: '拼音', es: 'Pinyin y tonos' };
const UNIT0_LESSONS = ['Los cuatro tonos', 'Tono neutro y cambios de tono', 'Sonidos difíciles'];

export function lessonsOf(unitId: number): LessonDef[] {
  if (unitId === 0) {
    return [
      ...UNIT0_LESSONS.map((title, i) => ({ id: `u0-l${i}`, unit: 0, index: i, kind: 'pinyin' as const, title, words: [] })),
      { id: 'u0-r', unit: 0, index: 3, kind: 'review', title: 'Repaso de la unidad', words: [] },
    ];
  }
  const u = unit(unitId);
  const defs: LessonDef[] = u.lessons.map((ws, i) => ({
    id: `u${u.id}-l${i}`, unit: u.id, index: i, kind: 'words', title: ws.slice(0, 4).join(' · '), words: ws,
  }));
  defs.push({ id: `u${u.id}-d`, unit: u.id, index: defs.length, kind: 'dialogue', title: 'Diálogo y escritura', words: [] });
  defs.push({ id: `u${u.id}-r`, unit: u.id, index: defs.length, kind: 'review', title: 'Repaso de la unidad', words: [] });
  return defs;
}
export const unit = (id: number): CUnit => UNITS.find((u) => u.id === id)!;
export const ALL_UNIT_IDS = [0, ...UNITS.map((u) => u.id)];
export const allLessons = (): LessonDef[] => ALL_UNIT_IDS.flatMap(lessonsOf);
export const lessonById = (id: string) => allLessons().find((l) => l.id === id);

/** Words known before a lesson starts (earlier units + earlier lessons of the same unit). */
export function knownBefore(def: LessonDef): Set<string> {
  const known = new Set<string>();
  for (const u of UNITS) {
    if (u.id < def.unit) u.words.forEach((w) => known.add(w));
    if (u.id === def.unit) u.lessons.slice(0, def.kind === 'words' ? def.index : u.lessons.length).flat().forEach((w) => known.add(w));
  }
  return known;
}

// ---------- building blocks ----------
const hanTokens = (s: { tokens: { t: string; py?: string[] }[] }) => s.tokens.filter((t) => t.py).map((t) => t.t);
export const isKnownText = (s: { tokens: { t: string; py?: string[] }[] }, known: Set<string>) => hanTokens(s).every((t) => known.has(t) || NAMES.has(t));

function sentencesUpTo(unitId: number): CSentence[] {
  return UNITS.filter((u) => u.id <= unitId).flatMap((u) => u.sentences);
}

/** Spanish answer as tiles: parenthetical notes and punctuation removed. */
export function esTiles(es: string): string[] {
  return normEs(es).split(' ').filter(Boolean);
}
export function normEs(s: string): string {
  return s.replace(/\([^)]*\)/g, ' ').toLowerCase().replace(/[¿?¡!.,;:—–"«»]/g, ' ').replace(/\s+/g, ' ').trim();
}
export function normZh(s: string): string {
  return s.replace(/[\s，。？！、,.?!—：:；;「」“”"]/g, '');
}

function distractorWords(target: string, pool: string[], n: number, r: R, avoid: (w: string) => boolean = () => false): string[] {
  const t = word(target);
  const cands = shuffle(pool.filter((w) => w !== target && word(w) && word(w).es !== t.es && word(w).hanzi !== t.hanzi && !avoid(w)), r);
  // Prefer the same number of characters (harder, fairer distractors).
  cands.sort((a, b) => Math.abs([...a].length - [...target].length) - Math.abs([...b].length - [...target].length));
  return cands.slice(0, n);
}

function chooseEx(w: string, pool: string[], r: R, mode: 'meaning' | 'hanzi'): Exercise {
  const options = shuffle([w, ...distractorWords(w, pool, 3, r)], r);
  return { kind: 'choose', key: `choose-${mode}-${w}`, words: [w], mode, word: w, options };
}
function listenEx(w: string, pool: string[], r: R): Exercise {
  const options = shuffle([w, ...distractorWords(w, pool, 3, r)], r);
  return { kind: 'listen', key: `listen-${w}`, words: [w], word: w, options };
}
function matchEx(ws: string[], r: R, mode: 'meaning' | 'pinyin' | 'audio'): Exercise | null {
  const uniq = ws.filter((w, i) => ws.findIndex((x) => word(x).es === word(w).es || word(x).pinyin.join('') === word(w).pinyin.join('')) === i);
  const pairs = shuffle(uniq, r).slice(0, 5);
  if (pairs.length < 3) return null;
  return { kind: 'match', key: `match-${mode}-${pairs.join('')}`, words: pairs, mode, pairs };
}
function toneEx(w: string, r: R): Exercise | null {
  const wd = word(w);
  const idx = wd.pinyin.map((s, i) => i).filter((i) => wd.pinyin[i] !== 'r');
  if (!idx.length) return null;
  const toned = idx.filter((i) => toneOf(wd.pinyin[i]) > 0);
  const i = wd.pinyin.length > 1 && r() < 0.5 ? pick(idx, r) : pick(toned.length ? toned : idx, r);
  const answer = toneOf(wd.pinyin[i]);
  const options = wd.pinyin.length > 1 ? [1, 2, 3, 4, 0] : [1, 2, 3, 4];
  const chars = [...wd.hanzi];
  return {
    kind: 'tone', key: `tone-${w}-${i}`, words: [w], say: wd.hanzi, show: wd.hanzi, syllable: stripTones(wd.pinyin[i]),
    answer, options, reveal: wd.pinyin.join(''),
    hint: wd.pinyin.length > 1 ? `¿Qué tono tiene «${chars[i]}» (${stripTones(wd.pinyin[i])})?` : undefined,
  };
}
/** Pinyin with a different tone on one syllable (for "complete the pinyin"). */
function pinyinEx(w: string, r: R): Exercise | null {
  const wd = word(w);
  const right = wd.pinyin.join(' ');
  const variants = new Set<string>();
  for (let k = 0; k < 20 && variants.size < 3; k++) {
    const i = Math.floor(r() * wd.pinyin.length);
    if (wd.pinyin[i] === 'r') continue;
    const t = 1 + Math.floor(r() * 4);
    const base = stripTones(wd.pinyin[i]);
    const syl = addTone(base, t);
    const v = wd.pinyin.map((s, j) => (j === i ? (wd.pinyin[i][0] === wd.pinyin[i][0].toUpperCase() && /[A-Z]/.test(wd.pinyin[i][0]) ? syl[0].toUpperCase() + syl.slice(1) : syl) : s)).join(' ');
    if (v !== right) variants.add(v);
  }
  if (variants.size < 2) return null;
  return { kind: 'pinyin', key: `pinyin-${w}`, words: [w], word: w, options: shuffle([right, ...variants], r) };
}
function buildEx(s: CSentence, dir: 'es2zh' | 'zh2es' | 'audio2zh', known: Set<string>, r: R): Exercise {
  let tiles: string[];
  if (dir === 'zh2es') {
    const own = esTiles(s.es);
    const others = shuffle(sentencesUpTo(99).filter((x) => x.id !== s.id).flatMap((x) => esTiles(x.es)), r).filter((t) => !own.includes(t));
    tiles = shuffle([...own, ...[...new Set(others)].slice(0, Math.min(3, Math.max(2, Math.ceil(own.length / 2))))], r);
  } else {
    const own = hanTokens(s);
    const extra = shuffle([...known].filter((w) => !own.includes(w) && [...w].length <= 2), r).slice(0, Math.min(3, Math.max(2, Math.ceil(own.length / 2))));
    tiles = shuffle([...own, ...extra], r);
  }
  const ws = hanTokens(s).filter((t) => WORDS[t]);
  return { kind: 'build', key: `build-${dir}-${s.id}`, words: ws, dir, sentence: s, tiles };
}
function speakEx(s: { zh: string; es: string; tokens: CSentence['tokens'] }, key: string): Exercise {
  return { kind: 'speak', key: `speak-${key}`, words: hanTokens(s).filter((t) => WORDS[t]), zh: s.zh, es: s.es, tokens: s.tokens };
}
function writeEx(ch: string, unitWords: string[], mode: 'trace' | 'memory'): Exercise {
  const w = unitWords.find((x) => x === ch) ?? unitWords.find((x) => x.includes(ch)) ?? ch;
  return { kind: 'write', key: `write-${mode}-${ch}`, words: WORDS[w] ? [w] : [], char: ch, mode, word: w };
}
function dialogueEx(d: CDialogue, q: number): Exercise {
  const ws = [...new Set(d.lines.flatMap((l) => hanTokens(l)).filter((t) => WORDS[t]))];
  return { kind: 'dialogue', key: `dialogue-${d.id}-${q}`, words: ws, dialogue: d, q };
}

/** Sentences fully known, preferring the ones that use the target words and the current unit. */
function pickSentences(unitId: number, known: Set<string>, prefer: string[], n: number, r: R, exclude = new Set<string>()): CSentence[] {
  const all = sentencesUpTo(unitId).filter((s) => isKnownText(s, known) && !exclude.has(s.id));
  const score = (s: CSentence) => (hanTokens(s).some((t) => prefer.includes(t)) ? 2 : 0) + (s.id.startsWith(`${unitId}-`) ? 1 : 0) + r() * 0.9;
  return all.sort((a, b) => score(b) - score(a)).slice(0, n);
}

// ---------- lessons ----------
export interface BuildCtx { seed?: string; traced?: Set<string> }

export function buildLesson(def: LessonDef, ctx: BuildCtx = {}): Exercise[] {
  const r = rng(def.id + (ctx.seed ?? ''));
  if (def.unit === 0) return buildPinyinLesson(def, r);
  const u = unit(def.unit);
  const before = knownBefore(def);
  if (def.kind === 'words') return buildWordLesson(def, u, before, r);
  if (def.kind === 'dialogue') return buildDialogueLesson(u, before, r);
  return buildUnitReview(u, before, r);
}

function buildWordLesson(def: LessonDef, u: CUnit, before: Set<string>, r: R): Exercise[] {
  const fresh = def.words;
  const known = new Set([...before, ...fresh]);
  const pool = [...known].filter((w) => WORDS[w]);
  const out: Exercise[] = [];
  // 1. New words, each followed (every other one) by a quick check of an earlier new word.
  fresh.forEach((w, i) => {
    out.push({ kind: 'new', key: `new-${w}`, words: [w], word: w });
    if (i % 2 === 1) out.push(i % 4 === 1 ? chooseEx(fresh[i - 1], pool, r, 'meaning') : listenEx(fresh[i - 1], pool, r));
  });
  if (fresh.length % 2 === 1) out.push(fresh.length > 2 ? listenEx(fresh[fresh.length - 1], pool, r) : chooseEx(fresh[fresh.length - 1], pool, r, 'meaning'));
  // 2. Match pairs with the new words (plus known ones to reach 4-5 pairs).
  const matchWords = [...fresh, ...shuffle([...before].filter((w) => WORDS[w]), r)].slice(0, Math.max(4, Math.min(5, fresh.length)));
  const m = matchEx(matchWords, r, (['meaning', 'pinyin', 'audio'] as const)[def.index % 3]);
  if (m) out.push(m);
  // 3. Grammar taught in this lesson: tip card first, then gap-fills.
  const grammar = u.grammar.filter((g) => g.lesson === def.index);
  for (const g of grammar) {
    out.push({ kind: 'tip', key: `tip-${g.id}`, words: [], title: g.title, tip: g.tip, examples: g.examples });
    g.gaps.slice(0, grammar.length > 1 ? 1 : 2).forEach((gap, k) => out.push({ kind: 'gap', key: `gap-${g.id}-${k}`, words: [], gap }));
  }
  // 4. Tone or pinyin of one of the new words.
  const tw = shuffle(fresh, r)[0];
  const tp = def.index % 2 === 0 ? toneEx(tw, r) ?? pinyinEx(tw, r) : pinyinEx(tw, r) ?? toneEx(tw, r);
  if (tp) out.push(tp);
  // 5. Sentences with the new words.
  const sents = pickSentences(u.id, known, fresh, grammar.length ? 1 : 2, r);
  sents.forEach((s, k) => out.push(buildEx(s, k === 0 ? 'es2zh' : 'zh2es', known, r)));
  // 6. Write a character of the new words (guided tracing).
  const ch = u.chars.find((c) => fresh.some((w) => w.includes(c)));
  if (ch) out.push(writeEx(ch, fresh, 'trace'));
  // 7. Say something out loud.
  const sp = pickSentences(u.id, known, fresh, 3, r).filter((s) => [...s.zh].length <= 8)[0] ?? sents[0];
  if (sp) out.push(speakEx(sp, sp.id));
  else out.push(speakEx({ zh: word(fresh[0]).hanzi, es: word(fresh[0]).es, tokens: [{ t: fresh[0], py: word(fresh[0]).pinyin }] }, fresh[0]));
  // 8. A dialogue that becomes understandable with this lesson.
  const d = u.dialogues.find((x) => isDialogueKnown(x, known) && !isDialogueKnown(x, before));
  if (d && def.index === 0) out.push(dialogueEx(d, 0));
  return trim(out, 15);
}

/** Keeps lessons short: drops quick checks first (the match exercise already covers every new word). */
function trim(list: Exercise[], max: number): Exercise[] {
  const out = [...list];
  for (const kind of ['choose', 'listen', 'pinyin', 'tone'] as const) {
    for (let i = out.length - 1; i >= 0 && out.length > max; i--) if (out[i].kind === kind) out.splice(i, 1);
  }
  return out;
}

const isDialogueKnown = (d: CDialogue, known: Set<string>) => d.lines.every((l) => isKnownText(l, known));

function buildDialogueLesson(u: CUnit, before: Set<string>, r: R): Exercise[] {
  const known = new Set([...before, ...u.words]);
  const out: Exercise[] = [];
  for (const d of u.dialogues) d.questions.forEach((_, q) => out.push(dialogueEx(d, q)));
  const lines = u.dialogues.flatMap((d) => d.lines).filter((l) => [...l.zh].length <= 12);
  shuffle(lines, r).slice(0, 2).forEach((l, i) => out.push(speakEx(l, `${u.id}-dl${i}`)));
  const sents = pickSentences(u.id, known, u.words, 3, r);
  sents.forEach((s, k) => out.push(buildEx(s, (['audio2zh', 'es2zh', 'zh2es'] as const)[k % 3], known, r)));
  shuffle(u.chars, r).slice(0, 2).forEach((c) => out.push(writeEx(c, u.words, 'memory')));
  const pool = u.words.filter((w) => WORDS[w]);
  out.push(listenEx(pick(pool, r), [...known].filter((w) => WORDS[w]), r));
  const g = u.grammar.length ? pick(u.grammar, r) : null;
  if (g?.gaps.length) out.push({ kind: 'gap', key: `gap-${g.id}-d`, words: [], gap: pick(g.gaps, r) });
  return out;
}

function buildUnitReview(u: CUnit, before: Set<string>, r: R): Exercise[] {
  const known = new Set([...before, ...u.words]);
  const pool = [...known].filter((w) => WORDS[w]);
  const ws = shuffle(u.words.filter((w) => WORDS[w]), r);
  const out: Exercise[] = [];
  ws.slice(0, 4).forEach((w, i) => out.push(i % 2 ? listenEx(w, pool, r) : chooseEx(w, pool, r, i % 4 === 0 ? 'hanzi' : 'meaning')));
  const m = matchEx(ws.slice(4, 9).length >= 3 ? ws.slice(4, 9) : ws.slice(0, 5), r, 'audio');
  if (m) out.push(m);
  const gaps = shuffle(u.grammar.flatMap((g) => g.gaps), r).slice(0, 2);
  gaps.forEach((gap, k) => out.push({ kind: 'gap', key: `gap-rev-${u.id}-${k}`, words: [], gap }));
  pickSentences(u.id, known, u.words, 2, r).forEach((s, k) => out.push(buildEx(s, k ? 'zh2es' : 'audio2zh', known, r)));
  const tp = pinyinEx(ws[0], r) ?? toneEx(ws[0], r);
  if (tp) out.push(tp);
  out.push(writeEx(pick(u.chars, r), u.words, 'memory'));
  const d = u.dialogues.length ? pick(u.dialogues, r) : null;
  if (d) out.push(dialogueEx(d, d.questions.length - 1));
  const sp = pickSentences(u.id, known, u.words, 4, r).filter((s) => [...s.zh].length <= 10)[0];
  if (sp) out.push(speakEx(sp, sp.id));
  return interleave(out, r);
}

/** Mixes exercise types so the same kind rarely comes twice in a row. */
export function interleave(list: Exercise[], r: R): Exercise[] {
  const rest = shuffle(list, r);
  const out: Exercise[] = [];
  while (rest.length) {
    const i = rest.findIndex((e) => e.kind !== out[out.length - 1]?.kind);
    out.push(rest.splice(i < 0 ? 0 : i, 1)[0]);
  }
  return out;
}

// ---------- unit 0: pinyin and tones ----------
const TONE_SETS = ['ma', 'ba', 'yi', 'shu', 'tang', 'wu'];
const CONFUSABLE: { set: string[]; hint: string }[] = [
  { set: ['ba', 'pa'], hint: 'b no tiene aire; p sale con un golpe de aire.' },
  { set: ['da', 'ta'], hint: 'd sin aire; t con aire.' },
  { set: ['ge', 'ke', 'he'], hint: 'g sin aire, k con aire, h parecida a la j española.' },
  { set: ['ji', 'qi', 'xi'], hint: 'j, q y x se dicen con la lengua plana tras los dientes de abajo.' },
  { set: ['zhi', 'chi', 'shi', 'ri'], hint: 'zh, ch, sh y r llevan la lengua doblada hacia atrás.' },
  { set: ['zi', 'ci', 'si'], hint: 'z = «ds», c = «ts» con aire, s como en español.' },
  { set: ['xi', 'shi', 'si'], hint: 'x: lengua plana; sh: lengua hacia atrás; s: como en español.' },
  { set: ['lü', 'lu'], hint: 'ü: di «i» con los labios redondeados.' },
  { set: ['nü', 'nu'], hint: 'ü: di «i» con los labios redondeados.' },
  { set: ['qu', 'chu', 'cu'], hint: 'Tras j, q, x la u es en realidad ü.' },
  { set: ['zhu', 'ju', 'zu'], hint: 'zh lengua atrás, j lengua plana (ju = jü), z = «ds».' },
  { set: ['xue', 'shue'], hint: 'xue = x + üe.' },
];
const sylChar = (base: string, tone: number) => SYLLABLES[base.replace('ü', 'v')]?.[tone as 1 | 2 | 3 | 4];

function toneSylEx(base: string, t: number, k: string): Exercise | null {
  const ch = sylChar(base, t);
  if (!ch) return null;
  return { kind: 'tone', key: `tone0-${k}-${base}${t}`, words: [], say: ch, show: '', syllable: base, answer: t, options: [1, 2, 3, 4], reveal: addTone(base, t) };
}

function buildPinyinLesson(def: LessonDef, r: R): Exercise[] {
  const out: Exercise[] = [];
  if (def.index === 0 || def.kind === 'review') {
    if (def.index === 0) out.push({
      kind: 'tip', key: 'tip-tonos', words: [], title: 'Los cuatro tonos',
      tip: 'En chino cada sílaba tiene un tono, y el tono cambia el significado: mā (妈, mamá), má (麻, cáñamo), mǎ (马, caballo), mà (骂, regañar). 1.º alto y plano; 2.º sube, como al preguntar «¿eh?»; 3.º baja y vuelve a subir; 4.º cae con fuerza, como al dar una orden. Toca cada uno para oírlo.',
      examples: [], audio: [1, 2, 3, 4].map((t) => ({ label: addTone('ma', t), text: sylChar('ma', t)! })),
    });
    const sets = def.kind === 'review' ? TONE_SETS : TONE_SETS.slice(0, 3);
    for (let k = 0; k < (def.kind === 'review' ? 4 : 9); k++) {
      const base = def.kind === 'review' ? pick(sets, r) : sets[Math.floor(k / 3)];
      const e = toneSylEx(base, 1 + Math.floor(r() * 4), `${def.id}-${k}`);
      if (e) out.push(e);
    }
  }
  if (def.index === 1 || def.kind === 'review') {
    if (def.index === 1) out.push({
      kind: 'tip', key: 'tip-neutro', words: [], title: 'Tono neutro y cambios de tono',
      tip: 'Algunas sílabas son cortas y sin tono (tono neutro): 妈妈 māma, 谢谢 xièxie. Dos terceros tonos seguidos: el primero se dice como segundo (你好 se escribe nǐ hǎo y suena «ní hǎo»). 不 y 一 también cambian de tono; la app escribe ese cambio.',
      examples: [], audio: [{ label: 'māma', text: '妈妈' }, { label: 'xièxie', text: '谢谢' }, { label: 'nǐ hǎo', text: '你好' }],
    });
    const ws = ['妈妈', '谢谢', '电脑', '再见', '老师', '中国', '朋友', '学生', '名字', '你们', '米饭', '汉语'];
    shuffle(ws, r).slice(0, def.kind === 'review' ? 3 : 8).forEach((w) => { const e = toneEx(w, r); if (e) out.push({ ...e, words: [] }); });
  }
  if (def.index === 2 || def.kind === 'review') {
    if (def.index === 2) out.push({
      kind: 'tip', key: 'tip-sonidos', words: [], title: 'Sonidos que no tiene el español',
      tip: 'b, d, g se dicen sin aire (como p, t, k suaves) y p, t, k con un golpe de aire. j, q, x: lengua plana. zh, ch, sh, r: lengua doblada hacia atrás. z = «ds», c = «ts». ü: di «i» con los labios redondeados.',
      examples: [], audio: [{ label: 'bā', text: '八' }, { label: 'pá', text: '爬' }, { label: 'xī', text: '西' }, { label: 'shī', text: '诗' }],
    });
    shuffle(CONFUSABLE, r).slice(0, def.kind === 'review' ? 3 : 8).forEach((c, k) => {
      const opts = c.set.filter((b) => sylChar(b, 1) || sylChar(b, 4) || sylChar(b, 2) || sylChar(b, 3));
      const ans = pick(opts, r);
      const t = [1, 4, 2, 3].find((x) => sylChar(ans, x))!;
      out.push({ kind: 'sound', key: `sound-${def.id}-${k}`, words: [], say: sylChar(ans, t)!, answer: ans, options: shuffle(opts, r), hint: c.hint });
    });
  }
  return def.kind === 'review' ? interleave(out, r) : out;
}

// ---------- spaced review from exercise results ----------
export interface ReviewInput { cards: Record<string, { due: string; lapses: number; reps: number; stability: number }>; now?: Date; max?: number }

/** Words to review: due first (most overdue), then the weakest. */
export function reviewWords({ cards, now = new Date(), max = 8 }: ReviewInput): string[] {
  const ids = Object.keys(cards).filter((w) => WORDS[w] || classWords.has(w));
  const due = ids.filter((w) => new Date(cards[w].due) <= now).sort((a, b) => cards[a].due.localeCompare(cards[b].due));
  const weak = ids.filter((w) => !due.includes(w)).sort((a, b) => (cards[b].lapses - cards[a].lapses) || (cards[a].stability - cards[b].stability));
  return [...due, ...weak].slice(0, max);
}

/** A mixed practice session built from given words (review, listening or speaking). */
export function buildPractice(kind: 'review' | 'listen' | 'speak', ws: string[], knownWords: string[], seed = 'p'): Exercise[] {
  const r = rng(kind + seed + ws.join(''));
  const known = new Set(knownWords);
  const pool = knownWords.filter((w) => WORDS[w] || classWords.has(w));
  const maxUnit = Math.max(1, ...UNITS.filter((u) => u.words.some((w) => known.has(w))).map((u) => u.id));
  const out: Exercise[] = [];
  if (kind === 'review') {
    ws.forEach((w, i) => {
      const e = [chooseEx(w, pool, r, 'meaning'), listenEx(w, pool, r), chooseEx(w, pool, r, 'hanzi'), pinyinEx(w, r) ?? listenEx(w, pool, r)][i % 4];
      out.push(e);
    });
    const m = matchEx(ws.slice(0, 5), r, 'meaning');
    if (m) out.push(m);
    pickSentences(maxUnit, known, ws, 2, r).forEach((s, k) => out.push(buildEx(s, k ? 'zh2es' : 'es2zh', known, r)));
    const ch = UNITS.flatMap((u) => u.chars).find((c) => ws.some((w) => w.includes(c)));
    if (ch) out.push(writeEx(ch, ws, 'memory'));
  } else if (kind === 'listen') {
    ws.slice(0, 5).forEach((w) => out.push(listenEx(w, pool, r)));
    const m = matchEx(ws.slice(0, 5), r, 'audio');
    if (m) out.push(m);
    pickSentences(maxUnit, known, ws, 3, r).forEach((s) => out.push(buildEx(s, 'audio2zh', known, r)));
    ws.slice(5, 8).forEach((w) => { const e = toneEx(w, r); if (e) out.push(e); });
  } else {
    pickSentences(maxUnit, known, ws, 6, r).filter((s) => [...s.zh].length <= 10).slice(0, 5).forEach((s) => out.push(speakEx(s, s.id)));
    ws.slice(0, 3).forEach((w) => out.push(speakEx({ zh: word(w).hanzi, es: word(w).es, tokens: [{ t: w, py: word(w).pinyin }] }, w)));
  }
  return interleave(out, r);
}

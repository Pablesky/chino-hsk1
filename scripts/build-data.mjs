// Builds src/data/gen/*.json and public/strokes/*.json from data/*.txt and the open word lists.
import { writeFileSync, mkdirSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pinyin } from 'pinyin-pro';
import { ROOT, DATA, COURSES, loadWords, loadSource, readLines, isHan, checkWordPinyin, stripTones, toneOf } from './lib-data.mjs';
import { buildSentences, POLY } from './lib-sentences.mjs';
import { buildCourse } from './lib-course.mjs';

const require = createRequire(import.meta.url);
const OUT = join(ROOT, 'src', 'data', 'gen');
const STROKES = join(ROOT, 'public', 'strokes.json');
mkdirSync(OUT, { recursive: true });
rmSync(join(ROOT, 'public', 'strokes'), { recursive: true, force: true }); // old per-character layout

const words = loadWords();
const extras = loadWords('extra-words.txt');
const problems = [];

// 1. Courses and word pinyin validation against the source list.
const courses = COURSES.map((c) => {
  const src = loadSource(c.source);
  const ids = [];
  for (const w of src) {
    const mine = words.get(w.simplified);
    if (!mine) { problems.push('Sin entrada en words.txt: ' + w.simplified); continue; }
    const r = checkWordPinyin(mine, w.forms);
    if (r) problems.push(w.simplified + ': ' + r);
    if (!ids.includes(w.simplified)) ids.push(w.simplified);
  }
  return { ...c, wordIds: ids };
});

// 2. Sentences and dialogues (tokenised, with pinyin).
const { sentences, dialogues, report } = buildSentences(words, extras);
for (const p of report.errors) problems.push(p);

const sentenceChars = new Set();
// 2b. Guided course (v2).
const course = buildCourse(words, extras, courses[0].wordIds);
for (const p of course.errors) problems.push(p);
report.reviewed.push(...course.reviewed);
for (const u of course.units) {
  for (const g of u.grammar) for (const x of [...g.examples, ...g.gaps.map((y) => ({ zh: y.full }))]) for (const ch of x.zh) if (isHan(ch)) sentenceChars.add(ch);
  for (const s of u.sentences) for (const ch of s.zh) if (isHan(ch)) sentenceChars.add(ch);
  for (const d of u.dialogues) for (const l of d.lines) for (const ch of l.zh) if (isHan(ch)) sentenceChars.add(ch);
}

// 3. Characters.
const allCourseWords = new Set(courses.flatMap((c) => c.wordIds));
const chars = {};
for (const id of allCourseWords) for (const ch of words.get(id).hanzi) if (isHan(ch)) (chars[ch] ??= { words: [] }).words.push(id);
for (const list of Object.values(sentences)) for (const s of list) for (const ch of s.zh) if (isHan(ch)) sentenceChars.add(ch);
for (const d of dialogues) for (const l of d.lines) for (const ch of l.zh) if (isHan(ch)) sentenceChars.add(ch);
const strokeChars = new Set([...Object.keys(chars), ...sentenceChars]);
// Characters for the pinyin table / tone trainer are added below.

// 4. Syllable → example character (for audio of the pinyin table and the tone trainer).
const complete = JSON.parse(readFileSync(join(DATA, 'source', 'complete.min.json'), 'utf8'));
const charRank = new Map();
complete.sort((a, b) => (a.q ?? 1e9) - (b.q ?? 1e9));
for (const e of complete) for (const ch of e.s) if (isHan(ch) && !charRank.has(ch)) charRank.set(ch, charRank.size);
const syll = {}; // "ma" → {1:'妈',...}
const candidates = [...charRank.keys()];
for (const ch of candidates) {
  const readings = pinyin(ch, { multiple: true, type: 'array' });
  if (readings.length !== 1) continue; // only unambiguous characters, so TTS reads them right
  const r = readings[0];
  const t = toneOf(r);
  if (t === 0) continue;
  const base = stripTones(r).replace('ü', 'v');
  (syll[base] ??= {});
  if (!syll[base][t]) syll[base][t] = ch;
}

// 5. Stroke data (Make Me a Hanzi via hanzi-writer-data).
const hwdDir = join(ROOT, 'node_modules', 'hanzi-writer-data');
// One bundle instead of one file per character: the service worker precaches files one by one,
// and hundreds of small requests make the first offline install take minutes on a phone.
let missingStrokes = [];
const bundle = {};
for (const ch of [...strokeChars].sort()) {
  const f = join(hwdDir, ch + '.json');
  if (!existsSync(f)) { missingStrokes.push(ch); continue; }
  const d = JSON.parse(readFileSync(f, 'utf8'));
  bundle[ch] = { strokes: d.strokes, medians: d.medians, radStrokes: d.radStrokes };
}
writeFileSync(STROKES, JSON.stringify(bundle));
for (const ch of Object.keys(chars)) chars[ch].strokes = !missingStrokes.includes(ch);
if (missingStrokes.some((c) => chars[c])) problems.push('Sin trazos: ' + missingStrokes.filter((c) => chars[c]).join(''));

// 6. Output.
const wordOut = {};
for (const id of allCourseWords) {
  const w = words.get(id);
  wordOut[id] = { ...w, courses: courses.filter((c) => c.wordIds.includes(id)).map((c) => c.id), sentences: sentences[id] ?? [] };
}
const extraOut = {};
for (const [id, w] of extras) extraOut[id] = w;
const courseOut = courses.map((c) => {
  const cs = new Set();
  for (const id of c.wordIds) for (const ch of id) if (isHan(ch)) cs.add(ch);
  return {
    id: c.id, name: c.name, short: c.short, description: c.description, level: c.level,
    wordIds: c.wordIds, chars: [...cs],
    sentenceCount: c.wordIds.reduce((n, id) => n + (sentences[id]?.length ?? 0), 0),
    wordsWithSentence: c.wordIds.filter((id) => sentences[id]?.length).length,
  };
});
const strokeIndex = [...strokeChars].filter((c) => !missingStrokes.includes(c)).join('');
const write = (name, data) => writeFileSync(join(OUT, name), JSON.stringify(data));
write('words.json', wordOut);
write('extras.json', extraOut);
write('courses.json', courseOut);
write('chars.json', chars);
write('dialogues.json', dialogues);
write('syllables.json', syll);
write('strokes-index.json', strokeIndex);
write('course.json', course.units);

console.log('Palabras:', allCourseWords.size, '· extras:', extras.size, '· frases:', Object.values(sentences).flat().length, '· diálogos:', dialogues.length);
for (const c of courseOut) console.log(`  ${c.id}: ${c.wordIds.length} palabras, ${c.chars.length} caracteres, ${c.sentenceCount} frases (${c.wordsWithSentence} palabras con frase)`);
console.log('Curso guiado:', course.units.length, 'unidades,', course.units.reduce((n, u) => n + u.sentences.length, 0), 'frases,', course.units.reduce((n, u) => n + u.grammar.length, 0), 'puntos de gramática');
console.log('Caracteres con trazos empaquetados:', strokeIndex.length, '· sílabas:', Object.keys(syll).length);
if (report.reviewed.length) writeFileSync(join(ROOT, 'docs', 'pinyin-review.txt'), report.reviewed.join('\n') + '\n');
if (problems.length) {
  console.error('\nPROBLEMAS:\n' + problems.join('\n'));
  process.exit(1);
}

// Processes data/course.mjs: tokens + pinyin for every Chinese text, and content checks.
import { UNITS } from '../data/course.mjs';
import { annotate } from './lib-sentences.mjs';
import { isHan } from './lib-data.mjs';

/** Proper names allowed in any unit (own characters and places), always glossed on tap. */
export const NAMES = new Set(['安娜', '小明', '李', '西班牙']);
const GAP = '＿';

export function buildCourse(words, extras, hsk1Ids) {
  const errors = [];
  const reviewed = [];
  const known = new Set();
  const seenWords = new Map();
  const ann = (zh, unitId, where) => {
    const a = annotate(zh, words, extras, errors, reviewed);
    for (const t of a.tokens) {
      if (!t.py) continue;
      if (!known.has(t.t) && !NAMES.has(t.t)) errors.push(`Unidad ${unitId} (${where}): «${t.t}» aún no se ha enseñado en «${zh}»`);
    }
    return a;
  };
  const units = [];
  for (const u of UNITS) {
    const flat = u.lessons.flat();
    if (flat.length !== u.words.length || flat.some((w) => !u.words.includes(w))) errors.push(`Unidad ${u.id}: los grupos de lecciones no coinciden con las palabras`);
    for (const w of u.words) {
      if (!words.has(w)) errors.push(`Unidad ${u.id}: «${w}» no está en words.txt`);
      if (seenWords.has(w)) errors.push(`«${w}» se enseña en las unidades ${seenWords.get(w)} y ${u.id}`);
      seenWords.set(w, u.id);
      known.add(w);
    }
    for (const c of u.chars) if (!u.words.some((w) => w.includes(c))) errors.push(`Unidad ${u.id}: el carácter ${c} no está en sus palabras`);
    if (u.chars.length < 2 || u.chars.length > 6) errors.push(`Unidad ${u.id}: debe tener de 2 a 6 caracteres`);
    const grammar = u.grammar.map((g) => {
      if (g.lesson < 0 || g.lesson >= u.lessons.length) errors.push(`Unidad ${u.id}: gramática ${g.id} con lección inválida`);
      return {
        id: `${u.id}-${g.id}`, lesson: g.lesson, title: g.title, tip: g.tip,
        examples: g.examples.map(([zh, es]) => ({ ...ann(zh, u.id, 'ejemplo'), es })),
        gaps: g.gaps.map(([zh, answer, options, es, why]) => {
          const n = (zh.match(/＿/g) ?? []).length;
          if (n !== [...answer].length) errors.push(`Unidad ${u.id}: el hueco de «${zh}» no mide lo que «${answer}»`);
          if (!options.includes(answer)) errors.push(`Unidad ${u.id}: «${answer}» no está entre las opciones de «${zh}»`);
          const full = zh.replace(/＿+/, answer);
          const a = ann(full, u.id, 'hueco');
          for (const o of options) if (o !== answer) ann(o, u.id, 'opción');
          return { zh, full: a.zh, tokens: a.tokens, answer, options, es, why };
        }),
      };
    });
    const sentences = u.sentences.map(([zh, es, alt = {}], i) => {
      const a = ann(zh, u.id, 'frase');
      for (const z of alt.zh ?? []) ann(z, u.id, 'alternativa');
      return { id: `${u.id}-s${i}`, ...a, es, zhAlt: alt.zh ?? [], esAlt: alt.es ?? [] };
    });
    const dialogues = u.dialogues.map((d) => ({
      id: d.id, title: d.title, speakers: d.speakers,
      lines: d.lines.map(([who, zh, es]) => ({ who, ...ann(zh, u.id, 'diálogo'), es })),
      questions: d.questions.map((q) => {
        if (q.answer < 0 || q.answer >= q.options.length) errors.push(`Unidad ${u.id}: respuesta inválida en ${d.id}`);
        return q;
      }),
    }));
    units.push({ id: u.id, book: u.book, title: u.title, es: u.es, words: u.words, lessons: u.lessons, chars: u.chars, grammar, sentences, dialogues });
  }
  const missing = hsk1Ids.filter((w) => !seenWords.has(w));
  if (missing.length) errors.push('Palabras HSK1 sin unidad: ' + missing.join(' '));
  return { units, errors, reviewed };
}
export { isHan, GAP };

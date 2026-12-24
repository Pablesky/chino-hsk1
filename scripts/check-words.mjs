import { loadWords, loadSource, COURSES, checkWordPinyin, pinyinPro, stripTones, toneOf } from './lib-data.mjs';
const words = loadWords();
const forms = new Map();
for (const c of COURSES) for (const w of loadSource(c.source)) forms.set(w.simplified, w.forms);
let bad = 0;
for (const [h] of forms) if (!words.has(h)) { console.log('MISSING', h); bad++; }
for (const w of words.values()) {
  if (!forms.has(w.hanzi)) { console.log('EXTRA', w.hanzi); bad++; continue; }
  if ([...w.hanzi].length !== w.pinyin.length) { console.log('LEN', w.hanzi, w.pinyin); bad++; }
  const r = checkWordPinyin(w, forms.get(w.hanzi)); if (r) { console.log('SRC', w.hanzi, r); bad++; }
  const pp = pinyinPro(w.hanzi);
  const diffs = w.pinyin.map((s,i)=> s.toLowerCase()===pp[i] ? null : `${[...w.hanzi][i]}:${s}≠${pp[i]}`).filter(Boolean);
  if (diffs.length) console.log('PP', w.hanzi, diffs.join(' '));
}
console.log('words', words.size, 'bad', bad);

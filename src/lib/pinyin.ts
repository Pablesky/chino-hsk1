const MARKS: Record<string, [string, number]> = {};
const TABLE: Record<string, string> = { a: 'āáǎà', e: 'ēéěè', i: 'īíǐì', o: 'ōóǒò', u: 'ūúǔù', ü: 'ǖǘǚǜ' };
for (const [b, m] of Object.entries(TABLE)) [...m].forEach((c, i) => (MARKS[c] = [b, i + 1]));

export function toneOf(syl: string): 0 | 1 | 2 | 3 | 4 {
  for (const c of syl.normalize('NFC')) if (MARKS[c]) return MARKS[c][1] as 1 | 2 | 3 | 4;
  return 0;
}
export function stripTones(s: string): string {
  return [...s.normalize('NFC')].map((c) => (MARKS[c] ? MARKS[c][0] : c)).join('').toLowerCase();
}
/** Put a tone mark on a toneless syllable ("ma", 3 → "mǎ"). Uses the standard placement rule. */
export function addTone(base: string, tone: number): string {
  const s = base.replace(/v/g, 'ü');
  if (!tone) return s;
  const idx = (() => {
    for (const v of ['a', 'e']) { const i = s.indexOf(v); if (i >= 0) return i; }
    const ou = s.indexOf('ou'); if (ou >= 0) return ou;
    for (let i = s.length - 1; i >= 0; i--) if ('iouü'.includes(s[i])) return i;
    return -1;
  })();
  if (idx < 0) return s;
  return s.slice(0, idx) + TABLE[s[idx]][tone - 1] + s.slice(idx + 1);
}
/** Join a word's syllables for display: erhua "r" is attached, everything else joined without spaces. */
export function joinPinyin(syl: string[]): string {
  return syl.join('');
}
export const TONE_NAMES = ['neutro', '1.º tono (alto y plano)', '2.º tono (sube)', '3.º tono (baja y sube)', '4.º tono (cae)'];

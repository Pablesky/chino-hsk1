// Pinyin initials and finals with pronunciation hints for Spanish speakers.
export const INITIALS: { i: string; hint: string }[] = [
  { i: 'b', hint: 'como una «p» suave, sin aire (no como la b española)' },
  { i: 'p', hint: '«p» con un golpe de aire' },
  { i: 'm', hint: 'como la m española' },
  { i: 'f', hint: 'como la f española' },
  { i: 'd', hint: 'como una «t» suave, sin aire' },
  { i: 't', hint: '«t» con un golpe de aire' },
  { i: 'n', hint: 'como la n española' },
  { i: 'l', hint: 'como la l española' },
  { i: 'g', hint: 'como una «k» suave, sin aire' },
  { i: 'k', hint: '«k» con un golpe de aire' },
  { i: 'h', hint: 'parecida a la «j» española, pero más suave' },
  { i: 'j', hint: 'entre «ch» y «y», con la lengua plana tras los dientes de abajo' },
  { i: 'q', hint: 'como una «ch» con mucho aire, lengua plana' },
  { i: 'x', hint: 'una «s» muy suave, con la lengua plana (entre s y sh)' },
  { i: 'zh', hint: '«ch» suave con la lengua doblada hacia atrás' },
  { i: 'ch', hint: '«ch» con aire y la lengua doblada hacia atrás' },
  { i: 'sh', hint: 'como «sh» inglesa, lengua doblada hacia atrás' },
  { i: 'r', hint: 'entre la «r» inglesa y la «y» de «yo»' },
  { i: 'z', hint: 'como «ds» en «adsorber», sin aire' },
  { i: 'c', hint: 'como «ts» con un golpe de aire' },
  { i: 's', hint: 'como la s española' },
  { i: 'y', hint: 'como la «i» (yi = «i»)' },
  { i: 'w', hint: 'como la «u» (wu = «u»)' },
  { i: '', hint: 'sílabas sin inicial (a, e, ai, ou…)' },
];

export const FINAL_HINTS: Record<string, string> = {
  e: '«e» con la boca medio cerrada, sonido parecido a «ö» sin redondear',
  ü: 'di «i» con los labios redondeados como para «u» (como la u francesa)',
  v: 'di «i» con los labios redondeados como para «u» (como la u francesa)',
  i: 'tras z, c, s, zh, ch, sh y r no es una «i»: es un zumbido de la consonante',
  ian: 'se dice «ien»',
  en: '«en» con la e neutra (como en inglés «taken»)',
  eng: 'como «en» con la n nasal del fondo (inglés «sung»)',
  ong: '«ung» nasal',
  ui: 'abreviatura de «uei»',
  iu: 'abreviatura de «iou»',
  un: 'tras j, q, x, y se dice «ün»; si no, «uen»',
  er: '«ar» con la lengua doblada hacia arriba',
};

const INITIAL_LIST = INITIALS.map((x) => x.i).filter(Boolean).sort((a, b) => b.length - a.length);
export function splitSyllable(base: string): { initial: string; final: string } {
  for (const i of INITIAL_LIST) if (base.startsWith(i) && base.length > i.length) return { initial: i, final: base.slice(i.length) };
  return { initial: '', final: base };
}

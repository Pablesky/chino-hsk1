// Grading and feedback texts for each exercise.
import { normEs, normZh, word } from './engine';
import type { Exercise } from './types';
import { TONE_NAMES } from '../lib/pinyin';

export type Response = string | string[] | number | boolean;
export interface Verdict { correct: boolean; solution: string; why: string }

const tonesLabel = (t: number) => (t === 0 ? 'tono neutro' : TONE_NAMES[t]);

/** True if the tiles the learner tapped form one of the accepted answers. */
export function checkBuild(ex: Extract<Exercise, { kind: 'build' }>, tiles: string[]): boolean {
  if (ex.dir === 'zh2es') {
    const got = normEs(tiles.join(' '));
    return [ex.sentence.es, ...ex.sentence.esAlt].some((a) => normEs(a) === got);
  }
  const got = normZh(tiles.join(''));
  return [ex.sentence.zh, ...ex.sentence.zhAlt].some((a) => normZh(a) === got);
}

export function grade(ex: Exercise, res: Response): Verdict {
  switch (ex.kind) {
    case 'choose':
    case 'listen': {
      const w = word(ex.word);
      return { correct: res === ex.word, solution: `${w.hanzi} · ${w.pinyin.join('')} · ${w.es}`, why: ex.kind === 'listen' ? 'Escucha otra vez fijándote en los tonos.' : `${w.hanzi} significa «${w.es}».` };
    }
    case 'match':
      return { correct: res === true, solution: '', why: '' };
    case 'build': {
      const ok = checkBuild(ex, res as string[]);
      const s = ex.sentence;
      return { correct: ok, solution: ex.dir === 'zh2es' ? s.es : s.zh, why: ex.dir === 'zh2es' ? `«${s.zh}» = ${s.es}` : `«${s.es}» = ${s.zh}` };
    }
    case 'gap':
      return { correct: res === ex.gap.answer, solution: ex.gap.full, why: ex.gap.why };
    case 'tone':
      return { correct: res === ex.answer, solution: `${ex.reveal} — ${tonesLabel(ex.answer)}`, why: ex.answer === 0 ? 'Sílaba corta y suave: tono neutro.' : `El ${tonesLabel(ex.answer)}.` };
    case 'pinyin': {
      const w = word(ex.word);
      return { correct: res === w.pinyin.join(' '), solution: `${w.hanzi} = ${w.pinyin.join('')}`, why: 'Fíjate en la tilde de cada sílaba: indica el tono.' };
    }
    case 'sound':
      return { correct: res === ex.answer, solution: ex.answer, why: ex.hint };
    case 'dialogue': {
      const q = ex.dialogue.questions[ex.q];
      return { correct: res === q.answer, solution: q.options[q.answer], why: q.why };
    }
    case 'write':
      return { correct: res === true, solution: ex.char, why: res === true ? '' : 'Repasa el orden: de arriba abajo y de izquierda a derecha.' };
    case 'speak':
      return { correct: res === true, solution: ex.zh, why: res === true ? '' : 'Escucha el modelo y repítelo despacio, cuidando los tonos.' };
    default:
      return { correct: true, solution: '', why: '' };
  }
}

/** Exercises that are only shown (not graded). */
export const isInfo = (ex: Exercise) => ex.kind === 'tip' || ex.kind === 'new';

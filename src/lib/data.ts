import wordsJson from '../data/gen/words.json';
import extrasJson from '../data/gen/extras.json';
import coursesJson from '../data/gen/courses.json';
import charsJson from '../data/gen/chars.json';
import dialoguesJson from '../data/gen/dialogues.json';
import syllablesJson from '../data/gen/syllables.json';
import strokesIndex from '../data/gen/strokes-index.json';
import type { Course, Dialogue, Word } from './types';

export const WORDS = wordsJson as unknown as Record<string, Word>;
export const EXTRAS = extrasJson as unknown as Record<string, Word>;
export const COURSES = coursesJson as unknown as Course[];
export const CHARS = charsJson as unknown as Record<string, { words: string[]; strokes: boolean }>;
export const DIALOGUES = dialoguesJson as unknown as Dialogue[];
export const SYLLABLES = syllablesJson as unknown as Record<string, Partial<Record<1 | 2 | 3 | 4, string>>>;
const STROKE_SET = new Set(strokesIndex as unknown as string);
export const hasStrokes = (ch: string) => STROKE_SET.has(ch);

export const TOPICS: Record<string, string> = {
  saludos: 'Saludos', numeros: 'Números', tiempo: 'Fecha y hora', familia: 'Familia', comida: 'Comida',
  compras: 'Compras', lugares: 'Lugares', transporte: 'Transporte', estudios: 'Estudios', trabajo: 'Trabajo',
  casa: 'Casa', salud: 'Salud', clima: 'Clima', acciones: 'Acciones', descripcion: 'Descripción',
  gramatica: 'Gramática', direcciones: 'Direcciones', ocio: 'Ocio', personas: 'Personas', emociones: 'Emociones',
  animales: 'Animales', nombres: 'Nombres', clase: 'Mis palabras de clase',
};

export function courseById(id: string): Course {
  return COURSES.find((c) => c.id === id) ?? COURSES[0];
}

/** Look up a word (course, class words or extras). */
export function lookup(id: string, classWords: Word[] = []): Word | undefined {
  return WORDS[id] ?? classWords.find((w) => w.id === id || w.hanzi === id) ?? EXTRAS[id];
}

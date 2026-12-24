import type { Token } from '../lib/types';

export interface CSentence { id: string; zh: string; es: string; tokens: Token[]; zhAlt: string[]; esAlt: string[] }
export interface CExample { zh: string; es: string; tokens: Token[] }
export interface CGap { zh: string; full: string; tokens: Token[]; answer: string; options: string[]; es: string; why: string }
export interface CGrammar { id: string; lesson: number; title: string; tip: string; examples: CExample[]; gaps: CGap[] }
export interface CDialogueLine { who: 'A' | 'B'; zh: string; es: string; tokens: Token[] }
export interface CQuestion { q: string; options: string[]; answer: number; why: string }
export interface CDialogue { id: string; title: string; speakers: { A: string; B: string }; lines: CDialogueLine[]; questions: CQuestion[] }
export interface CUnit {
  id: number; book: number; title: string; es: string;
  words: string[]; lessons: string[][]; chars: string[];
  grammar: CGrammar[]; sentences: CSentence[]; dialogues: CDialogue[];
}

export type LessonKind = 'pinyin' | 'words' | 'dialogue' | 'review';
export interface LessonDef {
  id: string; // e.g. "u3-l1"
  unit: number;
  index: number;
  kind: LessonKind;
  title: string;
  words: string[]; // new words in this lesson
}

interface Base { key: string; words: string[] } // words: ids practised (for spaced repetition)
export type Exercise = Base & (
  | { kind: 'tip'; title: string; tip: string; examples: CExample[]; audio?: { label: string; text: string }[] }
  | { kind: 'new'; word: string }
  | { kind: 'choose'; mode: 'meaning' | 'hanzi'; word: string; options: string[] }
  | { kind: 'listen'; word: string; options: string[] }
  | { kind: 'match'; mode: 'meaning' | 'pinyin' | 'audio'; pairs: string[] }
  | { kind: 'build'; dir: 'es2zh' | 'zh2es' | 'audio2zh'; sentence: CSentence; tiles: string[] }
  | { kind: 'gap'; gap: CGap }
  | { kind: 'tone'; say: string; show: string; syllable: string; answer: number; options: number[]; reveal: string; hint?: string }
  | { kind: 'pinyin'; word: string; options: string[] }
  | { kind: 'sound'; say: string; answer: string; options: string[]; hint: string }
  | { kind: 'write'; char: string; mode: 'trace' | 'memory'; word: string }
  | { kind: 'speak'; zh: string; es: string; tokens: Token[] }
  | { kind: 'dialogue'; dialogue: CDialogue; q: number }
);
export type ExerciseKind = Exercise['kind'];

/** What the player reports back for each answered exercise. */
export interface Answer { key: string; correct: boolean; skipped?: boolean; words: string[] }

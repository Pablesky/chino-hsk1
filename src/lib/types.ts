export interface Token { t: string; py?: string[] }
export interface Sentence { zh: string; es: string; tokens: Token[] }
export interface Word {
  id: string;
  hanzi: string;
  pinyin: string[];
  pos: string;
  topic: string;
  es: string;
  mw?: string;
  courses?: string[];
  sentences?: Sentence[];
  /** class words only */
  tag?: string;
  custom?: boolean;
  created?: string;
}
export interface Course {
  id: string; name: string; short: string; description: string; level: number;
  wordIds: string[]; chars: string[]; sentenceCount: number; wordsWithSentence: number;
}
export interface DialogueLine { who: 'A' | 'B'; zh: string; es: string; tokens: Token[] }
export interface Dialogue { id: string; title: string; topic: string; speakers: { A: string; B: string }; lines: DialogueLine[] }
export type CardType = 'hz2es' | 'es2hz' | 'audio2es';

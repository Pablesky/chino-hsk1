// One component per exercise type. Gradable exercises report a response through `set` (then the player shows
// "Comprobar") or, for self-checking ones (match, write, speak), call `submit` directly.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Exercise } from '../course/types';
import type { Response } from '../course/grade';
import { word } from '../course/engine';
import { speak, listen, recognitionSupported, RECOGNITION_ERRORS } from '../lib/speech';
import { stripTones } from '../lib/pinyin';
import { getState, update, useAppState } from '../lib/store';
import { Pinyin, SentencePinyin, TokenLine, AudioButtons } from '../components/ui';
import { WriterQuiz } from '../components/WriterQuiz';
import { sfx } from '../lib/sfx';
import type { Token } from '../lib/types';

export interface ExProps {
  ex: Exercise;
  locked: boolean; // feedback is being shown
  response: Response | null;
  set: (r: Response | null) => void;
  submit: (r: Response, opts?: { skipped?: boolean }) => void;
  onWord: (id: string) => void; // open the word sheet
}

const rate = () => getState().settings.rate;
/** Whether to show pinyin for a word, following the setting (always / only new words / never). */
export function usePinyinFor() {
  const s = useAppState();
  // "Solo en palabras nuevas": pinyin stays until the word is learned (recalled well for at least a week).
  return (w: string) => s.settings.pinyin === 'siempre' || (s.settings.pinyin === 'nuevas' && !(s.words[w] && s.words[w].state === 2 && s.words[w].stability >= 7));
}

function Prompt({ children }: { children: preact.ComponentChildren }) {
  return <h2 class="ex-prompt">{children}</h2>;
}
function BigPlay({ text, auto = true, label = 'Escuchar' }: { text: string; auto?: boolean; label?: string }) {
  useEffect(() => { if (auto) speak(text, rate()); }, [text]);
  return (
    <div class="row" style={{ justifyContent: 'center', gap: '14px' }}>
      <button class="big-play" aria-label={label} data-testid="play" onClick={() => speak(text, rate())}>🔊</button>
      <button class="icon-btn slow" aria-label="Más despacio" onClick={() => speak(text, 0.55)}>🐢</button>
    </div>
  );
}
function Options<T extends string | number>({ items, value, set, locked, render, cols = 1, testid = 'options' }: { items: T[]; value: Response | null; set: (v: T) => void; locked: boolean; render: (v: T) => preact.ComponentChildren; cols?: number; testid?: string }) {
  return (
    <div class="opts" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} data-testid={testid}>
      {items.map((it) => (
        <button key={String(it)} class={'opt' + (value === it ? ' sel' : '')} disabled={locked} onClick={() => { sfx.tap(); set(it); }}>{render(it)}</button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- info cards
export function NewWord({ ex }: ExProps & { ex: Extract<Exercise, { kind: 'new' }> }) {
  const w = word(ex.word);
  useEffect(() => { speak(w.hanzi, rate()); }, [ex.word]);
  return (
    <div class="center" data-testid="ex-new">
      <div class="badge">✨ Palabra nueva</div>
      <div class="han new-hz">{w.hanzi}</div>
      <div style={{ fontSize: '28px' }}><Pinyin syl={w.pinyin} /></div>
      <div class="new-es"><span class="muted small">{w.pos}</span> {w.es}</div>
      {w.mw && <div class="small muted">Clasificador: <span class="han">{w.mw}</span></div>}
      <div style={{ marginTop: '16px' }}><AudioButtons text={w.hanzi} /></div>
    </div>
  );
}

export function Tip({ ex }: ExProps & { ex: Extract<Exercise, { kind: 'tip' }> }) {
  return (
    <div data-testid="ex-tip">
      <div class="badge">💡 Gramática y pronunciación</div>
      <h2 style={{ margin: '8px 0' }}>{ex.title}</h2>
      <p class="tip-text">{ex.tip}</p>
      {ex.audio && (
        <div class="row" style={{ gap: '8px' }}>
          {ex.audio.map((a) => <button key={a.label} class="btn" onClick={() => speak(a.text, rate())}>🔊 <Pinyin syl={[a.label]} /></button>)}
        </div>
      )}
      {ex.examples.map((e, i) => (
        <div class="example" key={i}>
          <div class="row" style={{ alignItems: 'flex-start' }}>
            <div class="grow">
              <div class="zh han">{e.zh}</div>
              <div class="small"><SentencePinyin tokens={e.tokens} /></div>
              <div class="muted small">{e.es}</div>
            </div>
            <AudioButtons text={e.zh} />
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- choose / listen
export function Choose(p: ExProps & { ex: Extract<Exercise, { kind: 'choose' }> }) {
  const { ex, response, set, locked } = p;
  const w = word(ex.word);
  const showPy = usePinyinFor();
  if (ex.mode === 'meaning') {
    return (
      <div data-testid="ex-choose">
        <Prompt>¿Qué significa?</Prompt>
        <div class="center">
          <button class="hz-prompt han" onClick={() => speak(w.hanzi, rate())}>{w.hanzi}</button>
          {showPy(ex.word) && <div style={{ fontSize: '22px' }}><Pinyin syl={w.pinyin} /></div>}
        </div>
        <Options items={ex.options} value={response} set={set} locked={locked} render={(o) => word(o).es} />
      </div>
    );
  }
  return (
    <div data-testid="ex-choose">
      <Prompt>¿Cómo se dice «{w.es}»?</Prompt>
      <Options items={ex.options} value={response} set={(o) => { set(o); speak(word(o).hanzi, rate()); }} locked={locked} cols={2}
        render={(o) => <span class="opt-hz"><span class="han">{word(o).hanzi}</span>{showPy(o) && <small><Pinyin syl={word(o).pinyin} /></small>}</span>} />
    </div>
  );
}

export function Listen(p: ExProps & { ex: Extract<Exercise, { kind: 'listen' }> }) {
  const { ex, response, set, locked } = p;
  return (
    <div data-testid="ex-listen">
      <Prompt>Escucha y elige lo que oyes</Prompt>
      <BigPlay text={word(ex.word).hanzi} />
      <Options items={ex.options} value={response} set={set} locked={locked} cols={2}
        render={(o) => <span class="opt-hz"><span class="han">{word(o).hanzi}</span>{locked && <small><Pinyin syl={word(o).pinyin} /></small>}</span>} />
    </div>
  );
}

// ---------------------------------------------------------------- match pairs
export function Match({ ex, submit, locked }: ExProps & { ex: Extract<Exercise, { kind: 'match' }> }) {
  const left = useMemo(() => [...ex.pairs], [ex.key]);
  const right = useMemo(() => [...ex.pairs].sort((a, b) => (word(a).es + a).localeCompare(word(b).es + b)).reverse(), [ex.key]);
  const [selL, setSelL] = useState<string | null>(null);
  const [selR, setSelR] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [bad, setBad] = useState<string[]>([]);
  const mistakes = useRef(0);
  useEffect(() => {
    if (!selL || !selR) return;
    if (selL === selR) {
      sfx.tap();
      const nd = [...done, selL];
      setDone(nd);
      if (nd.length === ex.pairs.length) setTimeout(() => submit(mistakes.current <= 1), 250);
    } else {
      mistakes.current++;
      setBad([selL, selR]);
      setTimeout(() => setBad([]), 500);
    }
    setSelL(null); setSelR(null);
  }, [selL, selR]);
  const leftLabel = (w: string) => ex.mode === 'audio' ? '🔊' : <span class="han" style={{ fontSize: '24px' }}>{word(w).hanzi}</span>;
  const rightLabel = (w: string) => ex.mode === 'meaning' ? word(w).es : ex.mode === 'pinyin' ? <Pinyin syl={word(w).pinyin} /> : <span class="han" style={{ fontSize: '24px' }}>{word(w).hanzi}</span>;
  const cls = (w: string, side: 'l' | 'r') => 'pair' + (done.includes(w) ? ' ok' : '') + (bad.includes(w) && ((side === 'l' && w === bad[0]) || (side === 'r' && w === bad[1])) ? ' bad' : '') + ((side === 'l' ? selL : selR) === w ? ' sel' : '');
  return (
    <div data-testid="ex-match">
      <Prompt>{ex.mode === 'audio' ? 'Une cada audio con su hanzi' : ex.mode === 'pinyin' ? 'Une cada hanzi con su pinyin' : 'Une cada hanzi con su significado'}</Prompt>
      <div class="match">
        <div>{left.map((w) => (
          <button key={w} class={cls(w, 'l')} disabled={locked || done.includes(w)} data-pair={w}
            onClick={() => { if (ex.mode === 'audio' || ex.mode === 'pinyin') speak(word(w).hanzi, rate()); setSelL(w); }}>{leftLabel(w)}</button>
        ))}</div>
        <div>{right.map((w) => (
          <button key={w} class={cls(w, 'r')} disabled={locked || done.includes(w)} data-pair={w} onClick={() => setSelR(w)}>{rightLabel(w)}</button>
        ))}</div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- build with tiles
export function Build({ ex, set, locked, onWord }: ExProps & { ex: Extract<Exercise, { kind: 'build' }> }) {
  const [chosen, setChosen] = useState<number[]>([]);
  const showPy = usePinyinFor();
  useEffect(() => { setChosen([]); }, [ex.key]);
  useEffect(() => { set(chosen.length ? chosen.map((i) => ex.tiles[i]) : null); }, [chosen]);
  const zhTiles = ex.dir !== 'zh2es';
  const tile = (t: string) => zhTiles ? (
    <span class="opt-hz"><span class="han">{t}</span>{showPy(t) && word(t) && <small><Pinyin syl={word(t).pinyin} /></small>}</span>
  ) : t;
  return (
    <div data-testid="ex-build">
      {ex.dir === 'es2zh' && (<><Prompt>Traduce al chino</Prompt><div class="es-prompt">{ex.sentence.es}</div></>)}
      {ex.dir === 'zh2es' && (
        <>
          <Prompt>Traduce al español</Prompt>
          <div class="row" style={{ alignItems: 'flex-end' }}>
            <AudioButtons text={ex.sentence.zh} />
            <div class="grow"><TokenLine tokens={ex.sentence.tokens} showPinyin={getState().settings.pinyin !== 'nunca'} onTap={(t) => onWord(t.t)} /></div>
          </div>
        </>
      )}
      {ex.dir === 'audio2zh' && (<><Prompt>Escribe lo que oyes</Prompt><BigPlay text={ex.sentence.zh} /></>)}
      <div class="answer-line" data-testid="answer">
        {chosen.map((i) => (
          <button key={i} class="tile" disabled={locked} onClick={() => { sfx.tap(); setChosen(chosen.filter((x) => x !== i)); }}>{tile(ex.tiles[i])}</button>
        ))}
      </div>
      <div class="bank" data-testid="bank">
        {ex.tiles.map((t, i) => (
          <button key={i} class={'tile' + (chosen.includes(i) ? ' used' : '')} disabled={locked || chosen.includes(i)}
            onClick={() => { sfx.tap(); if (zhTiles) speak(t, rate()); setChosen([...chosen, i]); }}>{tile(t)}</button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- gap fill
export function Gap({ ex, response, set, locked, onWord }: ExProps & { ex: Extract<Exercise, { kind: 'gap' }> }) {
  const parts = ex.gap.zh.split(/＿+/);
  const showPy = usePinyinFor();
  return (
    <div data-testid="ex-gap">
      <Prompt>Completa la frase</Prompt>
      <div class="gap-line han">
        {parts[0]}<span class={'gap-slot' + (response ? ' filled' : '')}>{(response as string) ?? '\u3000'}</span>{parts[1]}
      </div>
      <div class="muted center">{ex.gap.es}</div>
      <Options items={ex.gap.options} value={response} set={set} locked={locked} cols={3}
        render={(o) => <span class="opt-hz"><span class="han">{o}</span>{showPy(o) && word(o) && <small><Pinyin syl={word(o).pinyin} /></small>}</span>} />
      {locked && <div style={{ marginTop: '8px' }}><TokenLine tokens={ex.gap.tokens} showPinyin onTap={(t) => onWord(t.t)} /></div>}
    </div>
  );
}

// ---------------------------------------------------------------- tones and sounds
const TONE_LABEL = ['neutro', 'ˉ 1.º', 'ˊ 2.º', 'ˇ 3.º', 'ˋ 4.º'];
export function Tone({ ex, response, set, locked }: ExProps & { ex: Extract<Exercise, { kind: 'tone' }> }) {
  return (
    <div data-testid="ex-tone">
      <Prompt>{ex.hint ?? '¿Qué tono oyes?'}</Prompt>
      {ex.show && <div class="center han" style={{ fontSize: '48px' }}>{ex.show}</div>}
      <div class="center" style={{ fontSize: '24px', fontWeight: 700 }}>{locked ? <Pinyin syl={[ex.reveal]} /> : ex.syllable}</div>
      <BigPlay text={ex.say} />
      <Options items={ex.options} value={response} set={set} locked={locked} cols={ex.options.length}
        render={(t) => <span class={'t' + t} style={{ fontWeight: 800 }}>{TONE_LABEL[t]}</span>} testid="tone-options" />
    </div>
  );
}
export function PinyinChoice({ ex, response, set, locked }: ExProps & { ex: Extract<Exercise, { kind: 'pinyin' }> }) {
  const w = word(ex.word);
  return (
    <div data-testid="ex-pinyin">
      <Prompt>Escucha y elige el pinyin correcto</Prompt>
      <div class="center han" style={{ fontSize: '48px' }}>{w.hanzi}</div>
      <BigPlay text={w.hanzi} />
      <Options items={ex.options} value={response} set={set} locked={locked} render={(o) => <Pinyin syl={o.split(' ')} />} />
    </div>
  );
}
export function Sound({ ex, response, set, locked }: ExProps & { ex: Extract<Exercise, { kind: 'sound' }> }) {
  return (
    <div data-testid="ex-sound">
      <Prompt>¿Qué sílaba oyes? (sin fijarte en el tono)</Prompt>
      <BigPlay text={ex.say} />
      <Options items={ex.options} value={response} set={set} locked={locked} cols={ex.options.length} render={(o) => <b style={{ fontSize: '22px' }}>{o}</b>} />
    </div>
  );
}

// ---------------------------------------------------------------- writing
export function Write({ ex, submit }: ExProps & { ex: Extract<Exercise, { kind: 'write' }> }) {
  const w = word(ex.word);
  const [mistakes, setMistakes] = useState<number | null>(null);
  return (
    <div data-testid="ex-write">
      <Prompt>{ex.mode === 'trace' ? 'Escribe el carácter siguiendo la guía' : 'Escribe el carácter de memoria'}</Prompt>
      <div class="center small">
        {w && <><b class="han">{ex.mode === 'trace' ? w.hanzi : w.hanzi.replace(ex.char, '＿')}</b> · <Pinyin syl={w.pinyin} /> · {w.es}</>}
      </div>
      <WriterQuiz ch={ex.char} mode={ex.mode} onDone={(m) => {
        setMistakes(m);
        update((st) => { const r = (st.chars[ex.char] ??= { quizzes: 0, mistakes: 0, last: '' }); r.quizzes++; r.mistakes += m; });
        setTimeout(() => submit(m <= (ex.mode === 'trace' ? 3 : 4)), 600);
      }} />
      <p class="center small muted">{mistakes === null ? (ex.mode === 'trace' ? 'Traza cada trazo encima del gris. Si fallas, verás una pista.' : 'Tras 3 fallos verás una pista.') : `Fallos: ${mistakes}`}</p>
      <button class="btn ghost block" onClick={() => submit(false, { skipped: true })}>Ahora no puedo escribir</button>
    </div>
  );
}

// ---------------------------------------------------------------- speaking
const clean = (s: string) => s.replace(/[\s，。？！、,.?!—「」"“”'‘’：:；;]/g, '');
export function Speak({ ex, submit, locked, onWord }: ExProps & { ex: Extract<Exercise, { kind: 'speak' }> }) {
  const [state, setState] = useState<'idle' | 'listening' | 'heard'>('idle');
  const [heard, setHeard] = useState<{ text: string; py: string } | null>(null);
  const [error, setError] = useState('');
  const supported = recognitionSupported();
  const skip = () => {
    update((st) => { st.speakOffUntil = Date.now() + 60 * 60 * 1000; });
    submit(false, { skipped: true });
  };
  async function go() {
    setError(''); setState('listening');
    try {
      const alts = await listen().promise;
      if (!alts.length) { setError(RECOGNITION_ERRORS['no-speech']); setState('idle'); return; }
      const { pinyin } = await import('pinyin-pro');
      const target = clean(ex.zh);
      const exact = alts.find((a) => clean(a) === target);
      const best = exact ?? alts[0];
      const py = pinyin(clean(best), { toneSandhi: true });
      const near = stripTones(py).replace(/\s/g, '') === stripTones(pinyin(target, { toneSandhi: true })).replace(/\s/g, '');
      setHeard({ text: best, py });
      setState('heard');
      update((st) => { st.speech.total++; if (exact || near) st.speech.right++; });
      submit(!!(exact || near));
    } catch (e) {
      const code = (e as Error).message;
      setError(RECOGNITION_ERRORS[code] ?? 'No se ha podido usar el reconocimiento de voz.');
      setState('idle');
    }
  }
  return (
    <div data-testid="ex-speak">
      <Prompt>Di esta frase en voz alta</Prompt>
      <div class="row" style={{ alignItems: 'flex-end' }}>
        <AudioButtons text={ex.zh} />
        <div class="grow"><TokenLine tokens={ex.tokens as Token[]} showPinyin onTap={(t) => onWord(t.t)} /></div>
      </div>
      <div class="muted">{ex.es}</div>
      {!supported && <div class="banner">Este navegador no reconoce la voz. Usa Chrome en Android, o salta este ejercicio.</div>}
      {supported && (
        <button class="btn primary big mic" style={{ marginTop: '14px' }} disabled={locked || state === 'listening'} onClick={go} data-testid="mic">
          {state === 'listening' ? '🎙️ Te escucho…' : '🎤 Pulsa y habla'}
        </button>
      )}
      {error && <div class="banner">{error}</div>}
      {heard && <div class="example"><span class="small muted">He oído:</span> <span class="han">{heard.text}</span> <span class="pinyin small">{heard.py}</span></div>}
      {!locked && <button class="btn ghost block" data-testid="skip-speak" onClick={skip}>Ahora no puedo hablar</button>}
    </div>
  );
}

// ---------------------------------------------------------------- dialogue
export function Dialogue({ ex, response, set, locked, onWord }: ExProps & { ex: Extract<Exercise, { kind: 'dialogue' }> }) {
  const d = ex.dialogue;
  const q = d.questions[ex.q];
  const [playing, setPlaying] = useState(-1);
  async function playAll() {
    for (let i = 0; i < d.lines.length; i++) { setPlaying(i); await speak(d.lines[i].zh, rate()); await new Promise((r) => setTimeout(r, 300)); }
    setPlaying(-1);
  }
  return (
    <div data-testid="ex-dialogue">
      <Prompt>Lee o escucha el diálogo y responde</Prompt>
      <div class="row small"><b class="grow">{d.title}</b><button class="btn" onClick={playAll}>▶︎ Escuchar</button></div>
      <div class="dlg">
        {d.lines.map((l, i) => (
          <div key={i} class={'line ' + l.who}>
            <button class="icon-btn" aria-label="Escuchar frase" style={playing === i ? { background: 'var(--accent-soft)' } : {}} onClick={() => speak(l.zh, rate())}>🔊</button>
            <div class="bubble">
              <div class="who han">{d.speakers[l.who]}</div>
              <TokenLine tokens={l.tokens} showPinyin={getState().settings.pinyin !== 'nunca'} onTap={(t) => onWord(t.t)} />
              {locked && <div class="small muted">{l.es}</div>}
            </div>
          </div>
        ))}
      </div>
      <div class="q">{q.q}</div>
      <Options items={q.options.map((_, i) => i)} value={response} set={set} locked={locked} render={(i) => <span class="han-mix">{q.options[i]}</span>} />
    </div>
  );
}

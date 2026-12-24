import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { buildLesson, buildPractice, lessonById, registerClassWords, reviewWords, UNITS, unit, UNIT0 } from '../course/engine';
import { grade, isInfo, type Response, type Verdict } from '../course/grade';
import { finishLesson, introduce, knownWords, recordAnswer, todayXp } from '../course/progress';
import type { Exercise, ExerciseKind } from '../course/types';
import { getState, update, useAppState } from '../lib/store';
import { sfx } from '../lib/sfx';
import { WordSheet } from '../components/ui';
import { WORDS } from '../lib/data';
import { Mascot } from '../components/Mascot';
import * as X from './exercises';

const COACH: Partial<Record<ExerciseKind, string>> = {
  new: 'Palabra nueva: escúchala (🔊), fíjate en el pinyin y pulsa «Continuar».',
  tip: 'Antes de practicar algo nuevo verás una explicación corta. Toca 🔊 para oír los ejemplos.',
  choose: 'Elige una respuesta y pulsa «Comprobar». Verás al momento si está bien y por qué.',
  listen: 'Escucha (puedes repetir o ir despacio con 🐢) y elige lo que oyes.',
  match: 'Toca un elemento de la izquierda y luego su pareja de la derecha.',
  build: 'Toca las fichas en orden para formar la frase. Toca una ficha de arriba para quitarla.',
  gap: 'Elige la palabra que falta.',
  tone: 'Escucha y elige el tono: 1.º alto, 2.º sube, 3.º baja y sube, 4.º cae.',
  write: 'Dibuja con el dedo cada trazo, en orden. La página no se mueve mientras escribes.',
  speak: 'Pulsa el micrófono y di la frase. Si no puedes hablar ahora, pulsa «Ahora no puedo hablar».',
  dialogue: 'Toca cualquier palabra para ver su pinyin y significado. Después responde a la pregunta.',
};

export type SessionKind = 'repaso' | 'escuchar' | 'hablar' | 'prueba';

function buildSession(lessonId?: string, session?: SessionKind): { title: string; list: Exercise[] } {
  const s = getState();
  registerClassWords(s.classWords);
  if (lessonId) {
    const def = lessonById(lessonId);
    if (!def) return { title: '', list: [] };
    const seed = String(s.lessons[lessonId]?.times ?? 0);
    const u = def.unit === 0 ? UNIT0 : unit(def.unit);
    return { title: `${u.title} · ${def.title}`, list: buildLesson(def, { seed }) };
  }
  const known = knownWords(s);
  const seed = String(Date.now());
  if (session === 'prueba') {
    const ws = UNITS.filter((u) => u.id < s.startUnit).flatMap((u) => u.words);
    const pickN = [...ws].sort(() => Math.random() - 0.5).slice(0, 10);
    return { title: 'Prueba rápida', list: buildPractice('review', pickN, ws, seed) };
  }
  const ws = reviewWords({ cards: s.words, max: session === 'repaso' ? 8 : 10 });
  const kind = session === 'escuchar' ? 'listen' : session === 'hablar' ? 'speak' : 'review';
  const title = session === 'escuchar' ? 'Escuchar' : session === 'hablar' ? 'Hablar' : 'Repaso';
  return { title, list: ws.length >= 3 ? buildPractice(kind, ws, known, seed) : [] };
}

export function Lesson({ lessonId, session }: { lessonId?: string; session?: SessionKind }) {
  const s = useAppState();
  const built = useMemo(() => buildSession(lessonId, session), [lessonId, session]);
  const [queue, setQueue] = useState<Exercise[]>(() => built.list.filter((e) => !(e.kind === 'speak' && getState().speakOffUntil > Date.now())));
  const [i, setI] = useState(0);
  const [response, setResponse] = useState<Response | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [sheet, setSheet] = useState<string | null>(null);
  const [summary, setSummary] = useState<null | { xp: number; acc: number; ms: number; words: number; goalHit: boolean }>(null);
  const firstTry = useRef(new Map<string, boolean>());
  const skipped = useRef(new Set<string>());
  const repeats = useRef(new Map<string, number>());
  const t0 = useRef(Date.now());
  const ex = queue[i];

  useEffect(() => { setResponse(null); setVerdict(null); }, [i]);

  if (!built.list.length) {
    return (
      <div class="card center" style={{ marginTop: '40px' }}>
        <Mascot mood="sad" />
        <p>{session ? 'Todavía no tienes palabras para esta práctica. ¡Haz primero alguna lección!' : 'Lección no encontrada.'}</p>
        <a class="btn primary block" href="#/">Volver al camino</a>
      </div>
    );
  }

  function record(e: Exercise, correct: boolean, wasSkipped = false) {
    if (firstTry.current.has(e.key) || skipped.current.has(e.key)) return;
    if (wasSkipped) { skipped.current.add(e.key); return; }
    firstTry.current.set(e.key, correct);
    update((st) => recordAnswer(st, { key: e.key, correct, words: e.words }));
  }

  function check(res: Response = response!, opts: { skipped?: boolean } = {}) {
    if (!ex) return;
    if (opts.skipped) {
      record(ex, false, true);
      setVerdict({ correct: true, solution: '', why: ex.kind === 'speak' ? 'Sin problema: desactivamos los ejercicios de hablar durante una hora.' : 'Ejercicio saltado.' });
      return;
    }
    const v = grade(ex, res);
    setVerdict(v);
    record(ex, v.correct);
    if (v.correct) sfx.right();
    else {
      sfx.wrong();
      const n = repeats.current.get(ex.key) ?? 0;
      if (n < 2) { repeats.current.set(ex.key, n + 1); setQueue((q) => [...q, ex]); }
    }
  }

  function next() {
    if (ex && ex.kind === 'new') update((st) => introduce(st, ex.words));
    if (i + 1 < queue.length) { setI(i + 1); return; }
    finish();
  }

  function finish() {
    const graded = [...firstTry.current.values()];
    const ok = graded.filter(Boolean).length;
    const ms = Date.now() - t0.current;
    const newWords = built.list.filter((e) => e.kind === 'new').length;
    let xp = 0;
    const before = todayXp(getState());
    update((st) => { xp = finishLesson(st, { lessonId, firstTryCorrect: ok, graded: graded.length, ms, newWords: [] }); });
    sfx.done();
    const goal = getState().settings.dailyXp;
    setSummary({ xp, acc: graded.length ? Math.round((ok / graded.length) * 100) : 100, ms, words: newWords, goalHit: before < goal && before + xp >= goal });
  }

  function exit() {
    if (i === 0 || confirm('¿Salir de la lección? Se perderá el avance de esta lección.')) location.hash = session ? '#/practicar' : '#/';
  }

  if (summary) {
    const mm = Math.floor(summary.ms / 60000), ss = Math.round((summary.ms % 60000) / 1000);
    return (
      <div class="summary center" data-testid="summary">
        <Mascot mood="wow" size={120} />
        <h1>{session ? '¡Práctica terminada!' : '¡Lección completada!'}</h1>
        <div class="stats" style={{ marginTop: '12px' }}>
          <div class="stat"><b data-testid="xp">+{summary.xp}</b><span>XP</span></div>
          <div class="stat"><b>{summary.acc} %</b><span>aciertos</span></div>
          <div class="stat"><b>{mm}:{String(ss).padStart(2, '0')}</b><span>tiempo</span></div>
        </div>
        {summary.words > 0 && <p>Palabras nuevas: <b>{summary.words}</b></p>}
        {summary.goalHit && <div class="banner ok">🎯 ¡Has cumplido tu objetivo diario!</div>}
        <a class="btn primary big" href={session ? '#/practicar' : '#/'} data-testid="summary-continue">Continuar</a>
      </div>
    );
  }

  // Exposed for the end-to-end test driver (read-only).
  (window as unknown as { __chinoEx?: Exercise }).__chinoEx = ex;
  (window as unknown as { __chinoWords?: unknown }).__chinoWords = WORDS;
  const info = ex && isInfo(ex);
  const selfChecking = ex && (ex.kind === 'match' || ex.kind === 'write' || ex.kind === 'speak');
  const coachText = ex && !s.coach[ex.kind] ? COACH[ex.kind] : undefined;
  const props: X.ExProps = { ex, locked: !!verdict, response, set: setResponse, submit: (r, o) => check(r, o), onWord: setSheet };
  const body = (() => {
    switch (ex.kind) {
      case 'new': return <X.NewWord {...props} ex={ex} />;
      case 'tip': return <X.Tip {...props} ex={ex} />;
      case 'choose': return <X.Choose {...props} ex={ex} />;
      case 'listen': return <X.Listen {...props} ex={ex} />;
      case 'match': return <X.Match {...props} ex={ex} />;
      case 'build': return <X.Build {...props} ex={ex} />;
      case 'gap': return <X.Gap {...props} ex={ex} />;
      case 'tone': return <X.Tone {...props} ex={ex} />;
      case 'pinyin': return <X.PinyinChoice {...props} ex={ex} />;
      case 'sound': return <X.Sound {...props} ex={ex} />;
      case 'write': return <X.Write {...props} ex={ex} />;
      case 'speak': return <X.Speak {...props} ex={ex} />;
      case 'dialogue': return <X.Dialogue {...props} ex={ex} />;
    }
  })();
  return (
    <div class="player" data-testid="player" data-kind={ex.kind}>
      <div class="player-top">
        <button class="close" aria-label="Salir" onClick={exit} data-testid="exit">✕</button>
        <div class="progress grow" aria-label="Progreso de la lección"><i style={{ width: `${(i / queue.length) * 100}%` }} /></div>
        <span class="small muted">{built.title}</span>
      </div>
      {coachText && (
        <div class="coach" role="note" data-testid="coach">
          <Mascot size={44} />
          <span class="grow">{coachText}</span>
          <button class="btn" onClick={() => update((st) => { st.coach[ex.kind] = true; })}>Entendido</button>
        </div>
      )}
      <div class="ex-body" key={`${ex.key}-${i}`}>{body}</div>
      <div class={'footer' + (verdict ? (verdict.correct ? ' good' : ' bad') : '')} data-testid="footer">
        {verdict && (verdict.solution || verdict.why || verdict.correct) && (
          <div class="verdict" data-testid="verdict" data-correct={String(verdict.correct)}>
            <b>{verdict.correct ? pickPraise(i) : 'Solución:'}</b>
            {!verdict.correct && <div class="han-mix" style={{ fontSize: '19px' }}>{verdict.solution}</div>}
            {verdict.why && <div class="small">{verdict.why}</div>}
          </div>
        )}
        {info ? (
          <button class="btn primary big" data-testid="continue" onClick={next}>Continuar</button>
        ) : verdict ? (
          <button class="btn big primary" data-testid="continue" onClick={next}>Continuar</button>
        ) : selfChecking ? null : (
          <button class="btn primary big" data-testid="check" disabled={response === null} onClick={() => check()}>Comprobar</button>
        )}
      </div>
      {sheet && <WordSheet id={sheet} onClose={() => setSheet(null)} />}
    </div>
  );
}
const PRAISE = ['¡Bien!', '¡Muy bien!', '¡Correcto!', '¡Genial! 很好！', '¡Eso es!'];
const pickPraise = (i: number) => PRAISE[i % PRAISE.length];

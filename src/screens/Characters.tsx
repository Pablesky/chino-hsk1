import { useEffect, useRef, useState } from 'preact/hooks';
import HanziWriter from 'hanzi-writer';
import { update, useAppState } from '../lib/store';
import { CHARS, courseById, hasStrokes, lookup } from '../lib/data';
import { dayKey } from '../lib/date';
import { speak } from '../lib/speech';
import { Pinyin, TopBar, WordSheet } from '../components/ui';

/** Stroke data for every character the app uses, in one bundle precached by the service worker (works offline). */
let bundle: Promise<Record<string, unknown>> | null = null;
export function loadStrokes(ch: string): Promise<unknown> {
  bundle ??= fetch(new URL('strokes.json', document.baseURI).href).then((r) => {
    if (!r.ok) throw new Error('Sin datos de trazos');
    return r.json();
  });
  bundle.catch(() => { bundle = null; });
  return bundle.then((b) => {
    if (!b[ch]) throw new Error('Sin datos de trazos');
    return b[ch];
  });
}

function GridLines() {
  return (
    <svg class="grid-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <g stroke="#eadfcd" stroke-width="0.4" stroke-dasharray="2 2">
        <line x1="0" y1="0" x2="100" y2="100" /><line x1="100" y1="0" x2="0" y2="100" />
        <line x1="50" y1="0" x2="50" y2="100" /><line x1="0" y1="50" x2="100" y2="50" />
      </g>
    </svg>
  );
}

function Writer({ ch }: { ch: string }) {
  const host = useRef<HTMLDivElement>(null);
  const writer = useRef<HanziWriter | null>(null);
  const [mode, setMode] = useState<'view' | 'quiz'>('view');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const mistakes = useRef(0);

  useEffect(() => {
    const el = host.current!;
    el.querySelectorAll('svg.hw').forEach((n) => n.remove());
    const size = el.clientWidth || 300;
    setErr('');
    setMsg('');
    setMode('view');
    const w = HanziWriter.create(el, ch, {
      width: size, height: size, padding: 14,
      showOutline: true, strokeAnimationSpeed: 1, delayBetweenStrokes: 250,
      strokeColor: '#1f1b16', radicalColor: '#b3261e', outlineColor: '#e4dccf', drawingColor: '#0067a3',
      drawingWidth: 22, showHintAfterMisses: 2, highlightOnComplete: true, highlightColor: '#1b7a43',
      charDataLoader: (c, onLoad, onError) => { loadStrokes(c).then((d) => onLoad(d as never)).catch((e) => { setErr('No hay datos de trazos para este carácter.'); onError(e); }); },
    });
    el.querySelector('svg:not(.grid-lines)')?.classList.add('hw');
    writer.current = w;
    // Prevent the page from scrolling while drawing (Android Chrome).
    const stop = (e: TouchEvent) => e.preventDefault();
    el.addEventListener('touchmove', stop, { passive: false });
    el.addEventListener('touchstart', stop, { passive: false });
    return () => {
      el.removeEventListener('touchmove', stop);
      el.removeEventListener('touchstart', stop);
      el.querySelectorAll('svg:not(.grid-lines)').forEach((n) => n.remove());
    };
  }, [ch]);

  function animate() {
    const w = writer.current!;
    setMode('view');
    w.cancelQuiz();
    w.showCharacter();
    w.animateCharacter();
    setMsg('');
  }
  function quiz() {
    const w = writer.current!;
    setMode('quiz');
    mistakes.current = 0;
    setMsg('Escribe el carácter trazo a trazo con el dedo. Tras 2 fallos verás una pista.');
    w.hideCharacter();
    w.quiz({
      onMistake: () => { mistakes.current++; },
      onComplete: (sum: { totalMistakes: number }) => {
        setMsg(sum.totalMistakes === 0 ? '¡Perfecto! 很好！' : `¡Hecho! Fallos: ${sum.totalMistakes}`);
        setMode('view');
        update((st) => {
          const r = (st.chars[ch] ??= { quizzes: 0, mistakes: 0, last: '' });
          r.quizzes++; r.mistakes += sum.totalMistakes; r.last = dayKey();
        });
      },
    });
  }
  return (
    <div>
      <div class="writer-wrap">
        <div class="writer" ref={host} data-testid="writer" data-mode={mode}><GridLines /></div>
      </div>
      {err && <div class="banner">{err}</div>}
      <p class="center small" data-testid="writer-msg" style={{ minHeight: '22px' }}>{msg}</p>
      <div class="row" style={{ gap: '8px' }}>
        <button class="btn grow" onClick={animate}>▶︎ Ver orden</button>
        <button class="btn primary grow" data-testid="start-quiz" onClick={quiz}>✍️ Escribir</button>
        <button class="btn" onClick={() => writer.current?.showOutline()} aria-label="Mostrar contorno">◌</button>
      </div>
    </div>
  );
}

export function Characters({ ch }: { ch?: string }) {
  const s = useAppState();
  const course = courseById(s.settings.courseId);
  const [open, setOpen] = useState<string | null>(null);
  if (ch) {
    const info = CHARS[ch];
    const classUses = s.classWords.filter((w) => w.hanzi.includes(ch));
    const words = [...(info?.words ?? []).map((id) => lookup(id)!).filter(Boolean), ...classUses];
    const reading = words.find((w) => w.hanzi === ch)?.pinyin ?? words[0]?.pinyin.slice([...words[0].hanzi].indexOf(ch), [...words[0].hanzi].indexOf(ch) + 1);
    const idx = course.chars.indexOf(ch);
    const prev = idx > 0 ? course.chars[idx - 1] : null;
    const next = idx >= 0 && idx < course.chars.length - 1 ? course.chars[idx + 1] : null;
    return (
      <div>
        <TopBar title={`Carácter ${ch}`} back="#/caracteres" />
        <div class="row" style={{ justifyContent: 'center', marginBottom: '8px' }}>
          {reading && <span style={{ fontSize: '24px' }}><Pinyin syl={reading} /></span>}
          <button class="icon-btn" aria-label="Escuchar" onClick={() => speak(ch, s.settings.rate)}>🔊</button>
          <span class="muted small">{s.chars[ch]?.quizzes ? `Practicado ${s.chars[ch].quizzes} ${s.chars[ch].quizzes === 1 ? 'vez' : 'veces'}` : ''}</span>
        </div>
        {hasStrokes(ch) ? <Writer ch={ch} /> : <div class="banner">No hay datos de trazos sin conexión para «{ch}».</div>}
        <div class="row" style={{ marginTop: '10px' }}>
          {prev && <a class="btn grow" href={`#/caracteres/${encodeURIComponent(prev)}`}>‹ <span class="han">{prev}</span></a>}
          {next && <a class="btn grow" href={`#/caracteres/${encodeURIComponent(next)}`}><span class="han">{next}</span> ›</a>}
        </div>
        <div class="card">
          <h2>Palabras con <span class="han">{ch}</span></h2>
          <ul class="list">
            {words.map((w) => (
              <li key={w.id}>
                <button class="wordrow" onClick={() => setOpen(w.id)}>
                  <span class="h">{w.hanzi}</span>
                  <span class="grow"><Pinyin syl={w.pinyin} /><br /><span class="small">{w.es}</span></span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {open && <WordSheet id={open} onClose={() => setOpen(null)} />}
      </div>
    );
  }
  const classChars = [...new Set(s.classWords.flatMap((w) => [...w.hanzi]))].filter((c) => /\p{Script=Han}/u.test(c) && !course.chars.includes(c));
  const practiced = course.chars.filter((c) => s.chars[c]?.quizzes).length;
  return (
    <div>
      <TopBar title="Caracteres" />
      <p class="muted small">{course.chars.length} caracteres en {course.name}. Practicados: {practiced}. Toca uno para ver el orden de los trazos y escribirlo con el dedo.</p>
      <div class="char-grid" data-testid="char-grid">
        {course.chars.map((c) => (
          <button key={c} class={s.chars[c]?.quizzes ? 'done' : ''} onClick={() => (location.hash = `#/caracteres/${encodeURIComponent(c)}`)} aria-label={c}>{c}</button>
        ))}
      </div>
      {classChars.length > 0 && (
        <>
          <h2 style={{ fontSize: '17px' }}>De mis palabras de clase</h2>
          <div class="char-grid">
            {classChars.map((c) => (
              <button key={c} onClick={() => (location.hash = `#/caracteres/${encodeURIComponent(c)}`)} aria-label={c} disabled={!hasStrokes(c)}>{c}</button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

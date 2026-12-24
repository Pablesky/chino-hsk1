import { useEffect, useRef, useState } from 'preact/hooks';
import HanziWriter from 'hanzi-writer';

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

export function GridLines() {
  return (
    <svg class="grid-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <g stroke="#eadfcd" stroke-width="0.4" stroke-dasharray="2 2">
        <line x1="0" y1="0" x2="100" y2="100" /><line x1="100" y1="0" x2="0" y2="100" />
        <line x1="50" y1="0" x2="50" y2="100" /><line x1="0" y1="50" x2="100" y2="50" />
      </g>
    </svg>
  );
}

/**
 * Hanzi Writer quiz. mode "trace": outline visible, hint after 1 miss. mode "memory": no outline, hint after 3 misses.
 * The page cannot scroll while drawing (touch-action: none + preventDefault on touch events).
 */
export function WriterQuiz({ ch, mode, onDone, autoStart = true }: { ch: string; mode: 'trace' | 'memory' | 'view'; onDone?: (mistakes: number) => void; autoStart?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const writer = useRef<HanziWriter | null>(null);
  const [err, setErr] = useState('');
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    const el = host.current!;
    const size = el.clientWidth || 280;
    setErr('');
    const w = HanziWriter.create(el, ch, {
      width: size, height: size, padding: 14,
      showOutline: mode !== 'memory', showCharacter: mode === 'view', strokeAnimationSpeed: 1, delayBetweenStrokes: 250,
      strokeColor: '#1f1b16', radicalColor: '#b3261e', outlineColor: '#e4dccf', drawingColor: '#0067a3',
      drawingWidth: 22, showHintAfterMisses: mode === 'memory' ? 3 : 1, highlightOnComplete: true, highlightColor: '#1b7a43',
      charDataLoader: (c, onLoad, onError) => { loadStrokes(c).then((d) => onLoad(d as never)).catch((e) => { setErr('No hay datos de trazos para este carácter.'); onError(e); }); },
    });
    writer.current = w;
    if (mode !== 'view' && autoStart) {
      w.quiz({ onComplete: (s: { totalMistakes: number }) => done.current?.(s.totalMistakes) });
    }
    const stop = (e: TouchEvent) => e.preventDefault();
    el.addEventListener('touchmove', stop, { passive: false });
    el.addEventListener('touchstart', stop, { passive: false });
    return () => {
      el.removeEventListener('touchmove', stop);
      el.removeEventListener('touchstart', stop);
      el.querySelectorAll('svg:not(.grid-lines)').forEach((n) => n.remove());
    };
  }, [ch, mode]);

  return (
    <div>
      <div class="writer-wrap">
        <div class="writer" ref={host} data-testid="writer" data-mode={mode}><GridLines /></div>
      </div>
      {err && <div class="banner">{err}</div>}
      {mode === 'view' && (
        <div class="row" style={{ marginTop: '8px', justifyContent: 'center' }}>
          <button class="btn" onClick={() => writer.current?.animateCharacter()}>▶︎ Ver orden de trazos</button>
        </div>
      )}
    </div>
  );
}


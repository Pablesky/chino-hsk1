import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { lookup } from '../lib/data';
import { UNITS } from '../course/engine';
import { listen, recognitionSupported, RECOGNITION_ERRORS, speak } from '../lib/speech';
import { stripTones } from '../lib/pinyin';
import { update, useAppState } from '../lib/store';
import { Pinyin, SentencePinyin, TopBar, VoiceBanner } from '../components/ui';
import type { Sentence, Word } from '../lib/types';

type Target = { zh: string; py: string[] | null; tokens?: Sentence['tokens']; es: string };

const clean = (s: string) => s.replace(/[\s，。？！、,.?!—「」"“”'‘’：:；;]/g, '');

async function toPinyin(text: string): Promise<string> {
  const { pinyin } = await import('pinyin-pro');
  return pinyin(text, { toneSandhi: true });
}

function pickTargets(ids: string[], classWords: Word[], kind: 'palabra' | 'frase'): Target[] {
  const words = ids.map((id) => lookup(id, classWords)!).filter(Boolean);
  if (kind === 'palabra') return words.map((w) => ({ zh: w.hanzi, py: w.pinyin, es: w.es }));
  return words.flatMap((w) => (w.sentences ?? []).map((s) => ({ zh: s.zh, py: null, tokens: s.tokens, es: s.es })));
}

function TargetView({ t }: { t: Target }) {
  return (
    <div class="center">
      <div class="han" style={{ fontSize: t.zh.length > 6 ? '30px' : '56px' }}>{t.zh}</div>
      <div style={{ fontSize: '20px' }}>{t.py ? <Pinyin syl={t.py} /> : t.tokens ? <SentencePinyin tokens={t.tokens} /> : null}</div>
      <div class="muted">{t.es}</div>
    </div>
  );
}

function SayIt() {
  const s = useAppState();
  const [kind, setKind] = useState<'palabra' | 'frase'>('palabra');
  const ids = useMemo(() => {
    const seen = Object.keys(s.words);
    return seen.length >= 5 ? seen : UNITS[0].words;
  }, []);
  const targets = useMemo(() => pickTargets(ids, s.classWords, kind), [ids, kind]);
  const [i, setI] = useState(() => Math.floor(Math.random() * 1000));
  const t = targets[i % targets.length];
  const [state, setState] = useState<'idle' | 'listening' | 'done'>('idle');
  const [heard, setHeard] = useState<{ text: string; py: string; ok: 'si' | 'casi' | 'no' } | null>(null);
  const [error, setError] = useState('');
  const stopRef = useRef<() => void>();
  const supported = recognitionSupported();

  async function go() {
    setError(''); setHeard(null); setState('listening');
    try {
      const l = listen();
      stopRef.current = l.stop;
      const alts = await l.promise;
      if (!alts.length) { setError(RECOGNITION_ERRORS['no-speech']); setState('idle'); return; }
      const target = clean(t.zh);
      const exact = alts.find((a) => clean(a) === target);
      const best = exact ?? alts[0];
      const py = await toPinyin(clean(best));
      const tpy = await toPinyin(target);
      const ok = exact ? 'si' : stripTones(py).replace(/\s/g, '') === stripTones(tpy).replace(/\s/g, '') ? 'casi' : 'no';
      setHeard({ text: best, py, ok });
      update((st) => { st.speech.total++; if (ok === 'si') st.speech.right++; });
      setState('done');
    } catch (e) {
      const code = (e as Error).message;
      setError(RECOGNITION_ERRORS[code] ?? 'No se ha podido usar el reconocimiento de voz (' + code + ').');
      setState('idle');
    }
  }
  return (
    <div>
      <div class="chips">
        <button class={'chip' + (kind === 'palabra' ? ' on' : '')} onClick={() => { setKind('palabra'); setHeard(null); }}>Palabras</button>
        <button class={'chip' + (kind === 'frase' ? ' on' : '')} onClick={() => { setKind('frase'); setHeard(null); }}>Frases</button>
      </div>
      {!supported && (
        <div class="banner">Este navegador no tiene reconocimiento de voz. Usa <b>Chrome en Android</b>. Mientras tanto puedes practicar con el modo <a href="#/hablar/shadowing">shadowing</a>.</div>
      )}
      <div class="card">
        <TargetView t={t} />
        <div class="row" style={{ marginTop: '12px' }}>
          <button class="btn grow" onClick={() => speak(t.zh, s.settings.rate)}>🔊 Modelo</button>
          <button class="btn grow" onClick={() => speak(t.zh, 0.55)}>🐢 Despacio</button>
        </div>
        <button class="btn primary big" style={{ marginTop: '10px' }} disabled={!supported} onClick={() => (state === 'listening' ? stopRef.current?.() : go())}>
          {state === 'listening' ? '⏹ Escuchando… (toca para parar)' : '🎤 Dilo en voz alta'}
        </button>
        {error && <div class="banner">{error}</div>}
        {heard && (
          <div class="example" data-testid="heard">
            <div class="small muted">He oído:</div>
            <div class="han" style={{ fontSize: '26px' }}>{heard.text}</div>
            <div class="pinyin">{heard.py}</div>
            <div class={heard.ok === 'no' ? 'result-bad' : 'result-ok'}>
              {heard.ok === 'si' ? '¡Perfecto! 很好！' : heard.ok === 'casi' ? 'Casi: los sonidos coinciden, revisa los caracteres o los tonos.' : 'No coincide. Escucha el modelo e inténtalo otra vez.'}
            </div>
          </div>
        )}
        <button class="btn block" style={{ marginTop: '10px' }} onClick={() => { setI((n) => n + 1 + Math.floor(Math.random() * 7)); setHeard(null); setError(''); }}>Siguiente ›</button>
      </div>
      <p class="small muted">El reconocimiento de voz de Chrome se hace en los servidores de Google: necesita conexión. Tus grabaciones no se guardan en esta app.</p>
    </div>
  );
}

function Shadowing() {
  const s = useAppState();
  const targets = useMemo(() => { const t = pickTargets(Object.keys(s.words).length ? Object.keys(s.words) : UNITS[0].words, s.classWords, 'frase'); return t.length ? t : pickTargets(UNITS.flatMap((u) => u.words), s.classWords, 'frase'); }, []);
  const [i, setI] = useState(0);
  const t = targets[i % targets.length];
  const [rec, setRec] = useState<MediaRecorder | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState('');
  const audio = useRef<HTMLAudioElement>(null);
  const supported = typeof window !== 'undefined' && 'MediaRecorder' in window && !!navigator.mediaDevices?.getUserMedia;
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function start() {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = () => {
        stream.getTracks().forEach((x) => x.stop());
        setUrl(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })));
        setRec(null);
      };
      mr.start();
      setRec(mr);
    } catch (e) {
      const n = (e as Error).name;
      setError(n === 'NotAllowedError' ? 'Has denegado el micrófono. Permítelo en el candado de la barra de direcciones > Permisos > Micrófono.' : 'No se ha podido usar el micrófono (' + n + ').');
    }
  }
  function playMine(): Promise<void> {
    return new Promise((res) => {
      const a = audio.current;
      if (!a || !url) return res();
      a.onended = () => res();
      a.currentTime = 0;
      a.play().catch(() => res());
    });
  }
  async function both() { await speak(t.zh, s.settings.rate); await playMine(); }
  return (
    <div>
      <p class="small muted">1) Escucha el modelo. 2) Grábate imitándolo (ritmo y tonos). 3) Compara.</p>
      {!supported && <div class="banner">Este navegador no permite grabar audio. Usa Chrome en Android.</div>}
      <div class="card">
        <TargetView t={t} />
        <div class="row" style={{ marginTop: '12px' }}>
          <button class="btn grow" onClick={() => speak(t.zh, s.settings.rate)}>🔊 Modelo</button>
          <button class="btn grow" onClick={() => speak(t.zh, 0.55)}>🐢 Despacio</button>
        </div>
        <button class="btn primary big" style={{ marginTop: '10px' }} disabled={!supported} onClick={() => (rec ? rec.stop() : start())}>
          {rec ? '⏹ Parar grabación' : '⏺ Grabarme'}
        </button>
        {error && <div class="banner">{error}</div>}
        {url && (
          <div class="row" style={{ marginTop: '10px' }}>
            <button class="btn grow" onClick={() => playMine()}>▶︎ Mi voz</button>
            <button class="btn grow" onClick={both}>🔁 Modelo + mi voz</button>
            <audio ref={audio} src={url} preload="auto" />
          </div>
        )}
        <button class="btn block" style={{ marginTop: '10px' }} onClick={() => { setI((n) => n + 1); setUrl(null); }}>Siguiente frase ›</button>
      </div>
    </div>
  );
}

export function Speak({ tab }: { tab?: string }) {
  const t = tab === 'shadowing' ? 'shadowing' : 'decir';
  return (
    <div>
      <TopBar title="Hablar libre" back="#/practicar" />
      <VoiceBanner />
      <div class="chips">
        <a class={'chip' + (t === 'decir' ? ' on' : '')} href="#/hablar" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>Di la palabra</a>
        <a class={'chip' + (t === 'shadowing' ? ' on' : '')} href="#/hablar/shadowing" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>Shadowing</a>
      </div>
      {t === 'decir' ? <SayIt /> : <Shadowing />}
    </div>
  );
}

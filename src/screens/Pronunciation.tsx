import { useMemo, useState } from 'preact/hooks';
import { SYLLABLES, lookup } from '../lib/data';
import { UNITS } from '../course/engine';
import { addTone, toneOf } from '../lib/pinyin';
import { speak } from '../lib/speech';
import { update, useAppState } from '../lib/store';
import { FINAL_HINTS, INITIALS, splitSyllable } from '../lib/pinyinTable';
import { Pinyin, TopBar, VoiceBanner } from '../components/ui';

const SYL_LIST = Object.keys(SYLLABLES).sort();

function Table({ rate }: { rate: number }) {
  const [ini, setIni] = useState('m');
  const [slow, setSlow] = useState(false);
  const list = SYL_LIST.filter((b) => splitSyllable(b).initial === ini);
  const hint = INITIALS.find((x) => x.i === ini)?.hint;
  return (
    <div>
      <p class="small muted">Elige una inicial y toca cada tono para oírlo. El audio usa un carácter de ejemplo con esa pronunciación.</p>
      <div class="chips" role="tablist" aria-label="Iniciales">
        {INITIALS.map((x) => (
          <button key={x.i} class={'chip' + (ini === x.i ? ' on' : '')} onClick={() => setIni(x.i)}>{x.i || 'Ø'}</button>
        ))}
      </div>
      {hint && <div class="banner info"><b>{ini || 'Sin inicial'}</b>: {hint}</div>}
      <label class="row small" style={{ margin: '6px 0 10px' }}>
        <input type="checkbox" checked={slow} onChange={(e) => setSlow((e.target as HTMLInputElement).checked)} /> Despacio
      </label>
      <div class="syl-grid">
        {list.map((b) => {
          const fin = splitSyllable(b).final;
          return (
            <div class="syl" key={b}>
              <div class="base">{b.replace('v', 'ü')} {FINAL_HINTS[fin] ? <span class="small muted" title={FINAL_HINTS[fin]}>ⓘ</span> : null}</div>
              <div class="tones">
                {([1, 2, 3, 4] as const).map((t) => {
                  const ch = SYLLABLES[b][t];
                  return ch ? (
                    <button key={t} class={'t' + t} onClick={() => speak(ch, slow ? 0.5 : rate)} aria-label={addTone(b, t)}>{addTone(b, t)}</button>
                  ) : <span key={t} />;
                })}
              </div>
            </div>
          );
        })}
      </div>
      <details class="card small">
        <summary>Notas sobre las finales</summary>
        <ul>{Object.entries(FINAL_HINTS).filter(([k]) => k !== 'v').map(([k, v]) => <li key={k}><b>{k}</b>: {v}</li>)}</ul>
      </details>
    </div>
  );
}

type Q = { text: string; answer: number; reveal: string[]; label: string };

function makeQuestion(mode: string, set: string, wordPool: string[]): Q {
  if (mode === 'palabras') {
    const w = lookup(wordPool[Math.floor(Math.random() * wordPool.length)])!;
    return { text: w.hanzi, answer: toneOf(w.pinyin[1]), reveal: w.pinyin, label: `${w.hanzi} · ${w.es}` };
  }
  const base = mode === 'grupo' ? set : SYL_LIST[Math.floor(Math.random() * SYL_LIST.length)];
  const tones = ([1, 2, 3, 4] as const).filter((t) => SYLLABLES[base][t]);
  const t = tones[Math.floor(Math.random() * tones.length)];
  const ch = SYLLABLES[base][t]!;
  return { text: ch, answer: t, reveal: [addTone(base, t)], label: ch };
}

const SETS = ['ma', 'ba', 'yi', 'shu', 'tang', 'tong', 'fei', 'wu', 'hua', 'qi'].filter((b) => SYLLABLES[b] && Object.keys(SYLLABLES[b]).length === 4);

function Trainer({ rate }: { rate: number }) {
  const s = useAppState();
  const [mode, setMode] = useState<'silabas' | 'grupo' | 'palabras'>('grupo');
  const [set, setSet] = useState(SETS[0] ?? 'ma');
  const pool = useMemo(() => UNITS.flatMap((u) => u.words).filter((id) => lookup(id)!.pinyin.length === 2 && !/r$/.test(lookup(id)!.pinyin[1])), []);
  const [q, setQ] = useState<Q>(() => makeQuestion('grupo', SETS[0] ?? 'ma', pool));
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  function next(m = mode, st = set) {
    const nq = makeQuestion(m, st, pool);
    setQ(nq);
    setPicked(null);
    speak(nq.text, rate);
  }
  function choose(t: number) {
    if (picked !== null) return;
    setPicked(t);
    const ok = t === q.answer;
    setScore((x) => ({ right: x.right + (ok ? 1 : 0), total: x.total + 1 }));
    update((st) => { st.tones.total++; if (ok) st.tones.right++; });
  }
  const opts = mode === 'palabras' ? [1, 2, 3, 4, 0] : [1, 2, 3, 4];
  return (
    <div>
      <div class="chips">
        <button class={'chip' + (mode === 'grupo' ? ' on' : '')} onClick={() => { setMode('grupo'); next('grupo'); }}>Grupos mínimos</button>
        <button class={'chip' + (mode === 'silabas' ? ' on' : '')} onClick={() => { setMode('silabas'); next('silabas'); }}>Sílabas al azar</button>
        <button class={'chip' + (mode === 'palabras' ? ' on' : '')} onClick={() => { setMode('palabras'); next('palabras'); }}>2.ª sílaba de palabras</button>
      </div>
      {mode === 'grupo' && (
        <div class="chips">
          {SETS.map((b) => (
            <button key={b} class={'chip' + (set === b ? ' on' : '')} onClick={() => { setSet(b); next('grupo', b); }}>
              <span class="han">{([1, 2, 3, 4] as const).map((t) => SYLLABLES[b][t]).join('')}</span>
            </button>
          ))}
        </div>
      )}
      <div class="card center">
        <p class="small muted">{mode === 'palabras' ? '¿Qué tono tiene la SEGUNDA sílaba? (puede ser neutro)' : 'Escucha y elige el tono.'}</p>
        <button class="big-play" data-testid="tone-play" aria-label="Escuchar" onClick={() => speak(q.text, rate)}>🔊</button>
        <button class="btn ghost small" onClick={() => speak(q.text, 0.5)}>🐢 Despacio</button>
        <div class="tone-btns" style={{ marginTop: '12px', gridTemplateColumns: `repeat(${opts.length}, 1fr)` }} data-testid="tone-options">
          {opts.map((t) => (
            <button key={t} class={picked === null ? '' : t === q.answer ? 'right' : picked === t ? 'wrong' : ''} onClick={() => choose(t)}>
              <span class={'t' + t}>{t === 0 ? 'neutro' : ['', 'ˉ 1', 'ˊ 2', 'ˇ 3', 'ˋ 4'][t]}</span>
            </button>
          ))}
        </div>
        {picked !== null && (
          <div style={{ marginTop: '12px' }} data-testid="tone-result">
            <div class={picked === q.answer ? 'result-ok' : 'result-bad'}>{picked === q.answer ? '¡Correcto!' : 'No exactamente.'}</div>
            <div style={{ fontSize: '22px' }}><span class="han">{q.label}</span> · <Pinyin syl={q.reveal} /></div>
            <button class="btn primary block" style={{ marginTop: '10px' }} onClick={() => next()}>Siguiente</button>
          </div>
        )}
        <p class="small muted">Aciertos en esta sesión: {score.right} / {score.total}</p>
      </div>
      {mode === 'grupo' && (
        <div class="card">
          <div class="small muted">Escucha el grupo completo:</div>
          <div class="row" style={{ marginTop: '6px' }}>
            {([1, 2, 3, 4] as const).map((t) => (
              <button key={t} class="btn grow" onClick={() => speak(SYLLABLES[set][t]!, rate)}><span class="han">{SYLLABLES[set][t]}</span>&nbsp;<span class={'t' + t}>{addTone(set, t)}</span></button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Pronunciation({ tab }: { tab?: string }) {
  const s = useAppState();
  const t = tab === 'tonos' ? 'tonos' : 'tabla';
  return (
    <div>
      <TopBar title="Pronunciación" back="#/practicar" />
      <VoiceBanner />
      <div class="chips">
        <a class={'chip' + (t === 'tabla' ? ' on' : '')} href="#/pronunciacion" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>Tabla de pinyin</a>
        <a class={'chip' + (t === 'tonos' ? ' on' : '')} href="#/pronunciacion/tonos" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}>Entrenador de tonos</a>
      </div>
      <div class="legend small" style={{ margin: '4px 0 8px' }}>
        Colores: <span class="t1">1.º ā</span><span class="t2">2.º á</span><span class="t3">3.º ǎ</span><span class="t4">4.º à</span><span class="t0">neutro a</span>
      </div>
      {t === 'tabla' ? <Table rate={s.settings.rate} /> : <Trainer rate={s.settings.rate} />}
    </div>
  );
}

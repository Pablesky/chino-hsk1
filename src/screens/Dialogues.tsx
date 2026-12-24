import { useState } from 'preact/hooks';
import { DIALOGUES, TOPICS, lookup } from '../lib/data';
import { speak } from '../lib/speech';
import { useAppState } from '../lib/store';
import { Pinyin, TokenLine, TopBar, VoiceBanner } from '../components/ui';
import type { Token } from '../lib/types';

export function Dialogues({ id }: { id?: string }) {
  const s = useAppState();
  const [showPy, setShowPy] = useState(true);
  const [showEs, setShowEs] = useState(true);
  const [tok, setTok] = useState<Token | null>(null);
  const [playing, setPlaying] = useState(-1);
  const d = DIALOGUES.find((x) => x.id === id);
  if (!d) {
    return (
      <div>
        <TopBar title="Diálogos" back="#/mas" />
        <ul class="list">
          {DIALOGUES.map((x) => (
            <li key={x.id}>
              <a class="wordrow" href={`#/dialogos/${x.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', gap: '12px', flex: 1, alignItems: 'center' }}>
                <span class="h">{x.lines[0].zh.slice(0, 2)}</span>
                <span class="grow"><b>{x.title}</b><br /><span class="small muted">{TOPICS[x.topic] ?? x.topic} · {x.lines.length} frases</span></span>
                <span>›</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  async function playAll() {
    for (let i = 0; i < d!.lines.length; i++) {
      setPlaying(i);
      await speak(d!.lines[i].zh, s.settings.rate);
      await new Promise((r) => setTimeout(r, 350));
    }
    setPlaying(-1);
  }
  const w = tok ? lookup(tok.t, s.classWords) : null;
  return (
    <div>
      <TopBar title={d.title} back="#/dialogos" />
      <VoiceBanner />
      <div class="row small">
        <label><input type="checkbox" checked={showPy} onChange={(e) => setShowPy((e.target as HTMLInputElement).checked)} /> Pinyin</label>
        <label><input type="checkbox" checked={showEs} onChange={(e) => setShowEs((e.target as HTMLInputElement).checked)} /> Traducción</label>
        <button class="btn grow" onClick={playAll}>▶︎ Escuchar todo</button>
      </div>
      <p class="small muted">Toca una palabra para ver su pinyin y significado.</p>
      {d.lines.map((l, i) => (
        <div key={i} class={'line ' + l.who}>
          <button class="icon-btn" aria-label="Escuchar frase" style={playing === i ? { background: 'var(--accent-soft)' } : {}} onClick={() => speak(l.zh, s.settings.rate)}>🔊</button>
          <div class="bubble">
            <div class="who han">{d.speakers[l.who]}</div>
            <TokenLine tokens={l.tokens} showPinyin={showPy} sel={tok?.t} onTap={(t) => { setTok(t); speak(t.t, s.settings.rate); }} />
            {showEs && <div class="small muted">{l.es}</div>}
          </div>
        </div>
      ))}
      {tok && (
        <div class="sheet-bg" onClick={() => setTok(null)}>
          <div class="sheet" onClick={(e) => e.stopPropagation()} data-testid="token-sheet">
            <div class="row">
              <span class="hz">{tok.t}</span>
              <div class="grow">
                <div style={{ fontSize: '22px' }}><Pinyin syl={tok.py ?? []} /></div>
                <div>{w ? <><span class="muted small">{w.pos}</span> {w.es}</> : <span class="muted">Sin traducción</span>}</div>
              </div>
              <button class="icon-btn" onClick={() => speak(tok.t, s.settings.rate)} aria-label="Escuchar">🔊</button>
            </div>
            <button class="btn block" style={{ marginTop: '12px' }} onClick={() => setTok(null)}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}

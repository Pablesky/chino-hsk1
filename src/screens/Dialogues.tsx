import { useState } from 'preact/hooks';
import { UNITS } from '../course/engine';
import { speak } from '../lib/speech';
import { useAppState } from '../lib/store';
import { TokenLine, TopBar, VoiceBanner, WordSheet } from '../components/ui';

export function Dialogues({ id }: { id?: string }) {
  const s = useAppState();
  const [showPy, setShowPy] = useState(s.settings.pinyin !== 'nunca');
  const [showEs, setShowEs] = useState(true);
  const [sheet, setSheet] = useState<string | null>(null);
  const [playing, setPlaying] = useState(-1);
  const all = UNITS.flatMap((u) => u.dialogues.map((d) => ({ u, d })));
  const open = (uid: number) => uid < s.startUnit || Object.keys(s.lessons).some((k) => k.startsWith(`u${uid}-`));
  const item = all.find((x) => x.d.id === id);
  if (!item) {
    return (
      <div>
        <TopBar title="Diálogos" back="#/practicar" />
        <p class="small muted">Se abren al empezar cada unidad.</p>
        <ul class="list">
          {all.map(({ u, d }) => (
            <li key={d.id}>
              {open(u.id) ? (
                <a href={`#/dialogos/${d.id}`} style={{ display: 'flex', gap: '12px', flex: 1, textDecoration: 'none', color: 'inherit' }}>
                  <span class="h">{d.lines[0].zh.slice(0, 2)}</span><span class="grow"><b>{d.title}</b><br /><span class="small muted">Unidad {u.id} · {u.es}</span></span>›
                </a>
              ) : (
                <span class="muted" style={{ display: 'flex', gap: '12px', flex: 1 }}><span class="h">🔒</span><span class="grow">{d.title}<br /><span class="small">Unidad {u.id}</span></span></span>
              )}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const d = item.d;
  async function playAll() {
    for (let i = 0; i < d.lines.length; i++) { setPlaying(i); await speak(d.lines[i].zh, s.settings.rate); await new Promise((r) => setTimeout(r, 300)); }
    setPlaying(-1);
  }
  return (
    <div>
      <TopBar title={d.title} back="#/dialogos" />
      <VoiceBanner />
      <div class="row small">
        <label><input type="checkbox" checked={showPy} onChange={(e) => setShowPy((e.target as HTMLInputElement).checked)} /> Pinyin</label>
        <label><input type="checkbox" checked={showEs} onChange={(e) => setShowEs((e.target as HTMLInputElement).checked)} /> Traducción</label>
        <button class="btn grow" onClick={playAll}>▶︎ Escuchar todo</button>
      </div>
      {d.lines.map((l, i) => (
        <div key={i} class={'line ' + l.who}>
          <button class="icon-btn" aria-label="Escuchar frase" style={playing === i ? { background: 'var(--accent-soft)' } : {}} onClick={() => speak(l.zh, s.settings.rate)}>🔊</button>
          <div class="bubble">
            <div class="who han">{d.speakers[l.who]}</div>
            <TokenLine tokens={l.tokens} showPinyin={showPy} onTap={(t) => setSheet(t.t)} />
            {showEs && <div class="small muted">{l.es}</div>}
          </div>
        </div>
      ))}
      {sheet && <WordSheet id={sheet} onClose={() => setSheet(null)} />}
    </div>
  );
}

import { useEffect, useState } from 'preact/hooks';
import { update, useAppState } from '../lib/store';
import { COURSES } from '../lib/data';
import { CARD_TYPES, CARD_TYPE_LABEL } from '../lib/srs';
import { chineseVoice, onVoicesChanged, speak } from '../lib/speech';
import { TopBar, VoiceSteps } from '../components/ui';
import type { CardType } from '../lib/types';

export function Settings() {
  const s = useAppState();
  const st = s.settings;
  const [voice, setVoice] = useState(chineseVoice()?.name);
  useEffect(() => onVoicesChanged(() => setVoice(chineseVoice()?.name)) as () => void, []);
  const [url, setUrl] = useState(st.academyUrl);
  const [urlMsg, setUrlMsg] = useState('');
  const set = <K extends keyof typeof st>(k: K, v: (typeof st)[K]) => update((x) => { x.settings[k] = v; });
  function saveUrl() {
    const v = url.trim();
    if (v && !/^https?:\/\/\S+$/i.test(v)) { setUrlMsg('Escribe una dirección completa que empiece por https://'); return; }
    set('academyUrl', v);
    setUrlMsg(v ? 'Guardado. Lo verás en Inicio y en Más.' : 'Enlace borrado.');
  }
  function toggleType(t: CardType, on: boolean) {
    const types = on ? CARD_TYPES.filter((x) => x === t || st.types.includes(x)) : st.types.filter((x) => x !== t);
    if (types.length) set('types', types);
  }
  return (
    <div>
      <TopBar title="Ajustes" back="#/mas" />
      <div class="card">
        <h2>Curso</h2>
        {COURSES.map((c) => (
          <label key={c.id} class="row" style={{ alignItems: 'flex-start', margin: '10px 0' }}>
            <input type="radio" name="course" style={{ width: '22px', height: '22px', marginTop: '3px' }} checked={st.courseId === c.id} onChange={() => set('courseId', c.id)} />
            <span class="grow"><b>{c.name}</b><br /><span class="small muted">{c.description} {c.chars.length} caracteres.</span></span>
          </label>
        ))}
        <p class="small muted">El progreso de cada palabra se conserva aunque cambies de curso (muchas palabras se comparten).</p>
      </div>
      <div class="card">
        <h2>Estudio</h2>
        <label class="field"><span>Palabras nuevas por día: <b>{st.newPerDay}</b></span>
          <input type="range" min={0} max={40} step={1} value={st.newPerDay} style={{ width: '100%' }} onInput={(e) => set('newPerDay', Number((e.target as HTMLInputElement).value))} />
        </label>
        <label class="field"><span>Objetivo diario de repasos: <b>{st.dailyGoal}</b></span>
          <input type="range" min={5} max={200} step={5} value={st.dailyGoal} style={{ width: '100%' }} onInput={(e) => set('dailyGoal', Number((e.target as HTMLInputElement).value))} />
        </label>
        <div class="small muted">Tipos de tarjeta</div>
        {CARD_TYPES.map((t) => (
          <label key={t} class="row" style={{ minHeight: '44px' }}>
            <input type="checkbox" style={{ width: '22px', height: '22px' }} checked={st.types.includes(t)} onChange={(e) => toggleType(t, (e.target as HTMLInputElement).checked)} /> {CARD_TYPE_LABEL[t]}
          </label>
        ))}
        <label class="row" style={{ minHeight: '44px' }}>
          <input type="checkbox" style={{ width: '22px', height: '22px' }} checked={st.showPinyinFront} onChange={(e) => set('showPinyinFront', (e.target as HTMLInputElement).checked)} /> Mostrar pinyin antes de dar la vuelta
        </label>
      </div>
      <div class="card">
        <h2>Voz</h2>
        <p class="small">{voice ? <>Voz china: <b>{voice}</b></> : <b>No se ha encontrado voz china.</b>}</p>
        <label class="field"><span>Velocidad normal: <b>{st.rate.toFixed(2)}</b></span>
          <input type="range" min={0.5} max={1.2} step={0.05} value={st.rate} style={{ width: '100%' }} onInput={(e) => set('rate', Number((e.target as HTMLInputElement).value))} />
        </label>
        <button class="btn block" onClick={() => speak('你好，我是你的汉语老师。', st.rate)}>🔊 Probar voz</button>
        {!voice && <VoiceSteps />}
      </div>
      <div class="card">
        <h2>Enlace a mi academia</h2>
        <p class="small muted">Opcional. Pega la dirección del campus o web de tu academia para tenerla a mano.</p>
        <input class="input" type="url" inputMode="url" placeholder="https://…" value={url} onInput={(e) => setUrl((e.target as HTMLInputElement).value)} />
        <button class="btn block" style={{ marginTop: '8px' }} onClick={saveUrl}>Guardar enlace</button>
        {urlMsg && <p class="small" role="status">{urlMsg}</p>}
      </div>
    </div>
  );
}

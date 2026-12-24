import { useEffect, useState } from 'preact/hooks';
import { update, useAppState } from '../lib/store';
import { chineseVoice, onVoicesChanged, speak } from '../lib/speech';
import { TopBar, VoiceSteps } from '../components/ui';
import type { PinyinMode } from '../lib/state';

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
    setUrlMsg(v ? 'Guardado. Lo verás en «Más».' : 'Enlace borrado.');
  }
  const modes: [PinyinMode, string, string][] = [
    ['siempre', 'Siempre', 'Pinyin debajo de todo el chino.'],
    ['nuevas', 'Solo en palabras nuevas', 'Desaparece cuando ya conoces la palabra (recomendado).'],
    ['nunca', 'Nunca', 'Solo caracteres; toca una palabra para ver su pinyin.'],
  ];
  return (
    <div>
      <TopBar title="Ajustes" back="#/mas" />
      <div class="card">
        <h2>Pinyin en los ejercicios</h2>
        {modes.map(([m, t, d]) => (
          <label key={m} class="row" style={{ alignItems: 'flex-start', margin: '10px 0' }}>
            <input type="radio" name="pinyin" style={{ width: '22px', height: '22px', marginTop: '3px' }} checked={st.pinyin === m} onChange={() => set('pinyin', m)} />
            <span class="grow"><b>{t}</b><br /><span class="small muted">{d}</span></span>
          </label>
        ))}
      </div>
      <div class="card">
        <h2>Objetivo diario</h2>
        <label class="field"><span>XP al día: <b>{st.dailyXp}</b> (una lección da unos 15 XP)</span>
          <input type="range" min={10} max={150} step={10} value={st.dailyXp} style={{ width: '100%' }} onInput={(e) => set('dailyXp', Number((e.target as HTMLInputElement).value))} />
        </label>
        <label class="row" style={{ minHeight: '44px' }}><input type="checkbox" style={{ width: '22px', height: '22px' }} checked={st.sound} onChange={(e) => set('sound', (e.target as HTMLInputElement).checked)} /> Sonidos de acierto y fallo</label>
        <label class="row" style={{ minHeight: '44px' }}><input type="checkbox" style={{ width: '22px', height: '22px' }} checked={st.vibrate} onChange={(e) => set('vibrate', (e.target as HTMLInputElement).checked)} /> Vibración</label>
        {s.speakOffUntil > Date.now() && (
          <button class="btn block" onClick={() => update((x) => { x.speakOffUntil = 0; })}>Volver a activar los ejercicios de hablar</button>
        )}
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
      <div class="card">
        <h2>Volver a ver la introducción</h2>
        <button class="btn block" onClick={() => update((x) => { x.onboarded = false; x.coach = {}; })}>Ver tutorial otra vez</button>
      </div>
    </div>
  );
}

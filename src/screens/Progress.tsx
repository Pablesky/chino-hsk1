import { useRef, useState } from 'preact/hooks';
import { getState, replaceState, resetAll, useAppState } from '../lib/store';
import { exportBackup, importBackup } from '../lib/state';
import { addDays, dayKey } from '../lib/date';
import { currentStreak, learnedWords, knownWords, unitDone } from '../course/progress';
import { ALL_UNIT_IDS } from '../course/engine';
import { TopBar } from '../components/ui';

export function Progress() {
  const s = useAppState();
  const [msg, setMsg] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const days = Object.values(s.days);
  const total = days.reduce((n, d) => n + (d.total ?? 0), 0);
  const correct = days.reduce((n, d) => n + (d.correct ?? 0), 0);
  const xpAll = days.reduce((n, d) => n + (d.xp ?? 0), 0);
  const minutes = Math.round(days.reduce((n, d) => n + (d.ms ?? 0), 0) / 60000);
  const t = dayKey();
  const last = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
  const max = Math.max(10, ...last.map((k) => s.days[k]?.xp ?? 0));
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) + ' %' : '—');
  const unitsDone = ALL_UNIT_IDS.filter((u) => unitDone(s, u)).length;

  function doExport() {
    const text = exportBackup(getState());
    const blob = new Blob([text], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `chino-hsk1-copia-${dayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    setMsg('Copia de seguridad descargada. Guárdala en un lugar seguro (Drive, correo…).');
  }
  async function doImport(f: File) {
    try {
      const st = importBackup(await f.text());
      if (!confirm('Esto sustituirá tu progreso actual por el de la copia. ¿Continuar?')) return;
      replaceState(st);
      setMsg('Copia restaurada correctamente.');
    } catch (e) {
      setMsg((e as Error).message);
    }
  }
  async function doReset() {
    if (!confirm('¿Borrar TODO tu progreso y tus palabras de clase? No se puede deshacer.')) return;
    if (!confirm('¿Seguro? Te recomendamos exportar una copia antes.')) return;
    await resetAll();
    setMsg('Progreso borrado.');
  }
  return (
    <div>
      <TopBar title="Progreso" back="#/mas" />
      <div class="stats">
        <div class="stat"><b data-testid="learned">{learnedWords(s).length}</b><span>aprendidas</span></div>
        <div class="stat"><b>{knownWords(s).length}</b><span>palabras vistas</span></div>
        <div class="stat"><b>{currentStreak(s)}</b><span>🔥 racha</span></div>
        <div class="stat"><b>{xpAll}</b><span>XP total</span></div>
        <div class="stat"><b>{Object.keys(s.lessons).length}</b><span>lecciones</span></div>
        <div class="stat"><b>{unitsDone}/{ALL_UNIT_IDS.length}</b><span>unidades</span></div>
        <div class="stat"><b>{pct(correct, total)}</b><span>aciertos</span></div>
        <div class="stat"><b>{minutes}</b><span>minutos</span></div>
        <div class="stat"><b>{Object.keys(s.chars).length}</b><span>caracteres escritos</span></div>
      </div>
      <div class="card">
        <h2>XP de los últimos 14 días</h2>
        <div class="bars" aria-label="XP por día">
          {last.map((k) => <div key={k} title={`${k}: ${s.days[k]?.xp ?? 0} XP`} style={{ height: ((s.days[k]?.xp ?? 0) / max) * 100 + '%' }} />)}
        </div>
        <div class="bars-labels">{last.map((k) => <span key={k}>{Number(k.slice(8))}</span>)}</div>
        <p class="small muted">«Aprendida» = la recuerdas bien desde hace al menos una semana según tus respuestas. Tonos: {pct(s.tones.right, s.tones.total)} · Habla: {pct(s.speech.right, s.speech.total)}.</p>
      </div>
      <div class="card">
        <h2>Copia de seguridad</h2>
        <p class="small muted">Todo tu progreso está solo en este móvil. Exporta una copia de vez en cuando.</p>
        <div class="row">
          <button class="btn primary grow" data-testid="export" onClick={doExport}>⬇️ Exportar</button>
          <button class="btn grow" onClick={() => file.current?.click()}>⬆️ Importar</button>
          <input ref={file} type="file" accept="application/json,.json" hidden data-testid="import-file"
            onChange={(e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) doImport(f); (e.target as HTMLInputElement).value = ''; }} />
        </div>
        {msg && <p class="small" role="status">{msg}</p>}
      </div>
      <div class="card">
        <h2>Reiniciar</h2>
        <button class="btn block" style={{ color: 'var(--accent)' }} onClick={doReset}>Borrar todo el progreso</button>
      </div>
    </div>
  );
}

import { useRef, useState } from 'preact/hooks';
import { getState, replaceState, resetAll, useAppState } from '../lib/store';
import { exportBackup, importBackup } from '../lib/state';
import { addDays, dayKey } from '../lib/date';
import { activeWordIds, currentStreak, learnedCount, seenCount } from '../lib/session';
import { courseById } from '../lib/data';
import { TopBar } from '../components/ui';

export function Progress() {
  const s = useAppState();
  const [msg, setMsg] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const ids = activeWordIds(s);
  const days = Object.values(s.days);
  const totalReviews = days.reduce((n, d) => n + d.reviews, 0);
  const totalCorrect = days.reduce((n, d) => n + d.correct, 0);
  const t = dayKey();
  const last = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
  const max = Math.max(5, ...last.map((k) => s.days[k]?.reviews ?? 0));
  const last30 = Array.from({ length: 30 }, (_, i) => s.days[addDays(t, -i)]).filter(Boolean);
  const acc30 = last30.reduce((n, d) => n + d!.reviews, 0);
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) + ' %' : '—');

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
        <div class="stat"><b data-testid="learned">{learnedCount(s, ids)}</b><span>aprendidas</span></div>
        <div class="stat"><b>{seenCount(s, ids)}</b><span>vistas de {ids.length}</span></div>
        <div class="stat"><b>{currentStreak(s)}</b><span>🔥 racha</span></div>
        <div class="stat"><b>{totalReviews}</b><span>repasos</span></div>
        <div class="stat"><b>{pct(totalCorrect, totalReviews)}</b><span>acierto total</span></div>
        <div class="stat"><b>{pct(last30.reduce((n, d) => n + d!.correct, 0), acc30)}</b><span>acierto 30 días</span></div>
        <div class="stat"><b>{Object.keys(s.chars).length}</b><span>caracteres escritos</span></div>
        <div class="stat"><b>{pct(s.tones.right, s.tones.total)}</b><span>tonos ({s.tones.total})</span></div>
        <div class="stat"><b>{pct(s.speech.right, s.speech.total)}</b><span>habla ({s.speech.total})</span></div>
      </div>
      <div class="card">
        <h2>Repasos de los últimos 14 días</h2>
        <div class="bars" aria-label="Repasos por día">
          {last.map((k) => <div key={k} title={`${k}: ${s.days[k]?.reviews ?? 0}`} style={{ height: ((s.days[k]?.reviews ?? 0) / max) * 100 + '%' }} />)}
        </div>
        <div class="bars-labels">{last.map((k) => <span key={k}>{Number(k.slice(8))}</span>)}</div>
        <p class="small muted">Curso: {courseById(s.settings.courseId).name}. «Aprendida» = la tarjeta hanzi→significado está en repaso con estabilidad de al menos 7 días.</p>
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

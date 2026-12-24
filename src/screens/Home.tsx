import { useAppState } from '../lib/store';
import { courseById } from '../lib/data';
import { activeWordIds, currentStreak, learnedCount, queueFor, today } from '../lib/session';
import { VoiceBanner } from '../components/ui';

export function Home() {
  const s = useAppState();
  const course = courseById(s.settings.courseId);
  const q = queueFor(s);
  const t = today(s);
  const goal = s.settings.dailyGoal;
  const pct = Math.min(100, Math.round((t.reviews / goal) * 100));
  const ids = activeWordIds(s);
  const st = currentStreak(s);
  const pending = q.due.length + q.newWordIds.length + q.missing.length;
  return (
    <div>
      <div class="topbar"><h1><span class="han">你好！</span> Chino HSK1</h1></div>
      <VoiceBanner />
      <div class="card">
        <div class="muted small">Curso: <a href="#/ajustes">{course.name}</a></div>
        <div class="stats" style={{ marginTop: '10px' }}>
          <div class="stat"><b>{st}</b><span>🔥 días seguidos</span></div>
          <div class="stat"><b data-testid="due-count">{q.due.length}</b><span>para repasar</span></div>
          <div class="stat"><b>{q.newWordIds.length}</b><span>nuevas hoy</span></div>
        </div>
        <div style={{ margin: '16px 0 6px' }} class="row">
          <span class="grow">Objetivo diario</span>
          <b>{t.reviews} / {goal}</b>
        </div>
        <div class="progress" aria-label="Objetivo diario"><i style={{ width: pct + '%' }} /></div>
        {t.reviews >= goal && <div class="small" style={{ marginTop: '6px', color: 'var(--ok)' }}>¡Objetivo cumplido! 加油！</div>}
      </div>
      <a class="btn primary big" href="#/estudiar" data-testid="study-now">
        {pending ? `Estudiar ahora (${pending})` : 'Estudiar ahora'}
      </a>
      <div class="card">
        <div class="row"><span class="grow">Palabras aprendidas</span><b>{learnedCount(s, ids)} / {ids.length}</b></div>
        <div class="progress" style={{ marginTop: '8px' }}><i style={{ width: (learnedCount(s, ids) / Math.max(1, ids.length)) * 100 + '%', background: 'var(--t1)' }} /></div>
      </div>
      <div class="quick">
        <a class="btn" href="#/caracteres"><span>✍️</span>Escribir</a>
        <a class="btn" href="#/pronunciacion/tonos"><span>🎵</span>Tonos</a>
        <a class="btn" href="#/dialogos"><span>💬</span>Diálogos</a>
      </div>
      <div class="quick two">
        <a class="btn" href="#/clase"><span>➕</span>Palabras de clase</a>
        {s.settings.academyUrl ? (
          <a class="btn" href={s.settings.academyUrl} target="_blank" rel="noopener noreferrer"><span>🏫</span>Mi academia</a>
        ) : (
          <a class="btn" href="#/ajustes"><span>🏫</span>Enlace a mi academia</a>
        )}
      </div>
    </div>
  );
}

import { useEffect } from 'preact/hooks';
import { ALL_UNIT_IDS, lessonsOf, unit, UNIT0 } from '../course/engine';
import { currentLesson, currentStreak, lessonStatus, todayXp, dueCount, unitDone } from '../course/progress';
import { useAppState } from '../lib/store';
import { Mascot } from '../components/Mascot';
import { VoiceBanner } from '../components/ui';

const ICON: Record<string, string> = { pinyin: '音', words: '词', dialogue: '话', review: '★' };

export function Learn() {
  const s = useAppState();
  const cur = currentLesson(s);
  const xp = todayXp(s);
  const goal = s.settings.dailyXp;
  const due = dueCount(s);
  useEffect(() => {
    // Scroll the current lesson into view.
    const el = document.querySelector('[data-current="true"]');
    if (el) el.scrollIntoView({ block: 'center' });
  }, []);
  const curUnit = cur ? (cur.unit === 0 ? UNIT0 : unit(cur.unit)) : null;
  return (
    <div>
      <div class="path-head">
        <div class="pill" title="Racha de días">🔥 <b data-testid="streak">{currentStreak(s)}</b></div>
        <div class="pill grow" title="Objetivo diario">
          <span>⚡ {xp}/{goal} XP</span>
          <div class="progress" style={{ flex: 1, height: '10px' }}><i style={{ width: `${Math.min(100, (xp / goal) * 100)}%`, background: 'var(--gold)' }} /></div>
        </div>
      </div>
      <VoiceBanner />
      {cur && curUnit ? (
        <div class="next-card">
          <Mascot size={72} />
          <div class="grow">
            <div class="small">Siguiente · {cur.unit === 0 ? 'Unidad 0' : `Unidad ${cur.unit}`}</div>
            <b>{curUnit.es}</b>
            <div class="small">{cur.title}</div>
          </div>
          <a class="btn start" href={`#/leccion/${cur.id}`} data-testid="start">Empezar</a>
        </div>
      ) : (
        <div class="next-card"><Mascot mood="wow" size={72} /><b class="grow">¡Has terminado el curso HSK1! Sigue repasando en «Practicar».</b></div>
      )}
      {due > 0 && <a class="banner info" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }} href="#/sesion/repaso">🔁 Tienes {due} palabras para repasar. <b>Repasar</b></a>}
      {ALL_UNIT_IDS.map((uid) => {
        const u = uid === 0 ? UNIT0 : unit(uid);
        const ls = lessonsOf(uid);
        const done = ls.filter((l) => s.lessons[l.id]).length;
        return (
          <section class="unit" key={uid} data-unit={uid}>
            <div class={'unit-head' + (unitDone(s, uid) ? ' done' : '')}>
              <div class="grow">
                <div class="small">Unidad {uid}{uid > 0 ? ` · lección ${uid} del libro` : ''}</div>
                <b><span class="han">{u.title}</span> · {u.es}</b>
              </div>
              <span class="small">{done}/{ls.length}</span>
            </div>
            <div class="nodes">
              {ls.map((l, k) => {
                const st = lessonStatus(s, l);
                const off = [0, 1, 2, 1, 0, -1, -2, -1][k % 8] * 46;
                const inner = (
                  <>
                    <span class={'node ' + st + ' ' + l.kind} aria-hidden="true">{st === 'done' ? '✓' : st === 'locked' ? '🔒' : ICON[l.kind]}</span>
                    <span class="node-label small">{l.title}</span>
                  </>
                );
                return (
                  <div class="node-wrap" key={l.id} style={{ transform: `translateX(${off}px)` }} data-current={st === 'current' ? 'true' : undefined}>
                    {st === 'locked' ? (
                      <div class="node-btn" aria-label={`${l.title} (bloqueada)`}>{inner}</div>
                    ) : (
                      <a class="node-btn" href={`#/leccion/${l.id}`} aria-label={l.title} data-lesson={l.id}>{inner}</a>
                    )}
                    {st === 'current' && <a class="bubble-start" href={`#/leccion/${l.id}`}>Empezar</a>}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
      <section class="unit">
        <div class="unit-head soon"><div class="grow"><div class="small">Próximamente</div><b>Unidades extra del nuevo HSK 3.0 (nivel 1)</b></div><span>🔒</span></div>
      </section>
    </div>
  );
}

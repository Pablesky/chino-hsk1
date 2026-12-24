import { useAppState } from '../lib/store';
import { dueCount, knownWords } from '../course/progress';
import { TopBar } from '../components/ui';

export function Practice() {
  const s = useAppState();
  const n = knownWords(s).length;
  const due = dueCount(s);
  const items: [string, string, string, string, boolean][] = [
    ['#/sesion/repaso', '🔁', 'Repasar', due ? `${due} palabras para repasar ahora` : 'Repaso de tus palabras más débiles', n >= 3],
    ['#/sesion/escuchar', '🎧', 'Escuchar', 'Oír palabras y frases, dictado con fichas', n >= 3],
    ['#/sesion/hablar', '🎤', 'Hablar', 'Di frases en voz alta', n >= 3],
    ['#/caracteres', '✍️', 'Caracteres', 'Orden de trazos y escritura con el dedo', true],
    ['#/pronunciacion/tonos', '🎵', 'Tonos', 'Entrenador de tonos con grupos mínimos', true],
    ['#/pronunciacion', '🔤', 'Tabla de pinyin', 'Todas las sílabas con audio', true],
    ['#/dialogos', '💬', 'Diálogos', 'Lee y escucha los diálogos del curso', true],
    ['#/hablar', '🗣️', 'Hablar libre y shadowing', 'Graba tu voz y compárala con el modelo', true],
  ];
  return (
    <div>
      <TopBar title="Practicar" />
      {n < 3 && <div class="banner info">Haz tu primera lección para desbloquear el repaso, escuchar y hablar.</div>}
      <div class="hub">
        {items.map(([href, ico, t, d, ok]) => ok ? (
          <a key={href} class="hub-card" href={href} data-testid={'hub-' + href.split('/').pop()}>
            <span class="hub-ico">{ico}</span><b>{t}</b><span class="small muted">{d}</span>
          </a>
        ) : (
          <div key={href} class="hub-card off"><span class="hub-ico">{ico}</span><b>{t}</b><span class="small muted">{d}</span></div>
        ))}
      </div>
    </div>
  );
}

import { useAppState } from '../lib/store';
import { TopBar } from '../components/ui';

export function More() {
  const s = useAppState();
  const items = [
    ['#/como-funciona', '🐼', '¿Cómo funciona?', 'El método, en pocas palabras'],
    ['#/clase', '➕', 'Mis palabras de clase', 'Añade el vocabulario de tus clases'],
    ['#/progreso', '📈', 'Progreso', 'Estadísticas y copia de seguridad'],
    ['#/ajustes', '⚙️', 'Ajustes', 'Pinyin, objetivo diario, voz, academia'],
    ['#/ayuda', '❓', 'Ayuda', 'Pinyin, tonos, voz china, instalación'],
  ];
  return (
    <div>
      <TopBar title="Más" />
      <ul class="list">
        {items.map(([href, ico, t, d]) => (
          <li key={href}>
            <a href={href} style={{ display: 'flex', gap: '14px', alignItems: 'center', flex: 1, textDecoration: 'none', color: 'inherit' }}>
              <span style={{ fontSize: '26px' }}>{ico}</span>
              <span class="grow"><b>{t}</b><br /><span class="small muted">{d}</span></span>›
            </a>
          </li>
        ))}
        <li>
          {s.settings.academyUrl ? (
            <a href={s.settings.academyUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', gap: '14px', alignItems: 'center', flex: 1, textDecoration: 'none', color: 'inherit' }}>
              <span style={{ fontSize: '26px' }}>🏫</span><span class="grow"><b>Mi academia</b><br /><span class="small muted">{s.settings.academyUrl}</span></span>↗
            </a>
          ) : (
            <a href="#/ajustes" style={{ display: 'flex', gap: '14px', alignItems: 'center', flex: 1, textDecoration: 'none', color: 'inherit' }}>
              <span style={{ fontSize: '26px' }}>🏫</span><span class="grow"><b>Enlace a mi academia</b><br /><span class="small muted">Añádelo en Ajustes</span></span>›
            </a>
          )}
        </li>
      </ul>
      <p class="small muted center" style={{ marginTop: '20px' }}>Chino HSK1 · funciona sin conexión · tus datos no salen del móvil</p>
    </div>
  );
}

import { useEffect, useState } from 'preact/hooks';
import { useRegisterSW } from 'virtual:pwa-register/preact';
import { Home } from './screens/Home';
import { Vocab } from './screens/Vocab';
import { Study } from './screens/Study';
import { Characters } from './screens/Characters';
import { Pronunciation } from './screens/Pronunciation';
import { Speak } from './screens/Speak';
import { Dialogues } from './screens/Dialogues';
import { ClassWords } from './screens/ClassWords';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';
import { Help } from './screens/Help';
import { More } from './screens/More';
import { useAppState } from './lib/store';

function useRoute() {
  const get = () => (location.hash.replace(/^#/, '') || '/').split('/').filter(Boolean).map(decodeURIComponent);
  const [route, setRoute] = useState(get());
  useEffect(() => {
    const on = () => { setRoute(get()); window.scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return route;
}

const NAV = [
  { href: '#/', key: '', ico: '家', label: 'Inicio' },
  { href: '#/vocabulario', key: 'vocabulario', ico: '词', label: 'Vocabulario' },
  { href: '#/caracteres', key: 'caracteres', ico: '字', label: 'Caracteres' },
  { href: '#/pronunciacion', key: 'pronunciacion', ico: '音', label: 'Pronunciar' },
  { href: '#/hablar', key: 'hablar', ico: '说', label: 'Hablar' },
  { href: '#/mas', key: 'mas', ico: '⋯', label: 'Más' },
];
const MORE_KEYS = ['dialogos', 'clase', 'progreso', 'ajustes', 'ayuda', 'mas'];

function UpdatePrompt() {
  const { needRefresh: [need, setNeed], offlineReady: [ready, setReady], updateServiceWorker } = useRegisterSW();
  useEffect(() => { if (ready) { const t = setTimeout(() => setReady(false), 3000); return () => clearTimeout(t); } }, [ready]);
  if (need)
    return (
      <div class="update-toast" role="status">
        <span class="grow">Hay una versión nueva de la app.</span>
        <button class="btn primary" onClick={() => updateServiceWorker(true)}>Actualizar</button>
        <button class="btn ghost" style={{ color: '#fff' }} onClick={() => setNeed(false)}>Luego</button>
      </div>
    );
  if (ready) return <div class="update-toast" role="status" onClick={() => setReady(false)}>Lista para usar sin conexión ✓</div>;
  return null;
}

export function App() {
  useAppState();
  const route = useRoute();
  const [head, arg] = route;
  let screen;
  switch (head) {
    case undefined: screen = <Home />; break;
    case 'vocabulario': screen = <Vocab />; break;
    case 'estudiar': screen = <Study />; break;
    case 'caracteres': screen = <Characters ch={arg} />; break;
    case 'pronunciacion': screen = <Pronunciation tab={arg} />; break;
    case 'hablar': screen = <Speak tab={arg} />; break;
    case 'dialogos': screen = <Dialogues id={arg} />; break;
    case 'clase': screen = <ClassWords />; break;
    case 'progreso': screen = <Progress />; break;
    case 'ajustes': screen = <Settings />; break;
    case 'ayuda': screen = <Help />; break;
    case 'mas': screen = <More />; break;
    default: screen = <Home />;
  }
  const active = head === 'estudiar' ? 'vocabulario' : MORE_KEYS.includes(head ?? '') ? 'mas' : head ?? '';
  return (
    <>
      <main class="app">{screen}</main>
      <nav class="nav" aria-label="Navegación principal">
        {NAV.map((n) => (
          <a key={n.key} href={n.href} class={active === n.key ? 'on' : ''} aria-current={active === n.key ? 'page' : undefined}>
            <span class="ico" aria-hidden="true">{n.ico}</span>
            {n.label}
          </a>
        ))}
      </nav>
      <UpdatePrompt />
    </>
  );
}

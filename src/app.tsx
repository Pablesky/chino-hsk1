import { useEffect, useState } from 'preact/hooks';
import { useRegisterSW } from 'virtual:pwa-register/preact';
import { Learn } from './screens/Learn';
import { Lesson, type SessionKind } from './screens/Lesson';
import { Onboarding } from './screens/Onboarding';
import { Practice } from './screens/Practice';
import { Vocab } from './screens/Vocab';
import { Characters } from './screens/Characters';
import { Pronunciation } from './screens/Pronunciation';
import { Speak } from './screens/Speak';
import { Dialogues } from './screens/Dialogues';
import { ClassWords } from './screens/ClassWords';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';
import { Help } from './screens/Help';
import { HowItWorks } from './screens/HowItWorks';
import { More } from './screens/More';
import { migratedFromV1, useAppState } from './lib/store';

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
  { href: '#/', key: '', ico: '学', label: 'Aprender' },
  { href: '#/practicar', key: 'practicar', ico: '练', label: 'Practicar' },
  { href: '#/palabras', key: 'palabras', ico: '词', label: 'Palabras' },
  { href: '#/mas', key: 'mas', ico: '⋯', label: 'Más' },
];
const PRACTICE_KEYS = ['practicar', 'caracteres', 'pronunciacion', 'hablar', 'dialogos', 'sesion'];
const MORE_KEYS = ['clase', 'progreso', 'ajustes', 'ayuda', 'mas', 'como-funciona'];

function UpdatePrompt() {
  const { needRefresh: [need, setNeed], offlineReady: [ready, setReady], updateServiceWorker } = useRegisterSW();
  useEffect(() => { if (ready) { const t = setTimeout(() => setReady(false), 3000); return () => clearTimeout(t); } }, [ready]);
  if (need)
    return (
      <div class="update-toast" role="status" data-testid="update-toast">
        <span class="grow">Hay una versión nueva de la app.</span>
        <button class="btn primary" onClick={() => updateServiceWorker(true)}>Actualizar</button>
        <button class="btn ghost" style={{ color: '#fff' }} onClick={() => setNeed(false)}>Luego</button>
      </div>
    );
  if (ready) return <div class="update-toast" role="status" onClick={() => setReady(false)}>Lista para usar sin conexión ✓</div>;
  return null;
}

export function App() {
  const s = useAppState();
  const route = useRoute();
  const [head, arg] = route;
  if (!s.onboarded && head !== 'sesion') return (<><main class="app"><Onboarding migrated={migratedFromV1} /></main><UpdatePrompt /></>);
  const inLesson = head === 'leccion' || head === 'sesion';
  let screen;
  switch (head) {
    case undefined: screen = <Learn />; break;
    case 'leccion': screen = <Lesson key={arg} lessonId={arg} />; break;
    case 'sesion': screen = <Lesson key={arg} session={arg as SessionKind} />; break;
    case 'practicar': screen = <Practice />; break;
    case 'palabras': screen = <Vocab />; break;
    case 'caracteres': screen = <Characters ch={arg} />; break;
    case 'pronunciacion': screen = <Pronunciation tab={arg} />; break;
    case 'hablar': screen = <Speak tab={arg} />; break;
    case 'dialogos': screen = <Dialogues id={arg} />; break;
    case 'clase': screen = <ClassWords />; break;
    case 'progreso': screen = <Progress />; break;
    case 'ajustes': screen = <Settings />; break;
    case 'ayuda': screen = <Help />; break;
    case 'como-funciona': screen = <HowItWorks />; break;
    case 'mas': screen = <More />; break;
    default: screen = <Learn />;
  }
  const active = PRACTICE_KEYS.includes(head ?? '') ? 'practicar' : MORE_KEYS.includes(head ?? '') ? 'mas' : head ?? '';
  return (
    <>
      <main class={'app' + (inLesson ? ' in-lesson' : '')}>{screen}</main>
      {!inLesson && (
        <nav class="nav" aria-label="Navegación principal">
          {NAV.map((n) => (
            <a key={n.key} href={n.href} class={active === n.key ? 'on' : ''} aria-current={active === n.key ? 'page' : undefined}>
              <span class="ico" aria-hidden="true">{n.ico}</span>
              {n.label}
            </a>
          ))}
        </nav>
      )}
      <UpdatePrompt />
    </>
  );
}

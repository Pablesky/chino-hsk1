import { useState } from 'preact/hooks';
import { update } from '../lib/store';
import { placeAt } from '../course/progress';
import { UNITS } from '../course/engine';
import { Mascot } from '../components/Mascot';
import { speak } from '../lib/speech';
import { VoiceSteps } from '../components/ui';

const SLIDES = [
  { t: '¡Hola! Soy Bao 🐼', p: 'Te acompaño en el curso de chino HSK1. Seguimos el orden del libro HSK Standard Course 1: 15 unidades, una por lección del libro, más una unidad 0 de pinyin y tonos. Cada día, abre la app y pulsa «Empezar»: siempre te digo qué toca.' },
  { t: 'Cómo es una lección', p: 'Cada lección dura de 3 a 5 minutos: palabras nuevas, escuchar, unir parejas, formar frases con fichas, gramática, tonos, escribir caracteres con el dedo y hablar. Pulsa «Comprobar» y verás al momento si está bien y por qué. Lo que falles vuelve al final de la lección.' },
  { t: 'XP, racha y repaso', p: 'Ganas XP al terminar lecciones; tu objetivo diario es de 30 XP (unas dos lecciones). La racha cuenta los días seguidos que practicas. No hay vidas: equivocarse es parte de aprender. La app recuerda qué palabras te cuestan y te las repasa en «Repasar», justo cuando empiezas a olvidarlas.' },
  { t: 'Audio y micrófono', p: 'La app lee el chino en voz alta con la voz china del móvil. En los ejercicios de hablar usa el micrófono (Chrome te pedirá permiso); si no puedes hablar en ese momento, pulsa «Ahora no puedo hablar». Prueba el sonido:' },
];

export function Onboarding({ migrated }: { migrated: boolean }) {
  const [i, setI] = useState(0);
  const [lesson, setLesson] = useState(1);
  if (i < SLIDES.length) {
    const sl = SLIDES[i];
    return (
      <div class="onb" data-testid="onboarding">
        <div class="dots">{SLIDES.map((_, k) => <i key={k} class={k === i ? 'on' : ''} />)}<i class={i === SLIDES.length ? 'on' : ''} /></div>
        <Mascot size={130} mood={i === 3 ? 'wow' : 'happy'} />
        <h1>{sl.t}</h1>
        <p>{sl.p}</p>
        {i === 0 && migrated && <div class="banner info small">Hemos renovado la app. Tus palabras de clase, tus caracteres escritos y el enlace a tu academia se conservan; el curso empieza de nuevo con el nuevo método.</div>}
        {i === 3 && (
          <>
            <button class="btn block" onClick={() => speak('你好！我们一起学汉语吧！', 0.9)}>🔊 Probar la voz: 你好！</button>
            <details class="small" style={{ marginTop: '8px' }}><summary>¿No se oye en chino?</summary><VoiceSteps /></details>
          </>
        )}
        <div class="onb-foot">
          {i > 0 && <button class="btn" onClick={() => setI(i - 1)}>Atrás</button>}
          <button class="btn primary grow" data-testid="onb-next" onClick={() => setI(i + 1)}>{i === SLIDES.length - 1 ? 'Empezar' : 'Siguiente'}</button>
        </div>
      </div>
    );
  }
  const finish = (unitId: number, test: boolean) => {
    update((st) => { placeAt(st, unitId); st.onboarded = true; });
    location.hash = test ? '#/sesion/prueba' : '#/';
  };
  return (
    <div class="onb" data-testid="placement">
      <Mascot size={100} />
      <h1>¿Empiezas de cero o ya vas por alguna lección del libro?</h1>
      <button class="btn primary big" data-testid="from-zero" onClick={() => finish(0, false)}>Empiezo de cero</button>
      <div class="card">
        <label class="field"><span>Ya voy por la lección…</span>
          <select class="input" value={lesson} onChange={(e) => setLesson(Number((e.target as HTMLSelectElement).value))} data-testid="placement-select">
            {UNITS.map((u) => <option key={u.id} value={u.id}>Lección {u.id} · {u.title} ({u.es})</option>)}
          </select>
        </label>
        <p class="small muted">Se abrirán todas las lecciones anteriores (podrás hacerlas cuando quieras) y empezarás por la lección {lesson}. Sus palabras entrarán en tus repasos.</p>
        <div class="row">
          <button class="btn grow" onClick={() => finish(lesson, false)}>Empezar en la lección {lesson}</button>
          {lesson > 1 && <button class="btn grow" onClick={() => finish(lesson, true)}>Prueba rápida primero</button>}
        </div>
      </div>
    </div>
  );
}

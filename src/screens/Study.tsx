import { useEffect, useMemo, useState } from 'preact/hooks';
import { getState, update, useAppState } from '../lib/store';
import { lookup } from '../lib/data';
import { queueFor } from '../lib/session';
import { CARD_TYPE_LABEL, GRADES, newCard, previewIntervals, review, cardId, type CardRec, type GradeName } from '../lib/srs';
import { dayKey } from '../lib/date';
import { speak } from '../lib/speech';
import { AudioButtons, Pinyin, SentenceView, TopBar, VoiceBanner } from '../components/ui';
import type { CardType } from '../lib/types';

type Item = { id: string; wordId: string; type: CardType; isNew: boolean };

/** Builds the session: due cards first, then new words (hanzi→meaning first, other directions later). */
function buildSession(): Item[] {
  const s = getState();
  const q = queueFor(s);
  const items: Item[] = q.due.map((c) => ({ id: c.id, wordId: c.wordId, type: c.type, isNew: false }));
  const types = s.settings.types;
  const first = types[0];
  const later: Item[] = [];
  q.newWordIds.forEach((w) => {
    items.push({ id: cardId(w, first), wordId: w, type: first, isNew: true });
    for (const t of types.slice(1)) later.push({ id: cardId(w, t), wordId: w, type: t, isNew: true });
  });
  const missing: Item[] = q.missing.map((m) => ({ id: cardId(m.wordId, m.type), wordId: m.wordId, type: m.type, isNew: true }));
  return [...items, ...missing, ...later];
}

export function Study() {
  const s = useAppState();
  const [queue, setQueue] = useState<Item[]>(() => buildSession());
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState(0);
  const item = queue[0];
  const word = item ? lookup(item.wordId, s.classWords) : undefined;
  const rec: CardRec | undefined = item ? s.cards[item.id] ?? newCard(item.wordId, item.type) : undefined;
  const intervals = useMemo(() => (rec ? previewIntervals(rec) : null), [item?.id, shown]);

  useEffect(() => {
    setShown(false);
    if (item?.type === 'audio2es' && word) speak(word.hanzi, getState().settings.rate);
  }, [item?.id, done]);

  if (!item || !word || !rec) {
    return (
      <div>
        <TopBar title="Estudiar" back="#/" />
        <div class="card center">
          <div class="han" style={{ fontSize: '56px' }}>太好了！</div>
          <p>{done ? `Has repasado ${done} tarjetas. ¡Hasta mañana!` : 'No tienes tarjetas pendientes ahora mismo.'}</p>
          <p class="muted small">Puedes subir las palabras nuevas por día en Ajustes, practicar caracteres o tonos.</p>
          <a class="btn primary block" href="#/">Volver al inicio</a>
        </div>
      </div>
    );
  }

  function grade(g: GradeName) {
    const now = new Date();
    const next = review(rec!, g, now);
    const wasNewWord = item.isNew && !Object.values(getState().cards).some((c) => c.wordId === item.wordId);
    update((st) => {
      st.cards[next.id] = next;
      const k = dayKey(now);
      const d = (st.days[k] ??= { reviews: 0, correct: 0, newWords: 0 });
      d.reviews++;
      if (g !== 'again') d.correct++;
      if (wasNewWord) d.newWords++;
    });
    const rest = queue.slice(1);
    // Cards that come back within the next 20 minutes are shown again in this session.
    const soon = new Date(next.due).getTime() - now.getTime() < 20 * 60 * 1000;
    if (soon) rest.splice(Math.min(rest.length, g === 'again' ? 3 : 6), 0, { ...item, isNew: false });
    setQueue(rest);
    setDone((n) => n + 1);
  }

  const showPy = s.settings.showPinyinFront;
  const sentence = word.sentences?.[0];
  return (
    <div class="study">
      <TopBar title={`Estudiar · quedan ${queue.length}`} back="#/" />
      {item.type === 'audio2es' && <VoiceBanner />}
      <div class="card flash" data-testid="flashcard" data-type={item.type}>
        <div class="kind">{item.isNew && !s.cards[item.id] ? '✨ Palabra nueva · ' : ''}{CARD_TYPE_LABEL[item.type]}</div>
        {item.type === 'hz2es' && (
          <>
            <div class="hz">{word.hanzi}</div>
            {(showPy || shown) && <div class="py"><Pinyin syl={word.pinyin} /></div>}
          </>
        )}
        {item.type === 'es2hz' && (
          <>
            <div class="es-front">{word.es}</div>
            <div class="muted small">{word.pos} · ¿Cómo se escribe y se dice en chino?</div>
            {shown && <div class="hz">{word.hanzi}</div>}
            {shown && <div class="py"><Pinyin syl={word.pinyin} /></div>}
          </>
        )}
        {item.type === 'audio2es' && (
          <>
            <button class="big-play" aria-label="Escuchar otra vez" onClick={() => speak(word.hanzi, s.settings.rate)}>🔊</button>
            <button class="btn ghost small" onClick={() => speak(word.hanzi, 0.55)}>🐢 Más despacio</button>
            {shown && <div class="hz">{word.hanzi}</div>}
            {shown && <div class="py"><Pinyin syl={word.pinyin} /></div>}
          </>
        )}
        {shown && (
          <>
            {item.type !== 'es2hz' && <div class="meaning"><span class="muted small">{word.pos}</span> {word.es}</div>}
            {word.mw && <div class="small muted">Clasificador: <span class="han">{word.mw}</span></div>}
            <div style={{ marginTop: '8px' }}><AudioButtons text={word.hanzi} /></div>
            {sentence && <SentenceView s={sentence} />}
          </>
        )}
      </div>
      {!shown ? (
        <div class="reveal">
          <button class="btn primary big" data-testid="show-answer" onClick={() => setShown(true)}>Mostrar respuesta</button>
        </div>
      ) : (
        <div class="grades" data-testid="grades">
          {GRADES.map((g) => (
            <button key={g.name} class={g.name} onClick={() => grade(g.name)}>
              {g.label}
              <small>{intervals?.[g.name]}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

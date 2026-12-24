import { useState } from 'preact/hooks';
import { useAppState } from '../lib/store';
import { courseById, lookup, TOPICS } from '../lib/data';
import { activeWordIds, queueFor } from '../lib/session';
import { isLearned } from '../lib/srs';
import { stripTones } from '../lib/pinyin';
import { Pinyin, TopBar, WordSheet } from '../components/ui';

export function Vocab() {
  const s = useAppState();
  const [topic, setTopic] = useState('');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const ids = activeWordIds(s);
  const words = ids.map((id) => lookup(id, s.classWords)!).filter(Boolean);
  const topics = [...new Set(words.map((w) => w.topic))];
  const needle = stripTones(q.trim());
  const shown = words.filter((w) =>
    (!topic || w.topic === topic) &&
    (!needle || w.hanzi.includes(q.trim()) || stripTones(w.pinyin.join('')).includes(needle.replace(/\s/g, '')) || stripTones(w.es).includes(needle)),
  );
  const queue = queueFor(s);
  const pending = queue.due.length + queue.newWordIds.length + queue.missing.length;
  return (
    <div>
      <TopBar title="Vocabulario" />
      <a class="btn primary big" href="#/estudiar">Estudiar {pending ? `(${pending})` : ''}</a>
      <p class="muted small">{courseById(s.settings.courseId).name} · {words.length} palabras{s.classWords.length ? ` (incluye ${s.classWords.length} de clase)` : ''}</p>
      <input class="input" type="search" placeholder="Buscar: hanzi, pinyin o español" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      <div class="chips" style={{ marginTop: '8px' }}>
        <button class={'chip' + (!topic ? ' on' : '')} onClick={() => setTopic('')}>Todas</button>
        {topics.map((t) => <button key={t} class={'chip' + (topic === t ? ' on' : '')} onClick={() => setTopic(t)}>{TOPICS[t] ?? t}</button>)}
      </div>
      <ul class="list">
        {shown.map((w) => (
          <li key={w.id}>
            <button class="wordrow" onClick={() => setOpen(w.id)}>
              <span class="h">{w.hanzi}</span>
              <span class="grow">
                <Pinyin syl={w.pinyin} /><br />
                <span class="small">{w.es}</span>
              </span>
              {isLearned(s.cards, w.id) ? <span title="Aprendida" style={{ color: 'var(--ok)' }}>✓</span> : null}
            </button>
          </li>
        ))}
      </ul>
      {open && <WordSheet id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

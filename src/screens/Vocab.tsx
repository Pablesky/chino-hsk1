import { useState } from 'preact/hooks';
import { useAppState } from '../lib/store';
import { UNITS, word } from '../course/engine';
import { isLearned } from '../lib/srs';
import { stripTones } from '../lib/pinyin';
import { Pinyin, TopBar, WordSheet } from '../components/ui';

export function Vocab() {
  const s = useAppState();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const needle = stripTones(q.trim()).replace(/\s/g, '');
  const match = (id: string) => {
    const w = word(id);
    return !needle || w.hanzi.includes(q.trim()) || stripTones(w.pinyin.join('')).includes(needle) || stripTones(w.es).includes(stripTones(q.trim()));
  };
  const learned = (id: string) => isLearned({ [`${id}::hz2es`]: s.words[id] }, id);
  const seen = Object.keys(s.words).length;
  return (
    <div>
      <TopBar title="Palabras" />
      <p class="small muted">Has visto {seen} palabras; ✓ = aprendida (la recuerdas desde hace al menos una semana).</p>
      <input class="input" type="search" placeholder="Buscar: hanzi, pinyin o español" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      {UNITS.map((u) => {
        const ws = u.words.filter(match);
        if (!ws.length) return null;
        return (
          <div key={u.id}>
            <h2 class="list-head">Unidad {u.id} · {u.es}</h2>
            <ul class="list">
              {ws.map((id) => {
                const w = word(id);
                return (
                  <li key={id} class={s.words[id] ? '' : 'unseen'}>
                    <button class="wordrow" onClick={() => setOpen(id)}>
                      <span class="h">{w.hanzi}</span>
                      <span class="grow"><Pinyin syl={w.pinyin} /><br /><span class="small">{w.es}</span></span>
                      {learned(id) ? <span style={{ color: 'var(--ok)' }} title="Aprendida">✓</span> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      {s.classWords.length > 0 && (
        <>
          <h2 class="list-head">Mis palabras de clase</h2>
          <ul class="list">{s.classWords.map((w) => (
            <li key={w.id}><span class="h han">{w.hanzi}</span><span class="grow"><Pinyin syl={w.pinyin} /><br /><span class="small">{w.es}</span></span></li>
          ))}</ul>
        </>
      )}
      {open && <WordSheet id={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

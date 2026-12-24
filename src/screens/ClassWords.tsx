import { useEffect, useState } from 'preact/hooks';
import { update, useAppState } from '../lib/store';
import { hasStrokes, WORDS } from '../lib/data';
import { newCard } from '../lib/srs';
import { Pinyin, TopBar } from '../components/ui';
import type { Word } from '../lib/types';

async function autoPinyin(hanzi: string): Promise<string> {
  const { pinyin } = await import('pinyin-pro');
  return pinyin(hanzi, { toneSandhi: true, type: 'array' }).filter((x) => x.trim()).join(' ');
}

const defaultTag = () => {
  const d = new Date();
  return `Clase ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

export function ClassWords() {
  const s = useAppState();
  const [hanzi, setHanzi] = useState('');
  const [py, setPy] = useState('');
  const [pyEdited, setPyEdited] = useState(false);
  const [es, setEs] = useState('');
  const [tag, setTag] = useState(() => s.classWords.at(-1)?.tag ?? defaultTag());
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (pyEdited) return;
    const h = hanzi.trim();
    if (!h) { setPy(''); return; }
    let live = true;
    autoPinyin(h).then((p) => live && setPy(p));
    return () => { live = false; };
  }, [hanzi, pyEdited]);

  const hanziOk = /^\p{Script=Han}+$/u.test(hanzi.trim());
  const existing = hanziOk ? WORDS[hanzi.trim()] : undefined;

  function save(e: Event) {
    e.preventDefault();
    const h = hanzi.trim();
    if (!hanziOk || !py.trim() || !es.trim()) { setMsg('Rellena los caracteres, el pinyin y el significado.'); return; }
    const w: Word = {
      id: 'c-' + Date.now().toString(36), hanzi: h, pinyin: py.trim().split(/\s+/), pos: '', topic: 'clase',
      es: es.trim(), tag: tag.trim() || defaultTag(), custom: true, created: new Date().toISOString(),
    };
    update((st) => { st.classWords.push(w); st.words[w.id] = newCard(w.id, 'hz2es'); });
    setMsg(`«${h}» añadida. Entra en tus repasos (Practicar > Repasar).`);
    setHanzi(''); setPy(''); setEs(''); setPyEdited(false);
  }
  function remove(id: string) {
    if (!confirm('¿Borrar esta palabra y su progreso?')) return;
    update((st) => {
      st.classWords = st.classWords.filter((w) => w.id !== id);
      delete st.words[id];
    });
  }
  const groups = new Map<string, Word[]>();
  for (const w of s.classWords) groups.set(w.tag ?? '', [...(groups.get(w.tag ?? '') ?? []), w]);
  return (
    <div>
      <TopBar title="Mis palabras de clase" back="#/mas" />
      <form class="card" onSubmit={save}>
        <label class="field"><span>Caracteres (hanzi)</span>
          <input class="input han" name="hanzi" lang="zh-CN" autocomplete="off" value={hanzi} onInput={(e) => setHanzi((e.target as HTMLInputElement).value)} placeholder="p. ej. 学校" />
        </label>
        {existing && <div class="banner info small">Esta palabra ya está en el curso: {existing.es}. Puedes añadirla igualmente.</div>}
        <label class="field"><span>Pinyin (automático, puedes corregirlo; sílabas separadas por espacios)</span>
          <input class="input" name="pinyin" autocomplete="off" value={py} onInput={(e) => { setPy((e.target as HTMLInputElement).value); setPyEdited(true); }} />
        </label>
        {py && <div style={{ fontSize: '20px', marginBottom: '6px' }}><Pinyin syl={py.trim().split(/\s+/)} /></div>}
        <label class="field"><span>Significado en español</span>
          <input class="input" name="es" autocomplete="off" value={es} onInput={(e) => setEs((e.target as HTMLInputElement).value)} placeholder="p. ej. colegio" />
        </label>
        <label class="field"><span>Etiqueta (lección o fecha)</span>
          <input class="input" name="tag" value={tag} onInput={(e) => setTag((e.target as HTMLInputElement).value)} />
        </label>
        <button class="btn primary block" type="submit">Añadir palabra</button>
        {msg && <p class="small" role="status">{msg}</p>}
      </form>
      {[...groups.entries()].reverse().map(([g, ws]) => (
        <div class="card" key={g}>
          <h2>{g}</h2>
          <ul class="list">
            {ws.map((w) => (
              <li key={w.id}>
                <span class="h">{w.hanzi}</span>
                <span class="grow"><Pinyin syl={w.pinyin} /><br /><span class="small">{w.es}</span>
                  {[...w.hanzi].some((c) => !hasStrokes(c)) && <span class="small muted"> · sin trazos sin conexión</span>}
                </span>
                <button class="icon-btn" aria-label={'Borrar ' + w.hanzi} onClick={() => remove(w.id)}>🗑</button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!s.classWords.length && <p class="muted center small">Aún no has añadido palabras. Las que añadas se estudian con las demás.</p>}
    </div>
  );
}

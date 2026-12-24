import { useEffect, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { toneOf } from '../lib/pinyin';
import { speak, hasChineseVoice, onVoicesChanged, ttsSupported } from '../lib/speech';
import { getState } from '../lib/store';
import type { Sentence, Token, Word } from '../lib/types';
import { CHARS, lookup, TOPICS } from '../lib/data';

/** Tone-coloured pinyin. `syl` = one entry per syllable; joined without spaces. */
export function Pinyin({ syl, class: cls = '' }: { syl: string[]; class?: string }) {
  return (
    <span class={'pinyin ' + cls}>
      {syl.map((s, i) => (
        <span key={i} class={'t' + (s === 'r' && i > 0 ? toneOf(syl[i - 1]) : toneOf(s))}>{s}</span>
      ))}
    </span>
  );
}

/** Sentence pinyin: tokens separated by spaces, punctuation attached. */
export function SentencePinyin({ tokens }: { tokens: Token[] }) {
  const parts: ComponentChildren[] = [];
  tokens.forEach((t, i) => {
    if (t.py) {
      if (parts.length) parts.push(' ');
      parts.push(<Pinyin key={i} syl={t.py} />);
    } else parts.push(<span key={i}>{t.t.replace(/，/g, ',').replace(/。/g, '.').replace(/？/g, '?').replace(/！/g, '!').replace(/——/g, ' — ')}</span>);
  });
  return <span class="pinyin">{parts}</span>;
}

export function useRate() { return getState().settings.rate; }

export function AudioButtons({ text, label = true }: { text: string; label?: boolean }) {
  const rate = useRate();
  return (
    <span class="row" style={{ gap: '6px', display: 'inline-flex' }}>
      <button class="icon-btn" aria-label="Escuchar" title="Escuchar" onClick={(e) => { e.stopPropagation(); speak(text, rate); }}>🔊</button>
      <button class="icon-btn" aria-label="Escuchar despacio" title="Despacio" onClick={(e) => { e.stopPropagation(); speak(text, 0.55); }}>🐢</button>
      {label ? null : null}
    </span>
  );
}

export function SentenceView({ s, showPinyin = true }: { s: Sentence; showPinyin?: boolean }) {
  return (
    <div class="example">
      <div class="row" style={{ alignItems: 'flex-start' }}>
        <div class="grow">
          <div class="zh">{s.zh}</div>
          {showPinyin && <div class="small"><SentencePinyin tokens={s.tokens} /></div>}
          <div class="muted small">{s.es}</div>
        </div>
        <AudioButtons text={s.zh} />
      </div>
    </div>
  );
}

export function WordInfo({ w, big = false }: { w: Word; big?: boolean }) {
  return (
    <div>
      <div class="row" style={{ justifyContent: 'center' }}>
        <span class="han" style={{ fontSize: big ? '56px' : '40px' }}>{w.hanzi}</span>
        <AudioButtons text={w.hanzi} />
      </div>
      <div class="py center" style={{ fontSize: '24px' }}><Pinyin syl={w.pinyin} /></div>
      <div class="center meaning" style={{ fontSize: '20px' }}>
        <span class="muted small">{w.pos}</span> {w.es}
      </div>
      {w.mw && <div class="center small muted">Clasificador: <span class="han">{w.mw}</span></div>}
      <div class="center small muted">{TOPICS[w.topic] ?? w.topic}{w.tag ? ' · ' + w.tag : ''}</div>
    </div>
  );
}

export function WordSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const w = lookup(id, getState().classWords);
  if (!w) return null;
  return (
    <div class="sheet-bg" onClick={onClose}>
      <div class="sheet" role="dialog" aria-label={w.hanzi} onClick={(e) => e.stopPropagation()}>
        <WordInfo w={w} big />
        {(w.sentences ?? []).map((s, i) => <SentenceView key={i} s={s} />)}
        <div class="row" style={{ marginTop: '12px' }}>
          {[...w.hanzi].filter((c) => CHARS[c]).map((c) => (
            <a key={c} class="btn" href={`#/caracteres/${encodeURIComponent(c)}`} onClick={onClose}>✍️ <span class="han">{c}</span></a>
          ))}
          <button class="btn grow" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  );
}

export function VoiceBanner() {
  const [ok, setOk] = useState(hasChineseVoice());
  const [waited, setWaited] = useState(false);
  useEffect(() => {
    const off = onVoicesChanged(() => setOk(hasChineseVoice()));
    const t = setTimeout(() => { setWaited(true); setOk(hasChineseVoice()); }, 1200);
    return () => { off(); clearTimeout(t); };
  }, []);
  if (ok || !waited) return null;
  return (
    <div class="banner" role="alert">
      <b>No hay voz china en este dispositivo.</b>{' '}
      {ttsSupported() ? 'El audio puede sonar mal o no sonar.' : 'Este navegador no puede leer en voz alta.'}{' '}
      <a href="#/ayuda">Cómo instalarla</a>
    </div>
  );
}

export function VoiceSteps() {
  return (
    <ol class="small">
      <li>Abre <b>Ajustes</b> del móvil.</li>
      <li>Busca <b>Texto a voz</b> (suele estar en Ajustes &gt; Sistema &gt; Idiomas &gt; <b>Salida de texto a voz</b>, o en Accesibilidad).</li>
      <li>Elige <b>Servicios de voz de Google</b> como motor preferido y toca la rueda ⚙️ que hay al lado.</li>
      <li>Toca <b>Instalar datos de voz</b> y elige <b>Chino (China continental)</b> / 中文（中国）. Descárgalo (mejor con wifi).</li>
      <li>Vuelve a esta app y ciérrala del todo y ábrela de nuevo.</li>
    </ol>
  );
}

export function TopBar({ title, back }: { title: string; back?: string }) {
  return (
    <div class="topbar">
      {back && <a class="back btn ghost" href={back} aria-label="Volver">‹</a>}
      <h1>{title}</h1>
    </div>
  );
}

export function TokenLine({ tokens, showPinyin, onTap, sel }: { tokens: Token[]; showPinyin: boolean; onTap: (t: Token) => void; sel?: string }) {
  return (
    <div class="tokens">
      {tokens.map((t, i) => {
        if (!t.py) return i === 0 ? <span key={i} class="punct">{t.t}</span> : null;
        const after = tokens[i + 1] && !tokens[i + 1].py ? tokens[i + 1].t : '';
        return (
          <span key={i} class="tokgrp">
            <button class={'tok' + (sel === t.t ? ' sel' : '')} onClick={() => onTap(t)} aria-label={t.t}>
              <span class="p">{showPinyin ? <Pinyin syl={t.py} /> : ''}</span>
              <span class="z">{t.t}</span>
            </button>
            {after && <span class="punct">{after}</span>}
          </span>
        );
      })}
    </div>
  );
}

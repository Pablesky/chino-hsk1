// Text-to-speech (speechSynthesis zh-CN) and speech recognition (webkitSpeechRecognition).
let voices: SpeechSynthesisVoice[] = [];
const voiceListeners = new Set<() => void>();

function refreshVoices() {
  if (!('speechSynthesis' in window)) return;
  voices = speechSynthesis.getVoices();
  voiceListeners.forEach((l) => l());
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}
export const onVoicesChanged = (l: () => void) => { voiceListeners.add(l); return () => voiceListeners.delete(l); };

export function ttsSupported() { return typeof window !== 'undefined' && 'speechSynthesis' in window; }
export function chineseVoice(): SpeechSynthesisVoice | undefined {
  const zh = voices.filter((v) => /^(zh|cmn)/i.test(v.lang));
  return zh.find((v) => /zh[-_]CN/i.test(v.lang)) ?? zh.find((v) => !/HK|yue/i.test(v.lang)) ?? zh[0];
}
export function hasChineseVoice() { return !!chineseVoice(); }

export function speak(text: string, rate = 0.9): Promise<void> {
  return new Promise((resolve) => {
    if (!ttsSupported()) return resolve();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'zh-CN';
    const v = chineseVoice();
    if (v) u.voice = v;
    u.rate = rate;
    u.onend = () => resolve();
    u.onerror = () => resolve();
    speechSynthesis.speak(u);
    // Some engines never fire onend if there is no voice.
    setTimeout(resolve, 1500 + text.length * 900 / rate);
  });
}

type Rec = { lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean; start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };

export function recognitionSupported(): boolean {
  const w = window as unknown as Record<string, unknown>;
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

/** Listen once in zh-CN. Resolves with the alternatives heard. */
export function listen(): { promise: Promise<string[]>; stop: () => void } {
  const w = window as unknown as Record<string, new () => Rec>;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  const r = new Ctor();
  r.lang = 'zh-CN';
  r.interimResults = false;
  r.maxAlternatives = 5;
  r.continuous = false;
  const promise = new Promise<string[]>((resolve, reject) => {
    let got: string[] = [];
    r.onresult = (e) => {
      const res = e.results[0];
      got = Array.from({ length: res.length }, (_, i) => res[i].transcript);
    };
    r.onerror = (e) => reject(new Error(e.error));
    r.onend = () => resolve(got);
  });
  r.start();
  return { promise, stop: () => r.stop() };
}

export const RECOGNITION_ERRORS: Record<string, string> = {
  'not-allowed': 'No hay permiso para usar el micrófono. Actívalo en los ajustes del navegador (icono del candado > Permisos > Micrófono).',
  'service-not-allowed': 'El reconocimiento de voz no está disponible en este navegador.',
  'no-speech': 'No te he oído. Pulsa el micrófono y habla cerca del móvil.',
  'audio-capture': 'No se encuentra ningún micrófono.',
  network: 'El reconocimiento de voz de Chrome necesita conexión a internet.',
  aborted: 'Se ha cancelado la escucha.',
};

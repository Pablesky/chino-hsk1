import { test, expect, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const SHOTS = process.env.SHOTS_DIR ?? 'docs/screenshots-v2';
mkdirSync(SHOTS, { recursive: true });
const shot = async (page: Page, name: string) => {
  await expect(page.getByText('Lista para usar sin conexión')).toBeHidden({ timeout: 8000 });
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
};

// Speech recognition is mocked: it "hears" exactly the phrase the exercise asks for.
const MOCK_SR = () => {
  class SR {
    lang = ''; interimResults = false; maxAlternatives = 1; continuous = false;
    onresult: ((e: unknown) => void) | null = null; onerror: unknown = null; onend: (() => void) | null = null;
    start() {
      const ex = (window as unknown as { __chinoEx?: { zh?: string } }).__chinoEx;
      setTimeout(() => {
        const r = [{ transcript: ex?.zh ?? '', confidence: 0.9 }];
        this.onresult?.({ results: [r] });
        this.onend?.();
      }, 300);
    }
    stop() {} abort() {}
  }
  (window as unknown as Record<string, unknown>).webkitSpeechRecognition = SR;
  (window as unknown as Record<string, unknown>).SpeechRecognition = SR;
};

type Ex = Record<string, any>;
const esTiles = (es: string) => es.replace(/\([^)]*\)/g, ' ').toLowerCase().replace(/[¿?¡!.,;:—–"«»]/g, ' ').replace(/\s+/g, ' ').trim().split(' ');

/** Answers the current exercise correctly (or wrongly if `wrong`), then presses Comprobar/Continuar. Returns its kind. */
async function answer(page: Page, wrong = false): Promise<string> {
  await page.waitForFunction(() => !!(window as any).__chinoEx);
  const ex: Ex = await page.evaluate(() => (window as any).__chinoEx);
  const opts = page.getByTestId(ex.kind === 'tone' ? 'tone-options' : 'options').getByRole('button');
  const clickOpt = async (i: number) => opts.nth(wrong ? (i + 1) % (await opts.count()) : i).click();
  switch (ex.kind) {
    case 'new': case 'tip': break;
    case 'choose': case 'listen': await clickOpt(ex.options.indexOf(ex.word)); break;
    case 'gap': await clickOpt(ex.gap.options.indexOf(ex.gap.answer)); break;
    case 'tone': await clickOpt(ex.options.indexOf(ex.answer)); break;
    case 'pinyin': await clickOpt(ex.options.indexOf(await page.evaluate((id) => (window as any).__chinoWords[id].pinyin.join(' '), ex.word))); break;
    case 'sound': await clickOpt(ex.options.indexOf(ex.answer)); break;
    case 'dialogue': await clickOpt(ex.dialogue.questions[ex.q].answer); break;
    case 'match': {
      for (const w of ex.pairs) {
        await page.locator(`.match > div:first-child [data-pair="${w}"]`).click();
        await page.locator(`.match > div:last-child [data-pair="${w}"]`).click();
      }
      break;
    }
    case 'build': {
      const target: string[] = ex.dir === 'zh2es' ? esTiles(ex.sentence.es) : ex.sentence.tokens.filter((t: Ex) => t.py).map((t: Ex) => t.t);
      const order = wrong ? [...target].reverse() : target;
      const used = new Set<number>();
      for (const t of order) {
        const i = ex.tiles.findIndex((x: string, k: number) => x === t && !used.has(k));
        used.add(i);
        await page.getByTestId('bank').locator('button').nth(i).click();
      }
      break;
    }
    case 'write': {
      const box = (await page.getByTestId('writer').boundingBox())!;
      const data = await page.evaluate(async (c) => (await (await fetch('strokes.json')).json())[c], ex.char);
      const pad = 14, size = box.width - 2, sc = (size - 2 * pad) / 1024;
      const P = ([x, y]: number[]) => ({ x: box.x + 1 + pad + x * sc, y: box.y + 1 + pad + (900 - y) * sc });
      const y0 = await page.evaluate(() => scrollY);
      for (const m of data.medians as number[][][]) {
        const pts = m.map(P);
        await page.mouse.move(pts[0].x, pts[0].y); await page.mouse.down();
        for (const p of pts.slice(1)) await page.mouse.move(p.x, p.y, { steps: 5 });
        await page.mouse.up(); await page.waitForTimeout(350);
      }
      expect(await page.evaluate(() => scrollY)).toBe(y0);
      break;
    }
    case 'speak': await page.getByTestId('mic').click(); break;
  }
  if (!['match', 'write', 'speak', 'new', 'tip'].includes(ex.kind)) await page.getByTestId('check').click();
  await page.getByTestId('continue').waitFor();
  return ex.kind;
}

test('Chino HSK1 v2: onboarding, first lesson, review and offline', async ({ page, context, baseURL }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await context.addInitScript(MOCK_SR);
  await page.goto(baseURL!);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });

  // Onboarding (4 screens) and placement.
  await expect(page.getByTestId('onboarding')).toBeVisible();
  for (let k = 1; k <= 4; k++) {
    await shot(page, `0${k}-tutorial-${k}`);
    await page.getByTestId('onb-next').click();
  }
  await expect(page.getByTestId('placement')).toBeVisible();
  await shot(page, '05-nivel-inicial');
  await page.getByTestId('from-zero').click();
  await expect(page.getByTestId('start')).toBeVisible();
  await shot(page, '06-camino');

  // The whole first lesson of unit 1 (it contains every exercise type).
  await page.goto(new URL('#/leccion/u1-l0', baseURL).href);
  const kinds = new Set<string>();
  let wrongDone = false;
  let n = 0;
  while (await page.getByTestId('player').isVisible()) {
    const ex: Ex = await page.evaluate(() => (window as any).__chinoEx);
    if (n === 0) await shot(page, '07-leccion-tip-con-ayuda');
    const makeWrong = !wrongDone && ex.kind === 'choose';
    const kind = await answer(page, makeWrong);
    kinds.add(kind);
    const shotName: Record<string, string> = { new: '08-palabra-nueva', choose: makeWrong ? '09-fallo-con-explicacion' : '09b-elegir', listen: '10-escuchar', match: '11-parejas', build: '12-frase-con-fichas', gap: '13-hueco-gramatica', tone: '14-tono', write: '15-escribir', speak: '16-hablar', dialogue: '17-dialogo' };
    if (shotName[kind] && !kinds.has('_' + kind)) { await shot(page, shotName[kind]); kinds.add('_' + kind); }
    if (makeWrong) {
      wrongDone = true;
      await expect(page.getByTestId('verdict')).toHaveAttribute('data-correct', 'false');
    }
    // Close coach marks as we go (first lesson shows them).
    if (await page.getByTestId('coach').isVisible()) await page.getByTestId('coach').getByRole('button').click();
    await page.getByTestId('continue').click();
    n++;
    if (await page.getByTestId('summary').isVisible()) break;
  }
  for (const k of ['tip', 'new', 'choose', 'listen', 'match', 'build', 'gap', 'tone', 'write', 'speak', 'dialogue']) expect(kinds, k).toContain(k);
  await expect(page.getByTestId('summary')).toBeVisible();
  await shot(page, '18-resumen');
  await page.getByTestId('summary-continue').click();
  await expect(page.locator('[data-lesson="u1-l0"] .node.done')).toBeVisible();
  await expect(page.locator('[data-current="true"]')).toBeVisible();
  await shot(page, '19-camino-tras-leccion');

  // A review session built from the words just learned.
  await page.goto(new URL('#/practicar', baseURL).href);
  await shot(page, '20-practicar');
  await page.getByTestId('hub-repaso').click();
  await expect(page.getByTestId('player')).toBeVisible();
  for (let k = 0; k < 40 && (await page.getByTestId('player').isVisible()); k++) {
    await answer(page);
    if (k === 0) await shot(page, '21-repaso');
    await page.getByTestId('continue').click();
  }
  await expect(page.getByTestId('summary')).toBeVisible();
  await page.getByTestId('summary-continue').click();

  for (const [h, name] of [['#/palabras', '22-palabras'], ['#/mas', '23-mas'], ['#/como-funciona', '24-como-funciona'], ['#/ajustes', '25-ajustes'], ['#/progreso', '26-progreso']]) {
    await page.goto(new URL(h, baseURL).href);
    await page.waitForTimeout(250);
    await shot(page, name);
  }

  // Offline reload: the service worker serves everything, progress persists.
  await page.goto(new URL('#/', baseURL).href);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('[data-lesson="u1-l0"] .node.done')).toBeVisible();
  await page.locator('a[data-lesson="u1-l0"]').click();
  await expect(page.getByTestId('player')).toBeVisible({ timeout: 10_000 });
  await answer(page); // the lesson works offline (stroke data, audio buttons, content)
  await shot(page, '27-sin-conexion-leccion');
  await context.setOffline(false);
  expect(errors).toEqual([]);
});

test('placement: start at lesson 5 of the book', async ({ page, baseURL }) => {
  await page.goto(baseURL!);
  for (let k = 0; k < 4; k++) await page.getByTestId('onb-next').click();
  await page.getByTestId('placement-select').selectOption('5');
  await page.getByRole('button', { name: 'Empezar en la lección 5' }).click();
  await expect(page.locator('[data-current="true"] [data-lesson="u5-l0"]')).toBeVisible();
  await expect(page.locator('[data-lesson="u3-l0"] .node.open')).toBeVisible();
  await shot(page, '28-nivel-leccion-5');
});

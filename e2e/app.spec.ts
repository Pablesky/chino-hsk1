import { test, expect, type Page } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';

const SHOTS = process.env.SHOTS_DIR ?? 'docs/screenshots';
mkdirSync(SHOTS, { recursive: true });
const shot = async (page: Page, name: string) => {
  await expect(page.getByText('Lista para usar sin conexión')).toBeHidden({ timeout: 8000 });
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
const go = async (page: Page, hash: string) => {
  await page.evaluate((h) => { location.hash = h; }, hash);
  await page.waitForTimeout(250);
};

test('Chino HSK1 at an Android phone viewport', async ({ page, context, baseURL }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(baseURL!);
  await expect(page.getByRole('heading', { name: /Chino HSK1/ })).toBeVisible();

  // Manifest and service worker are served relative to the app path; the offline install finishes quickly.
  const manifestHref = await page.evaluate(() => document.querySelector('link[rel=manifest]')?.getAttribute('href'));
  expect(manifestHref).toBe('./manifest.webmanifest');
  const manifest = await (await page.request.get(new URL('manifest.webmanifest', baseURL).href)).json();
  expect(manifest.name).toBe('Chino HSK1');
  expect(manifest.display).toBe('standalone');
  expect(manifest.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(true);
  const t0 = Date.now();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  console.log(`Service worker activo en ${Date.now() - t0} ms`);
  const swScope = await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.scope);
  expect(swScope).toBe(new URL('./', baseURL).href);
  await shot(page, '01-inicio');

  // 1. Study a few cards.
  await page.getByTestId('study-now').click();
  for (let i = 0; i < 4; i++) {
    await expect(page.getByTestId('flashcard')).toBeVisible();
    if (i === 0) await shot(page, '02-estudiar-pregunta');
    await page.getByTestId('show-answer').click();
    await expect(page.getByTestId('grades')).toBeVisible();
    if (i === 0) await shot(page, '03-estudiar-respuesta');
    await page.getByRole('button', { name: /^Bien/ }).click();
  }
  await go(page, '#/');
  await expect(page.getByText('4 / 30')).toBeVisible();

  await go(page, '#/vocabulario');
  await expect(page.locator('.list li').first()).toBeVisible();
  await shot(page, '04-vocabulario');

  // 2. Writing quiz: trace 八 stroke by stroke along the stroke medians.
  await go(page, '#/caracteres');
  await shot(page, '05-caracteres');
  await go(page, '#/caracteres/八');
  await page.getByTestId('start-quiz').click();
  const box = (await page.getByTestId('writer').boundingBox())!;
  const data = await page.evaluate(async () => (await (await fetch('strokes.json')).json())['八']);
  const pad = 14;
  const size = box.width - 2; // inner size (1px border)
  const scale = (size - 2 * pad) / 1024;
  const toScreen = ([x, y]: number[]) => ({ x: box.x + 1 + pad + x * scale, y: box.y + 1 + pad + (900 - y) * scale });
  const scrollBefore = await page.evaluate(() => scrollY);
  for (const median of data.medians as number[][][]) {
    const pts = median.map(toScreen);
    await page.mouse.move(pts[0].x, pts[0].y);
    await page.mouse.down();
    for (const p of pts.slice(1)) await page.mouse.move(p.x, p.y, { steps: 6 });
    await page.mouse.up();
    await page.waitForTimeout(400);
  }
  await expect(page.getByTestId('writer-msg')).toContainText(/Perfecto|Hecho/, { timeout: 10_000 });
  expect(await page.evaluate(() => scrollY)).toBe(scrollBefore);
  expect(await page.getByTestId('writer').evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');
  await shot(page, '06-caracter-escritura');

  // 3. Tone trainer.
  await go(page, '#/pronunciacion');
  await shot(page, '07-pronunciacion-tabla');
  await go(page, '#/pronunciacion/tonos');
  await page.getByTestId('tone-play').click();
  await page.getByTestId('tone-options').getByRole('button').first().click();
  await expect(page.getByTestId('tone-result')).toBeVisible();
  await shot(page, '08-entrenador-tonos');

  await go(page, '#/hablar');
  await shot(page, '09-hablar');
  await go(page, '#/hablar/shadowing');
  await shot(page, '10-shadowing');

  await go(page, '#/dialogos');
  await shot(page, '11-dialogos');
  await go(page, '#/dialogos/compras');
  await page.locator('.tok', { hasText: '苹果' }).first().click();
  await expect(page.getByTestId('token-sheet')).toContainText('manzana');
  await shot(page, '12-dialogo-compras');
  await page.getByTestId('token-sheet').getByRole('button', { name: 'Cerrar' }).click();

  // 4. Add a class word (pinyin is filled in automatically).
  await go(page, '#/clase');
  await page.locator('input[name=hanzi]').fill('书法');
  await expect(page.locator('input[name=pinyin]')).toHaveValue('shū fǎ');
  await page.locator('input[name=es]').fill('caligrafía');
  await page.getByRole('button', { name: 'Añadir palabra' }).click();
  await expect(page.getByText('«书法» añadida')).toBeVisible();
  await shot(page, '13-palabras-de-clase');

  // 5. Export a backup.
  await go(page, '#/progreso');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId('export').click()]);
  const path = `${SHOTS}/../e2e-backup.json`;
  await download.saveAs(path);
  const backup = JSON.parse(readFileSync(path, 'utf8'));
  expect(backup.kind).toBe('chino-hsk1-backup');
  expect(Object.keys(backup.state.cards).length).toBeGreaterThanOrEqual(3);
  expect(backup.state.classWords[0].hanzi).toBe('书法');
  expect(backup.state.settings.academyUrl).toBe('');
  await shot(page, '14-progreso');

  await go(page, '#/ajustes');
  await shot(page, '15-ajustes');
  await go(page, '#/ayuda');
  await shot(page, '16-ayuda');
  await go(page, '#/mas');
  await shot(page, '17-mas');

  // 6. Offline: reload with the network off; the service worker must serve everything.
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto(new URL('#/', baseURL).href);
  await page.reload();
  await expect(page.getByRole('heading', { name: /Chino HSK1/ })).toBeVisible();
  await expect(page.getByTestId('due-count')).toBeVisible();
  await go(page, '#/caracteres/学');
  await expect(page.locator('[data-testid=writer] svg path').first()).toBeAttached({ timeout: 10_000 });
  await go(page, '#/clase');
  await expect(page.getByText('书法').first()).toBeVisible(); // progress survived the reload
  await go(page, '#/');
  await shot(page, '18-sin-conexion');
  await context.setOffline(false);

  expect(errors).toEqual([]);
});

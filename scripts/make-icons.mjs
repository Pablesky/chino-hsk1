// Renders the PNG app icons with Playwright (system CJK font). Run: npm run icons
import { chromium } from '@playwright/test';
import { join } from 'node:path';
import { ROOT } from './lib-data.mjs';

const html = (size, maskable) => `<!doctype html><html><body style="margin:0">
<div style="width:${size}px;height:${size}px;background:${maskable ? '#b3261e' : 'transparent'};display:flex;align-items:center;justify-content:center">
  <div style="width:${maskable ? size : size * 0.92}px;height:${maskable ? size : size * 0.92}px;border-radius:${maskable ? 0 : size * 0.22}px;background:#b3261e;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-family:'PingFang SC','Noto Sans CJK SC',sans-serif">
    <div style="font-size:${size * (maskable ? 0.42 : 0.52)}px;font-weight:700;line-height:1">中</div>
    <div style="font-size:${size * (maskable ? 0.09 : 0.11)}px;font-weight:700;font-family:system-ui;letter-spacing:.04em;margin-top:${size * 0.03}px">HSK1</div>
  </div></div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
for (const [name, size, mask] of [['icon-192', 192, false], ['icon-512', 512, false], ['maskable-512', 512, true]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(html(size, mask));
  await page.screenshot({ path: join(ROOT, 'public', 'icons', name + '.png'), omitBackground: !mask });
}
await browser.close();
console.log('Iconos generados');

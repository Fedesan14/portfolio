import { chromium } from '@playwright/test';
import { mkdir, readFile } from 'node:fs/promises';
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4173';
await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
try {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto(base);
  await page.evaluate(() => document.fonts.ready);
  const overflow = await page.evaluate(() =>
    [...document.querySelectorAll('body *')]
      .map((element) => ({
        tag: element.tagName,
        class: element.className,
        text: element.textContent?.slice(0, 70),
        right: element.getBoundingClientRect().right,
        width: element.getBoundingClientRect().width,
      }))
      .filter((element) => element.right > innerWidth + 1),
  );
  console.log('Overflow at 320px:', JSON.stringify(overflow, null, 2));
  for (const mode of ['light', 'dark'])
    for (const width of [375, 1440]) {
      await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: width < 768 ? 900 : 1000 });
      await page.goto(base);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: `artifacts/hero-${mode}-${width}.png` });
    }
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto(base);
  const svg = await readFile('public/social-card.svg', 'utf8');
  await page.setContent(
    `<html><head><style>@font-face{font-family:Fraunces;src:url('${base}/assets/fonts/fraunces-latin.woff2')}@font-face{font-family:Inter;src:url('${base}/assets/fonts/inter-latin.woff2')}body{margin:0}text{font-family:Fraunces}text:last-child{font-family:Inter}</style></head><body>${svg}</body></html>`,
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: 'public/social-card.png' });
  console.log('Saved hero screenshots and the 1200×630 social card.');
} finally {
  await browser.close();
}

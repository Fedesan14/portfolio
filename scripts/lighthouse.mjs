import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
const probe = createServer();
await new Promise((resolve) => probe.listen(0, '127.0.0.1', resolve));
const port = probe.address().port;
await new Promise((resolve) => probe.close(resolve));
const browser = await chromium.launch({
  headless: true,
  args: [`--remote-debugging-port=${port}`],
});
await mkdir('artifacts/lighthouse', { recursive: true });
try {
  for (const preset of ['mobile', 'desktop']) {
    const options = {
      port,
      output: ['html', 'json'],
      logLevel: 'error',
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
    };
    const result = await lighthouse(
      process.env.PREVIEW_URL || 'http://127.0.0.1:4173/',
      options,
      preset === 'desktop' ? desktopConfig : undefined,
    );
    if (!result) throw new Error('Lighthouse did not return a report.');
    await writeFile(`artifacts/lighthouse/${preset}.html`, result.report[0]);
    await writeFile(`artifacts/lighthouse/${preset}.json`, result.report[1]);
    console.log(
      preset,
      JSON.stringify(
        Object.fromEntries(
          Object.entries(result.lhr.categories).map(([key, category]) => [
            key,
            Math.round(category.score * 100),
          ]),
        ),
      ),
    );
    console.log(
      'Metrics',
      JSON.stringify(
        Object.fromEntries(
          [
            'first-contentful-paint',
            'largest-contentful-paint',
            'total-blocking-time',
            'cumulative-layout-shift',
          ].map((key) => [key, result.lhr.audits[key]?.displayValue]),
        ),
      ),
    );
    console.log(
      'Findings',
      JSON.stringify(
        Object.entries(result.lhr.audits)
          .filter(([, audit]) => audit.score !== null && audit.score < 0.9)
          .map(([id, audit]) => ({ id, title: audit.title, value: audit.displayValue })),
      ),
    );
  }
} finally {
  await browser.close();
}

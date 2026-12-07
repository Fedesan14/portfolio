import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { articles, hasCV } from '../../src/content/generated';

const article = articles[0]!;
test('project discovery, filters, deep links and language identity', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('link', { name: 'Explorar proyectos', exact: true }).click();
  await expect(page).toHaveURL('/proyectos');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.getByLabel('Filtrar por categoría').selectOption('freelance');
  await page.getByLabel('Filtrar por estado').selectOption('production');
  await expect(page.getByText('No hay proyectos con estos filtros.')).toBeVisible();
  await page.getByRole('button', { name: 'Limpiar filtros' }).click();
  await page
    .getByRole('link', { name: /Manada Solidaria/ })
    .first()
    .click();
  await expect(page).toHaveURL('/proyectos/manada-solidaria');
  await expect(page.getByRole('heading', { name: 'Mi contribución', exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Cambiar a inglés' }).click();
  await expect(page).toHaveURL('/en/projects/manada-solidaria');
  await expect(page.getByRole('heading', { name: 'My contribution', exact: true })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'A shared need' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to projects' }).click();
  await expect(page).toHaveURL('/en/projects');
  expect(errors).toEqual([]);
});
test('theme starts from the system, persists and language remembers the home preference', async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Cambiar tema' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('link', { name: 'Cambiar a inglés' }).click();
  await page.goto('/');
  await expect(page).toHaveURL('/en');
});

test('blog discovery, article content and language identity', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('link', { name: 'Artículos', exact: true }).click();
  await expect(page).toHaveURL('/blog');
  await expect(page.getByText(article.summary.es, { exact: false })).toBeVisible();
  await page.getByRole('link', { name: article.title.es, exact: true }).click();
  await expect(page).toHaveURL(`/blog/${article.slug}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(article.title.es);
  await expect(page.getByRole('heading', { name: 'Mi arquitectura actual' })).toBeVisible();
  await page.getByRole('link', { name: 'Cambiar a inglés' }).click();
  await expect(page).toHaveURL(`/en/blog/${article.slug}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(article.title.en);
  await expect(page.getByRole('heading', { name: 'My current architecture' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.reload();
  await expect(page.getByRole('heading', { name: 'What I learned along the way' })).toBeVisible();
  expect(errors).toEqual([]);
});

for (const width of [375, 1440]) {
  test(`article contents navigate to headings and follow scrolling at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const locale of ['es', 'en'] as const) {
      const path = `${locale === 'en' ? '/en' : ''}/blog/${article.slug}`;
      const label = locale === 'es' ? 'Índice del artículo' : 'On this page';
      const title = locale === 'es' ? 'Migración a Linux' : 'Migrating to Linux';
      const id = locale === 'es' ? 'migracion-a-linux' : 'migrating-to-linux';
      await page.goto(path);
      const contents = page.getByRole('navigation', { name: label });
      const toggle = contents.getByRole('button', { name: label });
      if (width < 1024) {
        await expect(toggle).toHaveAttribute('aria-expanded', 'false');
        await toggle.click();
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      } else {
        const contentBox = await page.locator('article').boundingBox();
        const contentsBox = await contents.boundingBox();
        expect(contentsBox!.x).toBeGreaterThan(contentBox!.x + contentBox!.width);
      }
      const headings = page.locator('article h2, article h3, article h4, article h5, article h6');
      await expect(contents.getByRole('link')).toHaveCount(await headings.count());
      await page.screenshot({ path: `artifacts/article-toc-${locale}-${width}.png` });

      await contents.getByRole('link', { name: title, exact: true }).click();
      await expect(page).toHaveURL(`${path}#${id}`);
      const heading = page.getByRole('heading', { name: title, exact: true });
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      const headingBox = await heading.boundingBox();
      const headerBox = await page.locator('header').boundingBox();
      expect(headingBox!.y).toBeGreaterThan(headerBox!.y + headerBox!.height);
      if (width < 1024) await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      else {
        await expect(contents).toBeInViewport();
        await expect(contents.getByRole('link', { name: title, exact: true })).toHaveAttribute(
          'aria-current',
          'location',
        );
      }

      await page.reload();
      await expect(heading).toBeInViewport();
      const body = await page.locator('article').innerHTML();
      expect(body).toContain(`id="${id}"`);
      const activeLink = contents.locator('a[aria-current="location"]');
      await expect(activeLink).toHaveAttribute('href', `${path}#${id}`);

      const laterId = locale === 'es' ? 'seguridad-y-monitoreo' : 'security-and-monitoring';
      await page
        .locator(`#${laterId} + p`)
        .evaluate((element) => element.scrollIntoView({ behavior: 'instant', block: 'start' }));
      await expect(activeLink).toHaveAttribute('href', `${path}#${laterId}`);

      const earlierId = locale === 'es' ? 'mi-arquitectura-actual' : 'my-current-architecture';
      await page
        .locator(`#${earlierId} + p`)
        .evaluate((element) => element.scrollIntoView({ behavior: 'instant', block: 'start' }));
      await expect(activeLink).toHaveAttribute('href', `${path}#${earlierId}`);
      await expect(contents.locator(`a[href="${path}#${id}"]`)).not.toHaveAttribute('aria-current');
      await expect(page).toHaveURL(`${path}#${id}`);

      await page.evaluate(() =>
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
      );
      const lastHeadingId = await headings.last().getAttribute('id');
      await expect(activeLink).toHaveAttribute('href', `${path}#${lastHeadingId}`);

      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await expect(activeLink).toHaveCount(0);
    }
  });
}

test('keyboard, mobile menu, Escape, anchor navigation and focus', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ir al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  const open = page.getByRole('button', { name: 'Abrir menú' });
  await open.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(open).toBeFocused();
  await open.click();
  await page.getByRole('dialog').getByRole('link', { name: 'Formación', exact: true }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page).toHaveURL('/#formacion');
  await expect(page.locator('#formacion')).toBeInViewport();
});
test('all prerendered pages contain content and all internal links resolve', async ({
  request,
}) => {
  const { routes } = JSON.parse(await readFile(resolve('dist/route-manifest.json'), 'utf8')) as {
    routes: string[];
  };
  const links = new Set<string>();
  for (const route of routes) {
    const response = await request.get(route);
    expect(response.status(), route).toBe(200);
    const html = await response.text();
    expect(html).toContain('<h1');
    expect(html).toContain('rel="canonical"');
    expect(html).toContain('hreflang="x-default"');
    expect(html).toContain('data-styled=');
    expect(html).not.toContain('<!--app-html-->');
    for (const match of html.matchAll(/<a\b[^>]*href="([^"]+)"/g))
      if (match[1]?.startsWith('/')) links.add(match[1].split('#')[0] || '/');
  }
  for (const link of links) expect((await request.get(link)).status(), link).toBe(200);
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const route of routes) expect(sitemap).toContain(`<loc>https://fedesan.com${route}</loc>`);
  expect(sitemap).not.toContain('/404');
});
test('unknown routes and articles return real HTTP 404s in each language', async ({
  page,
  request,
}) => {
  for (const path of [
    '/no-existe',
    '/en/not-here',
    '/blog/unknown',
    '/en/blog/unknown',
    '/proyectos/unknown',
  ]) {
    expect((await request.get(path)).status()).toBe(404);
  }
  const response = await page.goto('/en/not-here');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Nothing here');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
});
test('analytics is absent without build configuration and CV is a real PDF', async ({
  page,
  request,
}) => {
  const external: string[] = [];
  page.on('request', (request) => {
    if (!request.url().startsWith('http://127.0.0.1:4173')) external.push(request.url());
  });
  await page.goto('/');
  await page.getByRole('link', { name: 'Explorar proyectos', exact: true }).click();
  expect(await page.locator('script[data-website-id]').count()).toBe(0);
  expect(external).toEqual([]);
  const pdf = await request.get('/cv/Federico-Sanchez-CV.pdf');
  expect(pdf.status()).toBe(hasCV ? 200 : 404);
  if (hasCV) expect((await pdf.body()).subarray(0, 4).toString()).toBe('%PDF');
});
for (const mode of ['light', 'dark'] as const) {
  test(`responsive layouts and screenshots in ${mode} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
    for (const width of [320, 375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: width < 768 ? 850 : 1000 });
      for (const path of [
        '/',
        '/proyectos',
        '/en/projects/ecosistema-personal',
        '/blog',
        `/en/blog/${article.slug}`,
      ]) {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
          `${path} ${width}px`,
        ).toBe(true);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      }
      if (width === 375 || width === 1440) {
        await page.goto('/');
        await page.screenshot({ path: `artifacts/home-${mode}-${width}.png`, fullPage: true });
        await page.goto('/en/projects');
        await page.screenshot({ path: `artifacts/projects-${mode}-${width}.png`, fullPage: true });
      }
    }
  });
  test(`WCAG A/AA automated checks in ${mode} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
    for (const path of [
      '/',
      '/proyectos',
      '/en/projects/manada-solidaria',
      '/blog',
      `/en/blog/${article.slug}`,
    ]) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const result = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();
      expect(
        result.violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map((node) => node.target),
        })),
      ).toEqual([]);
    }
  });
}

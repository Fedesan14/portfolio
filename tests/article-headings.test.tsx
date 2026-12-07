import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import * as fixture from './fixtures/content/blog/outline.es.mdx';
import type { MDXModule } from '../src/features/blog/types';

it('compiles article links with readable text and unique anchors, excluding code blocks', () => {
  const { default: Content, headings } = fixture as MDXModule;
  expect(headings).toEqual([
    { id: 'que-aprendi', text: '¿Qué aprendí?', depth: 2 },
    { id: 'usar-docker-y-coolify', text: 'Usar Docker y Coolify', depth: 3 },
    { id: 'que-aprendi-1', text: '¿Qué aprendí?', depth: 2 },
    { id: 'que-aprendi-1-1', text: 'Qué aprendí 1', depth: 2 },
    { id: 'que-aprendi-2', text: '¿Qué aprendí?', depth: 2 },
  ]);

  const article = document.createElement('article');
  article.innerHTML = renderToStaticMarkup(<Content />);
  const renderedHeadings = Array.from(article.querySelectorAll('h2, h3'));
  expect(renderedHeadings.map((heading) => heading.id)).toEqual(headings?.map(({ id }) => id));
  expect(renderedHeadings.every((heading) => heading.getAttribute('tabindex') === '-1')).toBe(true);
});

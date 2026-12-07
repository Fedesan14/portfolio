import { describe, expect, it } from 'vitest';
import { projectSchema, articleSchema } from '../src/content/schema';
import { projects, articles } from '../src/content/generated';
import { es, en } from '../src/i18n/copy';
import { yearsSince } from '../src/lib/dates';
const translations = import.meta.glob('../src/content/projects/*.mdx');
const articleTranslations = import.meta.glob('../src/content/blog/*.mdx');
describe('publication content', () => {
  it('has six validated projects and local translations', () => {
    expect(projects).toHaveLength(6);
    for (const project of projects) {
      expect(projectSchema.safeParse(project).success).toBe(true);
      for (const locale of ['es', 'en'])
        expect(translations).toHaveProperty(
          `../src/content/projects/${project.slug}.${locale}.mdx`,
        );
    }
    expect(new Set(projects.map((project) => project.slug)).size).toBe(6);
  });
  it('has validated published articles with local translations', () => {
    expect(articles.length).toBeGreaterThan(0);
    for (const article of articles) {
      expect(articleSchema.safeParse(article).success).toBe(true);
      expect(article.published).toBe(true);
      for (const locale of ['es', 'en'])
        expect(articleTranslations).toHaveProperty(
          `../src/content/blog/${article.slug}.${locale}.mdx`,
        );
    }
    expect(new Set(articles.map((article) => article.slug)).size).toBe(articles.length);
  });
  it('rejects unsafe links, invalid slugs, incomplete translations and unknown metadata', () => {
    const project = projects[0]!;
    expect(projectSchema.safeParse({ ...project, slug: '../private' }).success).toBe(false);
    expect(projectSchema.safeParse({ ...project, title: { es: 'Sin traducción' } }).success).toBe(
      false,
    );
    expect(
      projectSchema.safeParse({
        ...project,
        links: [{ kind: 'website', url: 'javascript:alert(1)' }],
      }).success,
    ).toBe(false);
    expect(projectSchema.safeParse({ ...project, internalMetric: 42 }).success).toBe(false);
    expect(articleSchema.safeParse({ slug: 'draft', published: true }).success).toBe(false);
  });
  it('has complete UI translation parity', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort());
    expect(Object.values(en).every((value) => value.length > 0)).toBe(true);
  });
  it('calculates experience from the anniversary instead of a fixed number', () => {
    expect(yearsSince('2022-04-01', '2026-03-31')).toBe(3);
    expect(yearsSince('2022-04-01', '2026-04-01')).toBe(4);
    expect(yearsSince('2022-04-01', '2027-04-01')).toBe(5);
    expect(yearsSince('2022-04-01', '2021-01-01')).toBe(0);
  });
});

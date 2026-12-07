import type { ComponentType } from 'react';
import { resolveRoute, type Locale, type PageKind } from '../lib/routing';
import { mdxLoaders } from '../content/mdx.generated';
import type { MDXModule } from '../features/blog/types';
export type PageProps = { locale: Locale; slug?: string };
type PageModule = { default: ComponentType<PageProps> };
const pages: Record<PageKind, () => Promise<PageModule>> = {
  home: () => import('../pages/Home'),
  projects: () => import('../pages/Projects'),
  project: () => import('../pages/Project'),
  blog: () => import('../pages/Blog'),
  article: () => import('../pages/Blog'),
  privacy: () => import('../pages/Privacy'),
  notFound: () => import('../pages/NotFound'),
};
const pageCache = new Map<PageKind, ComponentType<PageProps>>();
const contentCache = new Map<string, MDXModule>();
const pending = new Map<string, Promise<void>>();
const keyFor = (folder: string, slug: string, locale: Locale) =>
  `../content/${folder}/${slug}.${locale}.mdx`;
function getContent(folder: string, slug: string, locale: Locale) {
  const content = contentCache.get(keyFor(folder, slug, locale));
  if (!content) throw new Error(`Content was not preloaded: ${slug}.${locale}`);
  return content;
}
export function getMDX(folder: string, slug: string, locale: Locale) {
  return getContent(folder, slug, locale).default;
}
export function getArticleHeadings(slug: string, locale: Locale) {
  return getContent('blog', slug, locale).headings ?? [];
}
export function preloadRoute(pathname: string): Promise<void> {
  const route = resolveRoute(pathname);
  const key = `${route.kind}:${route.locale}:${route.slug ?? ''}`;
  if (!pending.has(key)) {
    const load = async () => {
      const tasks: Promise<unknown>[] = [];
      if (!pageCache.has(route.kind))
        tasks.push(pages[route.kind]().then((module) => pageCache.set(route.kind, module.default)));
      if (route.kind === 'project' || route.kind === 'article') {
        const mdxKey = keyFor(
          route.kind === 'project' ? 'projects' : 'blog',
          route.slug!,
          route.locale,
        );
        const loader = mdxLoaders[mdxKey];
        if (!loader) throw new Error(`Missing local MDX: ${mdxKey}`);
        tasks.push(loader().then((module) => contentCache.set(mdxKey, module)));
      }
      await Promise.all(tasks);
    };
    pending.set(key, load());
  }
  return pending.get(key)!;
}
export function readyPage(pathname: string) {
  const route = resolveRoute(pathname);
  const Page = pageCache.get(route.kind);
  if (
    !Page ||
    ((route.kind === 'project' || route.kind === 'article') &&
      !contentCache.has(
        keyFor(route.kind === 'project' ? 'projects' : 'blog', route.slug!, route.locale),
      ))
  )
    throw preloadRoute(pathname);
  return { Page, route };
}

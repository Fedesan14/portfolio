import { projects, articles } from '../content/generated';
export type Locale = 'es' | 'en';
export type PageKind =
  'home' | 'projects' | 'project' | 'blog' | 'article' | 'privacy' | 'notFound';
export type PageRoute = { kind: PageKind; locale: Locale; slug?: string };
export const localeFromPath = (path: string): Locale => (/^\/en(?:\/|$)/.test(path) ? 'en' : 'es');
export function pathFor(kind: PageKind, locale: Locale, slug?: string) {
  const prefix = locale === 'en' ? '/en' : '';
  const paths = {
    home: '',
    projects: locale === 'en' ? '/projects' : '/proyectos',
    project: `${locale === 'en' ? '/projects' : '/proyectos'}/${slug ?? ''}`,
    blog: '/blog',
    article: `/blog/${slug ?? ''}`,
    privacy: locale === 'en' ? '/privacy' : '/privacidad',
    notFound: '/404',
  };
  return `${prefix}${paths[kind]}` || '/';
}
export function resolveRoute(pathname: string): PageRoute {
  const locale = localeFromPath(pathname);
  const clean = pathname.replace(/\/$/, '') || '/';
  for (const kind of ['home', 'projects', 'privacy'] as const)
    if (clean === pathFor(kind, locale)) return { kind, locale };
  if (locale === 'en' && clean === '/en') return { kind: 'home', locale };
  const project = projects.find((p) => pathFor('project', locale, p.slug) === clean);
  if (project) return { kind: 'project', locale, slug: project.slug };
  if (articles.length && clean === pathFor('blog', locale)) return { kind: 'blog', locale };
  const article = articles.find((p) => pathFor('article', locale, p.slug) === clean);
  if (article) return { kind: 'article', locale, slug: article.slug };
  return { kind: 'notFound', locale };
}
export const allRoutes = () =>
  (['es', 'en'] as const).flatMap((locale) => [
    pathFor('home', locale),
    pathFor('projects', locale),
    ...projects.map((p) => pathFor('project', locale, p.slug)),
    pathFor('privacy', locale),
    ...(articles.length
      ? [pathFor('blog', locale), ...articles.map((a) => pathFor('article', locale, a.slug))]
      : []),
  ]);
export function switchLocale(path: string, locale: Locale) {
  const [pathname = '/', hash] = path.split('#');
  const route = resolveRoute(pathname.split('?')[0] ?? '/');
  return (
    pathFor(route.kind === 'notFound' ? 'home' : route.kind, locale, route.slug) +
    (hash && route.kind === 'home' ? `#${hash}` : '')
  );
}

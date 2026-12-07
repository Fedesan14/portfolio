import { projects, articles } from '../content/generated';
import { professional } from '../content/profile';
import { resolveRoute, pathFor, type Locale } from './routing';
const origin = 'https://fedesan.com';
const descriptions: Record<Locale, string> = {
  es: 'Soy Federico Sanchez, Software Engineer. Desarrollo software con Java, Kotlin y Spring Boot, construyo proyectos y acompaño a otros ingenieros.',
  en: 'I’m Federico Sanchez, a Software Engineer. I develop software with Java, Kotlin and Spring Boot, build projects and support other engineers.',
};
export function getSEO(pathname: string) {
  const route = resolveRoute(pathname);
  const { locale, kind, slug } = route;
  const item =
    kind === 'project'
      ? projects.find((project) => project.slug === slug)
      : kind === 'article'
        ? articles.find((article) => article.slug === slug)
        : undefined;
  const label =
    item?.title[locale] ??
    (kind === 'projects'
      ? locale === 'es'
        ? 'Proyectos'
        : 'Projects'
      : kind === 'privacy'
        ? locale === 'es'
          ? 'Privacidad'
          : 'Privacy'
        : kind === 'notFound'
          ? '404'
          : kind === 'blog'
            ? locale === 'es'
              ? 'Artículos'
              : 'Articles'
            : 'Software Engineer');
  const title =
    kind === 'home' ? 'Federico Sanchez · Software Engineer — fedesan.' : `${label} — fedesan.`;
  const canonical = origin + pathFor(kind, locale, slug);
  const description = item?.summary[locale] ?? descriptions[locale];
  const person = {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: professional.name,
    url: origin,
    jobTitle: professional.title,
    sameAs: [professional.linkedin, professional.github],
  };
  const creative = item
    ? {
        '@type': kind === 'article' ? 'BlogPosting' : 'CreativeWork',
        name: item.title[locale],
        description,
        url: canonical,
        inLanguage: locale,
        author: { '@id': `${origin}/#person` },
      }
    : undefined;
  return {
    title,
    description,
    canonical,
    locale,
    noindex: kind === 'notFound',
    alternates: (['es', 'en'] as const).map((lang) => ({
      lang,
      href: origin + pathFor(kind, lang, slug),
    })),
    defaultUrl: origin + pathFor(kind, 'es', slug),
    jsonld: {
      '@context': 'https://schema.org',
      '@graph': [person, ...(creative ? [creative] : [])],
    },
  };
}

import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { getSEO } from '../lib/seo';
const scrolls = new Map<string, number>();
let firstMount = true;
export function RouteEffects() {
  const location = useLocation();
  const navigation = useNavigationType();
  useEffect(() => {
    const seo = getSEO(location.pathname);
    document.title = seo.title;
    document.documentElement.lang = seo.locale;
    const description = document.querySelector('meta[name="description"]');
    description?.setAttribute('content', seo.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', seo.canonical);
    for (const alternate of seo.alternates)
      document
        .querySelector(`link[hreflang="${alternate.lang}"]`)
        ?.setAttribute('href', alternate.href);
    document.querySelector('link[hreflang="x-default"]')?.setAttribute('href', seo.defaultUrl);
    for (const [property, content] of Object.entries({
      'og:title': seo.title,
      'og:description': seo.description,
      'og:url': seo.canonical,
      'og:locale': seo.locale === 'es' ? 'es_AR' : 'en_US',
    }))
      document.querySelector(`meta[property="${property}"]`)?.setAttribute('content', content);
    document
      .querySelector('script[type="application/ld+json"]')
      ?.replaceChildren(document.createTextNode(JSON.stringify(seo.jsonld)));
    document
      .querySelector('meta[name="robots"]')
      ?.setAttribute('content', seo.noindex ? 'noindex, follow' : 'index, follow');
    const frame = requestAnimationFrame(() => {
      if (location.hash) {
        let id = location.hash.slice(1);
        try {
          id = decodeURIComponent(id);
        } catch {
          /* Invalid hash remains harmless. */
        }
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({ behavior: 'instant', block: 'start' });
          if (!firstMount) {
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
          }
        }
      } else if (navigation === 'POP' && scrolls.has(location.key))
        window.scrollTo({ top: scrolls.get(location.key), behavior: 'instant' });
      else if (!firstMount) window.scrollTo({ top: 0, behavior: 'instant' });
      if (!firstMount && !location.hash)
        document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
      firstMount = false;
    });
    return () => {
      cancelAnimationFrame(frame);
      scrolls.set(location.key, window.scrollY);
    };
  }, [location.pathname, location.hash, location.key, navigation]);
  return null;
}

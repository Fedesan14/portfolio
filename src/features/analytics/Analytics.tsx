import { useEffect } from 'react';
import { analyticsConfig, privacyOptOut } from './config';
export const analytics = analyticsConfig(import.meta.env);
declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string>) => void };
  }
}
export function Analytics() {
  useEffect(() => {
    if (
      !analytics ||
      privacyOptOut(navigator) ||
      !['fedesan.com', 'www.fedesan.com'].includes(location.hostname) ||
      document.querySelector('[data-website-id]')
    )
      return;
    const script = document.createElement('script');
    script.src = analytics.scriptUrl;
    script.defer = true;
    script.setAttribute('data-website-id', analytics.websiteId);
    script.setAttribute('data-domains', 'fedesan.com,www.fedesan.com');
    script.setAttribute('data-exclude-search', 'true');
    script.setAttribute('data-exclude-hash', 'true');
    script.setAttribute('data-do-not-track', 'true');
    document.head.append(script);
    // The official tracker owns SPA pageviews. Do not manually track pageviews.
  }, []);
  return null;
}
// eslint-disable-next-line react-refresh/only-export-components
export function trackEvent(
  event: 'linkedin-click' | 'github-click' | 'cv-download' | 'project-open' | 'gmail-click',
  slug?: string,
) {
  if (analytics && !privacyOptOut(navigator))
    window.umami?.track(event, slug ? { project: slug } : undefined);
}

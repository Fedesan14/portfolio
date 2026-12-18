import { useEffect } from 'react';
import { analytics, trackingAllowed, notifyAnalyticsReady } from './client';
export function Analytics() {
  useEffect(() => {
    if (!analytics || !trackingAllowed() || document.querySelector('[data-website-id]')) return;
    const script = document.createElement('script');
    script.src = analytics.scriptUrl;
    script.defer = true;
    script.addEventListener('load', notifyAnalyticsReady, { once: true });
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

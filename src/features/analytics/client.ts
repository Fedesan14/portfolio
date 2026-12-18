import { analyticsConfig, privacyOptOut } from './config';
import type { AnalyticsEventArgs } from './events';

export const analytics = analyticsConfig(import.meta.env);
const readyEvent = 'portfolio-analytics-ready';
export function notifyAnalyticsReady() {
  window.dispatchEvent(new Event(readyEvent));
}
export function onAnalyticsReady(callback: () => void) {
  window.addEventListener(readyEvent, callback);
  return () => window.removeEventListener(readyEvent, callback);
}
declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string>) => unknown };
  }
}

export function trackingAllowed(): boolean {
  if (!analytics || typeof window === 'undefined') return false;
  if (!['fedesan.com', 'www.fedesan.com'].includes(window.location.hostname)) return false;
  if (privacyOptOut(navigator)) return false;
  try {
    return !window.localStorage.getItem('umami.disabled');
  } catch {
    return false;
  }
}

// No queue: blocked or unavailable analytics must never delay a user action.
export function trackEvent(...[event, properties]: AnalyticsEventArgs): boolean {
  if (!trackingAllowed() || !window.umami) return false;
  try {
    const result = window.umami.track(event, properties);
    // Providers may throw synchronously or reject asynchronously.
    void Promise.resolve(result).catch(() => {});
    return true;
  } catch {
    return false;
  }
}

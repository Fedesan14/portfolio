export type AnalyticsConfig = { scriptUrl: string; websiteId: string };
export function analyticsConfig(env: {
  PROD?: boolean;
  MODE?: string;
  VITE_UMAMI_SCRIPT_URL?: string;
  VITE_UMAMI_WEBSITE_ID?: string;
}): AnalyticsConfig | null {
  if (!env.PROD || env.MODE === 'test' || !env.VITE_UMAMI_SCRIPT_URL || !env.VITE_UMAMI_WEBSITE_ID)
    return null;
  try {
    const url = new URL(env.VITE_UMAMI_SCRIPT_URL);
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(env.VITE_UMAMI_WEBSITE_ID)
    )
      return null;
    return { scriptUrl: url.href, websiteId: env.VITE_UMAMI_WEBSITE_ID };
  } catch {
    return null;
  }
}
export function privacyOptOut(nav: { doNotTrack?: string | null; globalPrivacyControl?: boolean }) {
  return nav.doNotTrack === '1' || nav.doNotTrack === 'yes' || nav.globalPrivacyControl === true;
}

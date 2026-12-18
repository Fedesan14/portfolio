import { afterEach, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';

afterEach(() => {
  vi.unstubAllEnvs();
  delete window.umami;
});

it.each([
  { production: false, mode: 'development' },
  { production: true, mode: 'test' },
  { production: true, mode: 'production' }, // localhost stays excluded even with valid build settings.
])(
  'does not send events or load the tracker in $mode on localhost',
  async ({ production, mode }) => {
    vi.resetModules();
    vi.stubEnv('PROD', production);
    vi.stubEnv('MODE', mode);
    vi.stubEnv('VITE_UMAMI_SCRIPT_URL', 'https://analytics.fedesan.com/script.js');
    vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '68442888-8427-44f4-af09-60572b1ca8c7');
    const { trackEvent } = await import('../src/features/analytics/client');
    const { Analytics } = await import('../src/features/analytics/Analytics');
    window.umami = { track: vi.fn() };
    render(<Analytics />);
    expect(trackEvent('cv-download', { language: 'es' })).toBe(false);
    expect(window.umami.track).not.toHaveBeenCalled();
    expect(document.querySelector('[data-website-id]')).toBeNull();
  },
);

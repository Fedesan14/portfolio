// @vitest-environment-options {"url":"https://fedesan.com"}
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { trackEvent, trackingAllowed } from '../src/features/analytics/client';
import { Analytics } from '../src/features/analytics/Analytics';
import { useSectionTracking } from '../src/features/analytics/useSectionTracking';
import type { SectionId } from '../src/features/analytics/events';
import { ThemePreference, useThemePreference } from '../src/features/theme/ThemeProvider';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from 'styled-components';
import { I18nextProvider } from 'react-i18next';
import { theme } from '../src/styles/theme';
import { createI18n } from '../src/i18n';
import { Header } from '../src/layouts/Header';
import { Footer } from '../src/layouts/Footer';
import Home from '../src/pages/Home';
import Project from '../src/pages/Project';
import Blog from '../src/pages/Blog';
import { projects, articles } from '../src/content/generated';
import { preloadRoute } from '../src/app/loaders';
import { pathFor } from '../src/lib/routing';
import { notifyAnalyticsReady } from '../src/features/analytics/client';

vi.hoisted(() => {
  vi.stubEnv('PROD', true);
  vi.stubEnv('MODE', 'production');
  vi.stubEnv('VITE_UMAMI_SCRIPT_URL', 'https://analytics.fedesan.com/script.js');
  vi.stubEnv('VITE_UMAMI_WEBSITE_ID', '68442888-8427-44f4-af09-60572b1ca8c7');
});
vi.mock('../src/features/blog/TableOfContents', () => ({ TableOfContents: () => null }));

const preventNavigation = (event: Event) => event.preventDefault();

beforeEach(() => {
  window.umami = { track: vi.fn() };
  document.addEventListener('click', preventNavigation);
});
afterEach(() => {
  delete window.umami;
  document.removeEventListener('click', preventNavigation);
  vi.useRealTimers();
  document.querySelectorAll('[data-website-id]').forEach((script) => script.remove());
});

describe('analytics transport', () => {
  it('sends exact properties and preserves event names', () => {
    expect(trackingAllowed()).toBe(true);
    trackEvent('linkedin-click', { source: 'footer' });
    trackEvent('gmail-click', { source: 'contact' });
    trackEvent('cv-download', { language: 'es' });
    trackEvent('project-open', { project: 'manada-solidaria' });
    expect(window.umami?.track).toHaveBeenNthCalledWith(1, 'linkedin-click', { source: 'footer' });
    expect(window.umami?.track).toHaveBeenNthCalledWith(2, 'gmail-click', { source: 'contact' });
    expect(window.umami?.track).toHaveBeenNthCalledWith(3, 'cv-download', { language: 'es' });
    expect(window.umami?.track).toHaveBeenNthCalledWith(4, 'project-open', {
      project: 'manada-solidaria',
    });
  });
  it('ignores unavailable, throwing and rejecting providers', async () => {
    delete window.umami;
    expect(trackEvent('github-click', { source: 'footer' })).toBe(false);
    window.umami = {
      track: () => {
        throw new Error('blocked');
      },
    };
    expect(() => trackEvent('github-click', { source: 'footer' })).not.toThrow();
    window.umami = { track: () => Promise.reject(new Error('network')) };
    trackEvent('github-click', { source: 'footer' });
    await Promise.resolve();
  });
  it('honors the Umami opt-out flag, DNT and GPC', () => {
    localStorage.setItem('umami.disabled', '1');
    expect(trackEvent('github-click', { source: 'footer' })).toBe(false);
    localStorage.removeItem('umami.disabled');
    Object.defineProperty(navigator, 'doNotTrack', { configurable: true, value: '1' });
    expect(trackingAllowed()).toBe(false);
    Reflect.deleteProperty(navigator, 'doNotTrack');
    Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: true });
    expect(trackingAllowed()).toBe(false);
    Object.defineProperty(navigator, 'globalPrivacyControl', { configurable: true, value: false });
    expect(window.umami?.track).not.toHaveBeenCalled();
  });
  it('inserts only one script in Strict Mode and preserves privacy attributes', () => {
    render(
      <StrictMode>
        <Analytics />
      </StrictMode>,
    );
    const scripts = document.querySelectorAll('[data-website-id]');
    expect(scripts).toHaveLength(1);
    expect(scripts[0]).toHaveAttribute('data-exclude-search', 'true');
    expect(scripts[0]).toHaveAttribute('data-exclude-hash', 'true');
    expect(scripts[0]).toHaveAttribute('data-domains', 'fedesan.com,www.fedesan.com');
  });
  it('does not insert a script for excluded visitors', () => {
    localStorage.setItem('umami.disabled', '1');
    render(<Analytics />);
    expect(document.querySelector('[data-website-id]')).toBeNull();
  });
});

function Section({ section }: { section: SectionId }) {
  const ref = useSectionTracking(section);
  return <section ref={ref}>Section</section>;
}

describe('section visibility', () => {
  let callback: IntersectionObserverCallback;
  let options: IntersectionObserverInit | undefined;
  let disconnect: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    vi.useFakeTimers();
    disconnect = vi.fn();
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      height: 400,
    } as DOMRect);
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: IntersectionObserverCallback, init?: IntersectionObserverInit) {
          callback = cb;
          options = init;
        }
        observe = vi.fn();
        disconnect = disconnect;
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());
  const visibility = (ratio: number) =>
    act(() =>
      callback(
        [{ isIntersecting: ratio > 0, intersectionRatio: ratio } as IntersectionObserverEntry],
        {} as IntersectionObserver,
      ),
    );
  const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

  it('requires one consecutive second and records once across remounts and Strict Mode', () => {
    const view = render(
      <StrictMode>
        <Section section="hero" />
      </StrictMode>,
    );
    visibility(0.5);
    advance(999);
    expect(window.umami?.track).not.toHaveBeenCalled();
    advance(1);
    visibility(1);
    advance(2000);
    expect(window.umami?.track).toHaveBeenCalledExactlyOnceWith('section-view', {
      section: 'hero',
    });
    view.unmount();
    render(<Section section="hero" />);
    expect(window.umami?.track).toHaveBeenCalledTimes(1);
  });
  it('cancels below the threshold and releases timers and observers on unmount', () => {
    const view = render(<Section section="about" />);
    visibility(0.6);
    advance(700);
    visibility(0.49);
    advance(1000);
    expect(window.umami?.track).not.toHaveBeenCalled();
    visibility(0.8);
    view.unmount();
    visibility(0.8); // A queued callback from a disconnected observer must be ignored.
    advance(2000);
    expect(window.umami?.track).not.toHaveBeenCalled();
    expect(disconnect).toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('restarts the full second after returning to a visible tab', () => {
    render(<Section section="projects" />);
    visibility(0.7);
    advance(800);
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));
    advance(2000);
    expect(window.umami?.track).not.toHaveBeenCalled();
    hidden.mockReturnValue(false);
    fireEvent(document, new Event('visibilitychange'));
    visibility(0.7);
    advance(999);
    expect(window.umami?.track).not.toHaveBeenCalled();
    advance(1);
    expect(window.umami?.track).toHaveBeenCalledExactlyOnceWith('section-view', {
      section: 'projects',
    });
  });
  it('adapts the threshold for tall sections and after resize', () => {
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      height: 4000,
    } as DOMRect);
    render(<Section section="experience" />);
    expect(options?.threshold).toBe(window.innerHeight / 8000);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      height: 200,
    } as DOMRect);
    fireEvent(window, new Event('resize'));
    expect(options?.threshold).toBe(0.5);
  });
});

it('tracks manual theme changes but not initialization or system changes', () => {
  const addListener = vi.fn();
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: false,
    addEventListener: addListener,
    removeEventListener: vi.fn(),
  } as unknown as MediaQueryList);
  function Toggle() {
    const { toggle } = useThemePreference();
    return <button onClick={toggle}>Theme</button>;
  }
  render(
    <StrictMode>
      <ThemePreference>
        <Toggle />
      </ThemePreference>
    </StrictMode>,
  );
  expect(window.umami?.track).not.toHaveBeenCalled();
  act(() => addListener.mock.calls[0]?.[1]());
  expect(window.umami?.track).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button'));
  expect(window.umami?.track).toHaveBeenCalledTimes(1);
  expect(window.umami?.track).toHaveBeenCalledWith('theme-change', { theme: 'dark' });
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>
    <ThemeProvider theme={theme}>
      <I18nextProvider i18n={createI18n('en')}>
        <div id="root">{children}</div>
      </I18nextProvider>
    </ThemeProvider>
  </MemoryRouter>
);

describe('event wiring in the portfolio', () => {
  it('labels contact and footer sources and uses the actual CV language on the English page', () => {
    render(
      <>
        <Home locale="en" />
        <Footer locale="en" />
      </>,
      { wrapper },
    );
    const contact = document.getElementById('contacto')!;
    for (const a of contact.querySelectorAll('a')) {
      fireEvent.click(a, { ctrlKey: true });
    }
    expect(window.umami?.track).toHaveBeenCalledWith('gmail-click', { source: 'contact' });
    expect(window.umami?.track).toHaveBeenCalledWith('linkedin-click', { source: 'contact' });
    expect(window.umami?.track).toHaveBeenCalledWith('github-click', { source: 'contact' });
    expect(window.umami?.track).toHaveBeenCalledWith('cv-download', { language: 'es' });
    for (const a of document.querySelectorAll('footer a')) fireEvent.click(a, { ctrlKey: true });
    expect(window.umami?.track).toHaveBeenCalledWith('linkedin-click', { source: 'footer' });
    expect(window.umami?.track).toHaveBeenCalledWith('github-click', { source: 'footer' });
  });
  it('records one language change from a user action and none on initialization', () => {
    const { rerender } = render(<Header locale="en" />, { wrapper });
    expect(window.umami?.track).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('link', { name: /ES \/ EN/ }));
    expect(window.umami?.track).toHaveBeenCalledExactlyOnceWith('language-change', {
      from: 'en',
      to: 'es',
    });
    rerender(<Header locale="es" />);
    expect(window.umami?.track).toHaveBeenCalledTimes(1);
  });
  it('records project links with the existing slug', async () => {
    const project = projects.find((item) => item.links?.length)!;
    const originalLinks = project.links;
    // A repository fixture exercises the supported branch without publishing a fake link.
    project.links = [
      ...project.links!,
      { kind: 'repository', url: 'https://github.com/example/project' },
    ];
    try {
      await preloadRoute(pathFor('project', 'en', project.slug));
      render(<Project locale="en" slug={project.slug} />, { wrapper });
      for (const link of project.links!) {
        const anchor = document.querySelector(`a[href="${link.url}"]`)!;
        fireEvent.click(anchor, { ctrlKey: true });
        expect(window.umami?.track).toHaveBeenCalledWith(
          link.kind === 'website' ? 'project-demo-click' : 'project-repository-click',
          { project: project.slug },
        );
      }
    } finally {
      project.links = originalLinks;
    }
  });
  it('records article openings including direct entry, waits for the tracker, and avoids Strict Mode duplicates', async () => {
    const article = articles[0]!;
    await preloadRoute(pathFor('article', 'en', article.slug));
    const provider = window.umami;
    delete window.umami;
    const view = render(
      <StrictMode>
        <Blog locale="en" slug={article.slug} />
      </StrictMode>,
      { wrapper },
    );
    window.umami = provider;
    act(notifyAnalyticsReady);
    act(notifyAnalyticsReady);
    expect(window.umami?.track).toHaveBeenCalledExactlyOnceWith('article-open', {
      article: article.slug,
    });
    view.rerender(
      <StrictMode>
        <Blog locale="en" />
      </StrictMode>,
    );
    view.rerender(
      <StrictMode>
        <Blog locale="en" slug={article.slug} />
      </StrictMode>,
    );
    expect(window.umami?.track).toHaveBeenCalledTimes(2);
  });
});

// These checks are compiled by tsc; they must remain unreachable at runtime.
function eventTypeChecks() {
  // @ts-expect-error Unknown event.
  trackEvent('unknown', {});
  // @ts-expect-error Missing required properties.
  trackEvent('cv-download');
  // @ts-expect-error Invalid language.
  trackEvent('cv-download', { language: 'fr' });
  // @ts-expect-error Properties belong to another event.
  trackEvent('project-open', { article: 'example' });
  // @ts-expect-error No personal data in event properties.
  trackEvent('gmail-click', { source: 'contact', email: 'private' });
}
void eventTypeChecks;

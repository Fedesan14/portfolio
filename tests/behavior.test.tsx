import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { ThemeProvider } from 'styled-components';
import { I18nextProvider } from 'react-i18next';
import { theme } from '../src/styles/theme';
import { createI18n } from '../src/i18n';
import { projects } from '../src/content/generated';
import { filterProjects } from '../src/features/projects/filter';
import { analyticsConfig, privacyOptOut } from '../src/features/analytics/config';
import { pathFor, resolveRoute, switchLocale, allRoutes } from '../src/lib/routing';
import {
  preferredTheme,
  ThemePreference,
  useThemePreference,
} from '../src/features/theme/ThemeProvider';
import Projects from '../src/pages/Projects';
import { ProjectCard } from '../src/features/projects/ProjectCard';
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>
    <ThemeProvider theme={theme}>
      <I18nextProvider i18n={createI18n('es')}>{children}</I18nextProvider>
    </ThemeProvider>
  </MemoryRouter>
);
describe('route identity and language', () => {
  it('preserves project identity and home anchors when switching languages', () => {
    expect(switchLocale('/proyectos/manada-solidaria', 'en')).toBe('/en/projects/manada-solidaria');
    expect(switchLocale('/en/projects/slotapp', 'es')).toBe('/proyectos/slotapp');
    expect(switchLocale('/#trayectoria', 'en')).toBe('/en#trayectoria');
    expect(pathFor('home', 'es')).toBe('/');
    for (const path of allRoutes()) expect(resolveRoute(path).kind).not.toBe('notFound');
  });
  it('does not expose an empty blog or unknown projects', () => {
    for (const path of ['/blog', '/en/blog', '/proyectos/unknown', '/en/anything'])
      expect(resolveRoute(path).kind).toBe('notFound');
    expect(allRoutes().some((path) => path.includes('/blog'))).toBe(false);
  });
});
describe('filter behavior', () => {
  it('combines category and status, including a meaningful empty state', () => {
    expect(filterProjects(projects, 'academic', 'all')).toHaveLength(2);
    expect(filterProjects(projects, 'academic', 'production')[0]?.slug).toBe('manada-solidaria');
    expect(filterProjects(projects, 'freelance', 'production')).toEqual([]);
  });
  it('offers labelled filters and can clear an empty result', async () => {
    const user = userEvent.setup();
    render(<Projects locale="es" />, { wrapper });
    await user.selectOptions(screen.getByLabelText('Filtrar por categoría'), 'freelance');
    await user.selectOptions(screen.getByLabelText('Filtrar por estado'), 'production');
    expect(screen.getByText('No hay proyectos con estos filtros.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }));
    expect(screen.getByRole('status')).toHaveTextContent('6 proyectos');
  });
  it('makes a project a real link with an accessible name', () => {
    render(<ProjectCard project={projects[0]!} locale="es" />, { wrapper });
    expect(screen.getByRole('link', { name: /Manada Solidaria/ })).toHaveAttribute(
      'href',
      '/proyectos/manada-solidaria',
    );
  });
});
describe('privacy and analytics configuration', () => {
  const valid = {
    PROD: true,
    VITE_UMAMI_SCRIPT_URL: 'https://stats.example.com/script.js',
    VITE_UMAMI_WEBSITE_ID: '12345678-abcd-1234-abcd-123456789012',
  };
  it('stays disabled without both production settings', () => {
    expect(analyticsConfig({ PROD: true })).toBeNull();
    expect(analyticsConfig({ ...valid, PROD: false })).toBeNull();
    expect(analyticsConfig({ ...valid, VITE_UMAMI_WEBSITE_ID: '' })).toBeNull();
    expect(analyticsConfig(valid)?.scriptUrl).toBe(valid.VITE_UMAMI_SCRIPT_URL);
  });
  it('rejects insecure URLs, credentials, queries and invalid IDs', () => {
    for (const url of [
      'http://example.com/script.js',
      'javascript:alert(1)',
      'https://user:secret@example.com/script.js',
      'https://example.com/script.js?token=private',
    ])
      expect(analyticsConfig({ ...valid, VITE_UMAMI_SCRIPT_URL: url })).toBeNull();
    expect(analyticsConfig({ ...valid, VITE_UMAMI_WEBSITE_ID: 'invalid' })).toBeNull();
  });
  it('respects browser privacy signals', () => {
    expect(privacyOptOut({ globalPrivacyControl: true })).toBe(true);
    expect(privacyOptOut({ doNotTrack: '1' })).toBe(true);
    expect(privacyOptOut({ doNotTrack: 'yes' })).toBe(true);
    expect(privacyOptOut({ doNotTrack: null })).toBe(false);
  });
});
function Toggle() {
  const { toggle } = useThemePreference();
  return <button onClick={toggle}>Tema</button>;
}
describe('theme preference', () => {
  it('uses explicit preferences before system settings', () => {
    expect(preferredTheme(null, true)).toBe('dark');
    expect(preferredTheme('light', true)).toBe('light');
    expect(preferredTheme('unexpected', false)).toBe('light');
  });
  it('persists a keyboard-operated choice', async () => {
    const user = userEvent.setup();
    document.documentElement.dataset.theme = 'light';
    render(
      <ThemePreference>
        <Toggle />
      </ThemePreference>,
    );
    await user.tab();
    await user.keyboard('{Enter}');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('fedesan-theme')).toBe('dark');
  });
  it('keeps controls working when storage is unavailable', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(
      <ThemePreference>
        <Toggle />
      </ThemePreference>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Tema' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});

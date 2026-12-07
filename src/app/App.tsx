import { Component, Suspense, useMemo, type ErrorInfo, type ReactNode } from 'react';
import { useLocation } from 'react-router';
import { I18nextProvider, useTranslation } from 'react-i18next';
import { ThemeProvider } from 'styled-components';
import { motion, MotionConfig } from 'motion/react';
import { createI18n } from '../i18n';
import { localeFromPath } from '../lib/routing';
import { theme } from '../styles/theme';
import { GlobalStyle } from '../styles/GlobalStyle';
import { ThemePreference } from '../features/theme/ThemeProvider';
import { Analytics } from '../features/analytics/Analytics';
import { Header } from '../layouts/Header';
import { Footer } from '../layouts/Footer';
import { readyPage } from './loaders';
import { RouteEffects } from './RouteEffects';
import { Button, Container, Intro, PageTitle } from '../components/ui';
class ErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page failed to load', error, info.componentStack);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
function LoadError() {
  const { t } = useTranslation();
  return (
    <Container style={{ paddingBlock: '5rem', minHeight: '65vh' }}>
      <PageTitle tabIndex={-1}>{t('errorTitle')}</PageTitle>
      <Intro>{t('errorBody')}</Intro>
      <Button onClick={() => window.location.reload()} style={{ marginTop: '2rem' }}>
        {t('retry')}
      </Button>
    </Container>
  );
}
function Loading() {
  const { t } = useTranslation();
  return (
    <Container role="status" style={{ minHeight: '65vh', paddingBlock: '4rem' }}>
      {t('loading')}
    </Container>
  );
}
function PageView({ pathname }: { pathname: string }) {
  const { Page, route } = readyPage(pathname);
  return (
    <motion.div
      key={pathname}
      initial={false}
      animate={{ opacity: [0.96, 1] }}
      transition={{ duration: 0.2 }}
    >
      <Page locale={route.locale} slug={route.slug} />
      <RouteEffects />
    </motion.div>
  );
}
export function App() {
  const location = useLocation();
  const locale = localeFromPath(location.pathname);
  const i18n = useMemo(() => createI18n(locale), [locale]);
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <MotionConfig reducedMotion="user">
        <ThemePreference>
          <I18nextProvider i18n={i18n}>
            <Header locale={locale} />
            <main id="main" tabIndex={-1}>
              <ErrorBoundary key={location.pathname} fallback={<LoadError />}>
                <Suspense fallback={<Loading />}>
                  <PageView pathname={location.pathname} />
                </Suspense>
              </ErrorBoundary>
            </main>
            <Footer locale={locale} />
            <Analytics />
          </I18nextProvider>
        </ThemePreference>
      </MotionConfig>
    </ThemeProvider>
  );
}

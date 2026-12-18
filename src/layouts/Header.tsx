import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import { Menu, Moon, Sun, X } from 'lucide-react';
import styled from 'styled-components';
import { Container } from '../components/ui';
import { pathFor, switchLocale, type Locale } from '../lib/routing';
import { useThemePreference } from '../features/theme/ThemeProvider';
import { articles } from '../content/generated';
import { trackEvent } from '../features/analytics/client';

const Bar = styled.header`
  position: sticky;
  top: 0;
  z-index: 30;
  background: var(--background);
  border-bottom: 1px solid var(--border);
`;
const Row = styled(Container)`
  height: 85px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  @media (max-width: 767px) {
    height: 72px;
    gap: 0.5rem;
  }
`;
const Logo = styled(Link)`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: -0.07em;
  text-decoration: none;
  line-height: 1;
  span {
    color: var(--accent-text);
  }
  @media (max-width: 374px) {
    font-size: 1.875rem;
  }
`;
const Nav = styled.nav`
  display: flex;
  align-items: center;
  gap: 1.9rem;
  a {
    font-size: 0.875rem;
    text-decoration: none;
    color: var(--muted);
    position: relative;
    padding-block: 0.5rem;
  }
  a:hover,
  a[aria-current] {
    color: var(--text);
  }
  a[aria-current]::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: var(--accent);
  }
  @media (max-width: 960px) {
    gap: 1.2rem;
  }
  @media (max-width: 767px) {
    display: none;
  }
`;
const Controls = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  @media (max-width: 767px) {
    gap: 0;
  }
`;
const IconButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  &:hover {
    background: var(--surface);
  }
  svg {
    width: 19px;
    height: 19px;
  }
`;
const LanguageLink = styled(Link)`
  font-size: 0.875rem;
  text-decoration: none;
  padding: 0.6rem 0.3rem;
  min-height: 44px;
  display: flex;
  gap: 0.35rem;
  align-items: center;
  color: var(--muted);
  strong {
    color: var(--text);
    font-weight: 600;
  }
  span {
    opacity: 0.6;
  }
`;
const MobileButton = styled(IconButton)`
  @media (min-width: 768px) {
    display: none;
  }
`;
const MobileDialog = styled.dialog`
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  border: 0;
  padding: 0;
  margin: 0;
  background: var(--background);
  color: var(--text);
  &::backdrop {
    background: var(--background);
  }
  nav {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    padding: 1.5rem;
    width: min(100%, 600px);
    margin: auto;
  }
  nav a {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 1.8rem;
    text-decoration: none;
    padding: 0.25rem 0;
  }
`;
const Skip = styled.a`
  position: fixed;
  top: -100px;
  left: 1rem;
  z-index: 100;
  padding: 0.7rem 1rem;
  background: var(--button);
  color: var(--button-text);
  &:focus {
    top: 1rem;
  }
`;
const anchors = {
  home: 'inicio',
  about: 'sobre-mi',
  career: 'trayectoria',
  projects: 'proyectos',
  skills: 'conocimientos',
  approach: 'forma-de-trabajar',
  education: 'formacion',
  contact: 'contacto',
} as const;
export function Header({ locale }: { locale: Locale }) {
  const { t } = useTranslation();
  const location = useLocation();
  const { toggle } = useThemePreference();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('inicio');
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const home = pathFor('home', locale);
  useEffect(() => {
    if (location.pathname !== home) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: '-15% 0px -65% 0px' },
    );
    const observe = () =>
      document.querySelectorAll('main section[id]').forEach((section) => observer.observe(section));
    observe();
    const mutation = new MutationObserver(observe);
    mutation.observe(document.getElementById('root')!, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutation.disconnect();
    };
  }, [location.pathname, home]);
  useEffect(() => {
    if (!open) return;
    const current = dialog.current;
    const button = trigger.current;
    current?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      current?.close();
      document.body.style.overflow = '';
      button?.focus();
    };
  }, [open]);
  const close = () => setOpen(false);
  const href = (key: keyof typeof anchors) => `${home}#${anchors[key]}`;
  const current = (key: keyof typeof anchors) =>
    key === 'projects' && location.pathname.includes(locale === 'en' ? '/projects' : '/proyectos')
      ? 'page'
      : location.pathname === home && active === anchors[key]
        ? 'location'
        : undefined;
  return (
    <>
      <Skip href="#main">{t('skip')}</Skip>
      <Bar>
        <Row>
          <Logo to={home} aria-label={`fedesan. — ${t('home')}`}>
            fedesan<span>.</span>
          </Logo>
          <Nav aria-label={t('home')}>
            {(['about', 'career', 'projects', 'contact'] as const).map((key) => (
              <a key={key} href={href(key)} aria-current={current(key)}>
                {t(key)}
              </a>
            ))}
            {articles.length > 0 && <Link to={pathFor('blog', locale)}>{t('blog')}</Link>}
          </Nav>
          <Controls>
            <LanguageLink
              to={switchLocale(location.pathname + location.hash, locale === 'es' ? 'en' : 'es')}
              hrefLang={locale === 'es' ? 'en' : 'es'}
              aria-label={`ES / EN: ${t('language')}`}
              onClick={(event) => {
                if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
                  trackEvent('language-change', {
                    from: locale,
                    to: locale === 'es' ? 'en' : 'es',
                  });
                }
                try {
                  localStorage.setItem('fedesan-language', locale === 'es' ? 'en' : 'es');
                } catch {
                  /* Optional storage. */
                }
              }}
            >
              {locale === 'es' ? (
                <>
                  <strong>ES</strong>
                  <span>/</span>EN
                </>
              ) : (
                <>
                  ES<span>/</span>
                  <strong>EN</strong>
                </>
              )}
            </LanguageLink>
            <IconButton aria-label={t('theme')} onClick={toggle}>
              <Moon className="moon" aria-hidden="true" />
              <Sun className="sun" aria-hidden="true" />
            </IconButton>
            <MobileButton
              ref={trigger}
              aria-label={t('openMenu')}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpen(true)}
            >
              <Menu aria-hidden="true" />
            </MobileButton>
          </Controls>
        </Row>
      </Bar>
      <MobileDialog
        ref={dialog}
        id="mobile-navigation"
        aria-label={t('openMenu')}
        onCancel={close}
        onClose={close}
      >
        <Row>
          <Logo to={home} onClick={close}>
            fedesan<span>.</span>
          </Logo>
          <IconButton autoFocus onClick={close} aria-label={t('closeMenu')}>
            <X aria-hidden="true" />
          </IconButton>
        </Row>
        <nav>
          {(Object.keys(anchors) as (keyof typeof anchors)[]).map((key) => (
            <a href={href(key)} key={key} onClick={close}>
              {t(key)}
            </a>
          ))}
          {articles.length > 0 && (
            <Link to={pathFor('blog', locale)} onClick={close}>
              {t('blog')}
            </Link>
          )}
        </nav>
      </MobileDialog>
    </>
  );
}

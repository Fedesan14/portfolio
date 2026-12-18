import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import styled from 'styled-components';
import { Container } from '../components/ui';
import { pathFor, type Locale } from '../lib/routing';
import { buildDate } from '../content/generated';
import { professional } from '../content/profile';
import { trackEvent } from '../features/analytics/client';
const Wrap = styled.footer`
  border-top: 1px solid var(--border);
  padding: 2.5rem 0;
  font-size: 0.8125rem;
  color: var(--muted);
`;
const Row = styled(Container)`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 1.5rem;
  }
  p + p {
    margin-top: 0.3rem;
  }
`;
export function Footer({ locale }: { locale: Locale }) {
  const { t } = useTranslation();
  return (
    <Wrap>
      <Row>
        <div>
          <p>© {buildDate.slice(0, 4)} Federico Sanchez</p>
          <p>{t('footerLine')}</p>
        </div>
        <nav aria-label="Footer">
          <a
            href={professional.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('linkedin-click', { source: 'footer' })}
          >
            LinkedIn
          </a>
          <a
            href={professional.github}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('github-click', { source: 'footer' })}
          >
            GitHub
          </a>
          <Link to={pathFor('privacy', locale)}>{t('privacy')}</Link>
          <a href="#main">{t('footerTop')}</a>
        </nav>
      </Row>
    </Wrap>
  );
}

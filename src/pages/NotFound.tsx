import { useTranslation } from 'react-i18next';
import { Actions, ButtonLink, Eyebrow, Intro, PageTitle, PageTop } from '../components/ui';
import { pathFor } from '../lib/routing';
import type { PageProps } from '../app/loaders';
export default function NotFound({ locale }: PageProps) {
  const { t } = useTranslation();
  return (
    <PageTop style={{ minHeight: '70vh' }}>
      <Eyebrow>404 · {t('notFoundLabel')}</Eyebrow>
      <PageTitle tabIndex={-1}>{t('notFoundTitle')}</PageTitle>
      <Intro>{t('notFoundBody')}</Intro>
      <Actions>
        <ButtonLink to={pathFor('home', locale)}>{t('backHome')}</ButtonLink>
        <ButtonLink to={pathFor('projects', locale)} $secondary>
          {t('explore')}
        </ButtonLink>
      </Actions>
    </PageTop>
  );
}

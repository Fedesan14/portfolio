import { useTranslation } from 'react-i18next';
import { Eyebrow, PageTitle, PageTop, Intro } from '../components/ui';
import { analytics } from '../features/analytics/Analytics';
export default function Privacy() {
  const { t } = useTranslation();
  return (
    <PageTop style={{ minHeight: '70vh', paddingBottom: '5rem' }}>
      <Eyebrow>{t('privacy')}</Eyebrow>
      <PageTitle tabIndex={-1}>{t('privacyTitle')}</PageTitle>
      <Intro>{t('privacyBody')}</Intro>
      <Intro>{t(analytics ? 'privacyAnalyticsOn' : 'privacyAnalyticsOff')}</Intro>
      <Intro>{t('privacyControl')}</Intro>
    </PageTop>
  );
}

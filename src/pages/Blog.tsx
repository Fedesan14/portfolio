import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { articles } from '../content/generated';
import { PageTop, PageTitle, Intro } from '../components/ui';
import { pathFor } from '../lib/routing';
import { getMDX, type PageProps } from '../app/loaders';
import { Prose } from './Project';
export default function Blog({ locale, slug }: PageProps) {
  const { t } = useTranslation();
  const article = articles.find((item) => item.slug === slug);
  const Content = article ? getMDX('blog', article.slug, locale) : null;
  return (
    <PageTop style={{ minHeight: '70vh', paddingBottom: '5rem' }}>
      <PageTitle tabIndex={-1}>{article ? article.title[locale] : t('blog')}</PageTitle>
      {Content ? (
        <Prose style={{ marginTop: '3rem' }}>
          <Content />
        </Prose>
      ) : (
        articles.map((item) => (
          <Intro key={item.slug}>
            <Link to={pathFor('article', locale, item.slug)}>{item.title[locale]}</Link>
            <br />
            {item.summary[locale]}
          </Intro>
        ))
      )}
    </PageTop>
  );
}

import { Link } from 'react-router';
import { useEffect, useRef } from 'react';
import { trackEvent, onAnalyticsReady } from '../features/analytics/client';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { articles } from '../content/generated';
import { PageTop, PageTitle, Intro } from '../components/ui';
import { pathFor } from '../lib/routing';
import { getMDX, getArticleHeadings, type PageProps } from '../app/loaders';
import { TableOfContents } from '../features/blog/TableOfContents';
import { Prose } from './Project';

const ArticleLayout = styled.div`
  display: grid;
  gap: 2.5rem;
  margin-top: 3rem;
  @media (min-width: 1024px) {
    grid-template-columns: minmax(0, 720px) minmax(15rem, 1fr);
    gap: clamp(2rem, 4vw, 4rem);
  }
`;
const ArticleProse = styled(Prose)`
  h2,
  h3,
  h4,
  h5,
  h6 {
    scroll-margin-top: 1rem;
  }
`;

export default function Blog({ locale, slug }: PageProps) {
  const { t } = useTranslation();
  const article = articles.find((item) => item.slug === slug);
  const opened = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!article) opened.current = undefined;
    const record = () => {
      if (
        article &&
        opened.current !== article.slug &&
        trackEvent('article-open', { article: article.slug })
      )
        opened.current = article.slug;
    };
    record();
    return onAnalyticsReady(record);
  }, [article]);
  const Content = article ? getMDX('blog', article.slug, locale) : null;
  return (
    <PageTop style={{ minHeight: '70vh', paddingBottom: '5rem' }}>
      <PageTitle tabIndex={-1}>{article ? article.title[locale] : t('blog')}</PageTitle>
      {Content ? (
        <ArticleLayout>
          <ArticleProse>
            <Content />
          </ArticleProse>
          <TableOfContents headings={getArticleHeadings(article!.slug, locale)} />
        </ArticleLayout>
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

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import styled from 'styled-components';
import { Button, Container, Eyebrow, Intro, PageTitle, PageTop } from '../components/ui';
import { projects } from '../content/generated';
import { ProjectCard } from '../features/projects/ProjectCard';
import { filterProjects } from '../features/projects/filter';
import type { PageProps } from '../app/loaders';
const Filters = styled.div`
  border-block: 1px solid var(--border);
  padding: 1.25rem 0;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 1.5rem;
  align-items: end;
  margin-bottom: 2.5rem;
  label {
    font-size: 0.875rem;
    display: block;
    color: var(--muted);
    margin-bottom: 0.4rem;
  }
  .select {
    position: relative;
    min-width: 180px;
  }
  select {
    appearance: none;
    background: var(--background);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 4px;
    padding: 0.65rem 2.5rem 0.65rem 0.75rem;
    min-height: 44px;
    width: 100%;
    font-size: 0.875rem;
  }
  svg {
    position: absolute;
    right: 0.75rem;
    bottom: 0.85rem;
    pointer-events: none;
    width: 16px;
    height: 16px;
  }
  .count {
    margin-left: auto;
    font-size: 0.875rem;
    color: var(--muted);
    padding-bottom: 0.7rem;
  }
  @media (max-width: 480px) {
    .select {
      min-width: 100%;
    }
    .count {
      margin-left: 0;
    }
  }
`;
const Grid = styled.div`
  display: grid;
  gap: 3.5rem 2rem;
  padding-bottom: 6rem;
  @media (min-width: 650px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  @media (min-width: 1100px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;
const Empty = styled.div`
  text-align: center;
  padding: 4rem 1rem 7rem;
  h2 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-weight: 400;
    font-size: 2rem;
  }
  p {
    margin: 1rem 0 2rem;
    color: var(--muted);
  }
`;
export default function Projects({ locale }: PageProps) {
  const { t } = useTranslation();
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const filtered = filterProjects(projects, category, status);
  return (
    <>
      <PageTop>
        <Eyebrow>{t('projectsEyebrow')}</Eyebrow>
        <PageTitle tabIndex={-1}>{t('catalogueTitle')}</PageTitle>
        <Intro>{t('catalogueIntro')}</Intro>
      </PageTop>
      <Container>
        <Filters>
          <div className="select">
            <label htmlFor="category">{t('filterCategory')}</label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {['all', 'academic', 'personal', 'freelance', 'infrastructure'].map((value) => (
                <option key={value} value={value}>
                  {t(value)}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" />
          </div>
          <div className="select">
            <label htmlFor="status">{t('filterStatus')}</label>
            <select id="status" value={status} onChange={(event) => setStatus(event.target.value)}>
              {['all', 'production', 'completed', 'mvp', 'operational', 'planned'].map((value) => (
                <option key={value} value={value}>
                  {t(value === 'all' ? 'allStatuses' : value)}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" />
          </div>
          <p className="count" role="status">
            {filtered.length} {t('results')}
          </p>
        </Filters>
        {filtered.length ? (
          <Grid>
            {filtered.map((project) => (
              <ProjectCard key={project.slug} project={project} locale={locale} />
            ))}
          </Grid>
        ) : (
          <Empty>
            <h2>{t('emptyTitle')}</h2>
            <p>{t('emptyBody')}</p>
            <Button
              $secondary
              onClick={() => {
                setCategory('all');
                setStatus('all');
              }}
            >
              {t('reset')}
            </Button>
          </Empty>
        )}
      </Container>
    </>
  );
}

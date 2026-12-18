import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { ProjectArtwork } from '../../components/Artwork';
import { pathFor, type Locale } from '../../lib/routing';
import type { ProjectMeta } from '../../content/schema';
import { trackEvent } from '../analytics/client';
const Card = styled.article`
  min-width: 0;
  a {
    display: block;
    text-decoration: none;
  }
  a:hover svg {
    transform: scale(1.035);
  }
  a:hover h3 {
    color: var(--accent-text);
  }
`;
const Image = styled.div`
  aspect-ratio: 5/3;
  overflow: hidden;
  border: 1px solid var(--border);
  border-radius: 6px;
  margin-bottom: 1.5rem;
  svg {
    transition: transform 0.4s;
  }
`;
const Meta = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--muted);
  margin-bottom: 0.75rem;
`;
const Title = styled.h3`
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 450;
  font-size: 1.65rem;
  letter-spacing: -0.025em;
  line-height: 1.25;
  margin-bottom: 0.75rem;
`;
const Body = styled.p`
  font-size: 1rem;
  color: var(--muted);
  line-height: 1.75;
`;
const Status = styled.span<{ $live: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  ${({ $live }) => $live && `&::before{content:'';width:5px;height:5px;border-radius:50%;background:var(--accent-text);}`}
`;
export function ProjectCard({ project, locale }: { project: ProjectMeta; locale: Locale }) {
  const { t } = useTranslation();
  return (
    <Card>
      <Link
        to={pathFor('project', locale, project.slug)}
        onClick={() => trackEvent('project-open', { project: project.slug })}
      >
        <Image>
          {project.images?.[0] ? (
            <img
              src={project.images[0].src}
              alt={project.images[0].alt[locale]}
              loading="lazy"
              width="600"
              height="360"
            />
          ) : (
            <ProjectArtwork art={project.art} />
          )}
        </Image>
        <Meta>
          <span>
            {t(project.category)}
            {project.year
              ? ` · ${project.approximateYear ? `${t('approximate')} ` : ''}${project.year}`
              : ''}
          </span>
          <Status $live={project.status === 'production' || project.status === 'operational'}>
            {t(project.status)}
          </Status>
        </Meta>
        <Title>{project.title[locale]}</Title>
        <Body>{project.summary[locale]}</Body>
      </Link>
    </Card>
  );
}

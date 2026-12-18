import { useTranslation } from 'react-i18next';
import { Globe, Github } from 'lucide-react';
import styled from 'styled-components';
import {
  Actions,
  Container,
  Eyebrow,
  ExternalButton,
  Intro,
  PageTitle,
  Tags,
  Tag,
  TextLink,
} from '../components/ui';
import { ProjectArtwork } from '../components/Artwork';
import { projects } from '../content/generated';
import { getMDX, type PageProps } from '../app/loaders';
import { pathFor } from '../lib/routing';
import { ProjectCard } from '../features/projects/ProjectCard';
import { technologyLabel } from '../i18n/technology';
import { trackEvent } from '../features/analytics/client';
const Top = styled(Container)`
  padding-top: 3rem;
`;
const TitleArea = styled.div`
  padding: 2.5rem 0 3rem;
  max-width: 900px;
`;
const Art = styled.figure`
  height: clamp(200px, 38vw, 460px);
  overflow: hidden;
  border-radius: 6px;
  border: 1px solid var(--border);
  svg {
    object-fit: cover;
  }
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;
const Body = styled.div`
  display: grid;
  gap: 3rem;
  padding: 4rem 0 5rem;
  @media (min-width: 900px) {
    grid-template-columns: 1fr 2.3fr;
    gap: 6rem;
  }
`;
const Sidebar = styled.aside`
  h2 {
    font-size: 0.875rem;
    font-weight: 500;
    color: var(--muted);
    margin-bottom: 0.7rem;
  }
  .group + .group {
    margin-top: 2rem;
  }
  .role {
    font-size: 0.875rem;
  }
  .unavailable {
    font-size: 0.8125rem;
    color: var(--muted);
    margin-top: 2rem;
  }
`;
export const Prose = styled.article`
  max-width: 720px;
  min-width: 0;
  h2 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-weight: 450;
    font-size: clamp(1.8rem, 3vw, 2.25rem);
    letter-spacing: -0.03em;
    line-height: 1.2;
    margin-top: 2.5rem;
    margin-bottom: 1rem;
  }
  h2:first-child {
    margin-top: 0;
  }
  h3 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-weight: 450;
    font-size: 1.5rem;
    line-height: 1.3;
    margin-top: 2rem;
    margin-bottom: 0.75rem;
  }
  p {
    font-size: 1rem;
    color: var(--muted);
    line-height: 1.9;
  }
  p + p {
    margin-top: 1.25rem;
  }
  ul,
  ol {
    padding-left: 1.5rem;
    color: var(--muted);
    margin-block: 1.25rem;
  }
  img {
    border-radius: 5px;
    margin-block: 1.5rem;
  }
  a {
    color: var(--accent-text);
  }
`;
const More = styled.div`
  border-top: 1px solid var(--border);
  padding: 3rem 0 5rem;
  h2 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 2rem;
    font-weight: 400;
    margin-bottom: 2rem;
  }
  .grid {
    display: grid;
    gap: 2rem;
    @media (min-width: 700px) {
      grid-template-columns: 1fr 1fr;
    }
  }
`;
export default function Project({ locale, slug }: PageProps) {
  const { t } = useTranslation();
  const project = projects.find((item) => item.slug === slug)!;
  const Content = getMDX('projects', project.slug, locale);
  return (
    <Top>
      <TextLink to={pathFor('projects', locale)}>{t('backProjects')}</TextLink>
      <TitleArea>
        <Eyebrow>
          {t(project.category)} · {t(project.status)}
          {project.year
            ? ` · ${project.approximateYear ? `${t('approximate')} ` : ''}${project.year}`
            : ''}
        </Eyebrow>
        <PageTitle tabIndex={-1}>{project.title[locale]}</PageTitle>
        <Intro>{project.summary[locale]}</Intro>
        {project.links && (
          <Actions>
            {project.links.map((link) => (
              <ExternalButton
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent(
                    link.kind === 'website' ? 'project-demo-click' : 'project-repository-click',
                    { project: project.slug },
                  )
                }
              >
                {link.kind === 'website' ? (
                  <Globe size={18} aria-hidden="true" />
                ) : (
                  <Github size={18} aria-hidden="true" />
                )}
                {t(link.kind === 'website' ? 'visitSite' : 'repository')}
              </ExternalButton>
            ))}
          </Actions>
        )}
      </TitleArea>
      <Art aria-label={t(project.status === 'planned' ? 'conceptual' : 'abstractArt')}>
        {project.images?.[0] ? (
          <img
            src={project.images[0].src}
            alt={project.images[0].alt[locale]}
            width="1200"
            height="720"
          />
        ) : (
          <ProjectArtwork art={project.art} />
        )}
      </Art>
      <Body>
        <Sidebar>
          <div className="group">
            <h2>{t('projectRole')}</h2>
            {project.roles[locale].map((role) => (
              <p key={role} className="role">
                {role}
              </p>
            ))}
          </div>
          <div className="group">
            <h2>{t('projectStack')}</h2>
            <Tags>
              {project.technologies.map((tech) => (
                <Tag key={tech}>{technologyLabel(tech, locale)}</Tag>
              ))}
            </Tags>
          </div>
          <div className="group">
            <h2>{t('projectStatus')}</h2>
            <p className="role">{t(project.status)}</p>
          </div>
          {!project.links?.length && <p className="unavailable">{t('noPublicLink')}</p>}
        </Sidebar>
        <Prose>
          <Content />
        </Prose>
      </Body>
      <More>
        <h2>{t('nextProject')}</h2>
        <div className="grid">
          {projects
            .filter((item) => item.slug !== project.slug)
            .slice(0, 2)
            .map((item) => (
              <ProjectCard key={item.slug} project={item} locale={locale} />
            ))}
        </div>
      </More>
    </Top>
  );
}

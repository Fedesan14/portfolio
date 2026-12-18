import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import {
  BookOpen,
  Compass,
  Github,
  Linkedin,
  MessageCircle,
  ShieldCheck,
  Users,
  FileDown,
  Mail,
} from 'lucide-react';
import {
  Actions,
  ButtonLink,
  Container,
  ExternalButton,
  Eyebrow,
  Heading,
  Intro,
  Reveal,
  Section,
  SectionHeader,
  Tags,
  Tag,
  TextLink,
} from '../components/ui';
import { HeroArtwork } from '../components/Artwork';
import { projects, hasCV, buildDate, employerLabel } from '../content/generated';
import { capabilities, education, principles, professional, security } from '../content/profile';
import { Career } from '../features/career/Career';
import { ProjectCard } from '../features/projects/ProjectCard';
import { yearsSince } from '../lib/dates';
import { pathFor } from '../lib/routing';
import { trackEvent } from '../features/analytics/client';
import { useSectionTracking } from '../features/analytics/useSectionTracking';
import type { PageProps } from '../app/loaders';
import { technologyLabel } from '../i18n/technology';

const Hero = styled.section`
  padding-top: clamp(3rem, 6.5vw, 6rem);
`;
const HeroGrid = styled.div`
  display: grid;
  gap: 2rem;
  align-items: center;
  @media (min-width: 900px) {
    grid-template-columns: 1.25fr 1fr;
    gap: 4rem;
  }
`;
const Name = styled.h1`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(4.4rem, 10vw, 8.6rem);
  font-weight: 400;
  line-height: 0.98;
  letter-spacing: -0.065em;
  margin-left: -0.035em;
  span {
    display: block;
  }
  @media (max-width: 374px) {
    font-size: 3.9rem;
  }
`;
const Role = styled.p`
  font-size: clamp(1.0625rem, 2vw, 1.375rem);
  font-weight: 400;
  color: var(--accent-text);
  margin-top: 1.5rem;
  letter-spacing: -0.025em;
`;
const HeroIntro = styled.p`
  font-size: clamp(1.2rem, 2vw, 1.5rem);
  line-height: 1.5;
  letter-spacing: -0.025em;
  max-width: 32rem;
  margin-top: 1.5rem;
`;
const HeroDescription = styled.p`
  color: var(--muted);
  font-size: 1rem;
  max-width: 31rem;
  margin-top: 1rem;
  line-height: 1.8;
`;
const Art = styled.figure`
  position: relative;
  width: min(100%, 460px);
  margin-inline: auto;
  figcaption {
    font-size: 0.75rem;
    color: var(--muted);
    text-align: center;
    letter-spacing: 0.01em;
    margin-top: 0.5rem;
  }
  @media (max-width: 899px) {
    max-width: 340px;
  }
  @media (max-width: 480px) {
    max-width: 280px;
    margin-top: 0.5rem;
  }
`;
const HeroBottom = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  border-top: 1px solid var(--border);
  padding: 1.5rem 0;
  margin-top: 4rem;
  color: var(--muted);
  font-size: 0.75rem;
  span:last-child {
    letter-spacing: 0.06em;
  }
  @media (max-width: 600px) {
    margin-top: 2rem;
  }
`;
const AboutGrid = styled.div`
  display: grid;
  gap: 3rem;
  @media (min-width: 900px) {
    grid-template-columns: 1fr 1fr;
    gap: 6rem;
  }
`;
const AboutText = styled.div`
  p {
    font-size: 1.0625rem;
    color: var(--muted);
  }
  p + p {
    margin-top: 1.25rem;
  }
  blockquote {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 1.8rem;
    line-height: 1.4;
    letter-spacing: -0.03em;
    margin-top: 2rem;
    padding-left: 1.5rem;
    border-left: 2px solid var(--accent);
  }
`;
const Facts = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
  border-top: 1px solid var(--border);
  padding-top: 2rem;
  margin-top: 3rem;
  .value {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 3.4rem;
    line-height: 1;
  }
  .label {
    color: var(--muted);
    font-size: 0.8125rem;
    margin-top: 0.75rem;
  }
  .stack {
    font-size: 1.25rem;
    line-height: 1.7;
  }
`;
const Teaching = styled.div`
  margin-top: 2.5rem;
  display: flex;
  gap: 1rem;
  svg {
    flex-shrink: 0;
    color: var(--accent-text);
    margin-top: 0.2rem;
  }
  h3 {
    font-weight: 500;
    font-size: 1rem;
    margin-bottom: 0.5rem;
  }
  p {
    font-size: 1rem;
  }
`;
const ProjectGrid = styled.div`
  display: grid;
  gap: 3rem 2rem;
  @media (min-width: 768px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
`;
const SectionEnd = styled.div`
  margin-top: 3rem;
  display: flex;
  justify-content: center;
`;
const CapabilityGrid = styled.div`
  display: grid;
  gap: 2.5rem 4rem;
  @media (min-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
`;
const Capability = styled.article`
  border-top: 1px solid var(--border);
  padding-top: 1.75rem;
  h3 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-weight: 450;
    font-size: 1.7rem;
    letter-spacing: -0.025em;
    margin-bottom: 1rem;
  }
  p {
    font-size: 1rem;
    color: var(--muted);
    margin-bottom: 1.5rem;
  }
`;
const Security = styled.details`
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  margin-top: 3rem;
  padding: 1.5rem 0;
  summary {
    font-weight: 500;
    display: list-item;
    list-style-position: inside;
  }
  .security-grid {
    display: grid;
    gap: 2rem;
    margin-top: 2rem;
    @media (min-width: 768px) {
      grid-template-columns: 1.4fr 1fr;
    }
  }
  h3 {
    font-size: 0.8125rem;
    color: var(--muted);
    font-weight: 500;
    margin-bottom: 1rem;
  }
`;
const Principles = styled.div`
  display: grid;
  gap: 2.5rem 4rem;
  @media (min-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
`;
const Principle = styled.article`
  display: grid;
  grid-template-columns: 28px 1fr;
  gap: 1.25rem;
  svg {
    color: var(--accent-text);
    margin-top: 0.15rem;
  }
  h3 {
    font-size: 1.125rem;
    font-weight: 500;
    margin-bottom: 0.75rem;
  }
  p {
    font-size: 1rem;
    color: var(--muted);
  }
`;
const EducationGrid = styled.div`
  display: grid;
  gap: 3rem;
  @media (min-width: 900px) {
    grid-template-columns: 1fr 1.3fr;
    gap: 6rem;
  }
`;
const EducationList = styled.div`
  article {
    padding: 1.75rem 0;
    border-top: 1px solid var(--border);
  }
  article:first-child {
    padding-top: 0;
    border: 0;
  }
  h3 {
    font-size: 1.1rem;
    font-weight: 500;
    margin: 0.35rem 0;
  }
  .date {
    font-size: 0.75rem;
    color: var(--accent-text);
  }
  .place {
    font-size: 0.875rem;
    color: var(--muted);
  }
  .note {
    font-size: 0.875rem;
    margin-top: 0.75rem;
  }
`;
const Contact = styled(Section)`
  text-align: center;
  padding-block: clamp(5rem, 10vw, 8rem);
  h2 {
    font-size: clamp(2.5rem, 5.7vw, 5rem);
  }
  p {
    margin-inline: auto;
    max-width: 38rem;
  }
  .actions {
    justify-content: center;
  }
  .cv {
    margin-top: 1.5rem;
    font-size: 0.8125rem;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
    color: var(--muted);
  }
  .cv a {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 44px;
  }
`;
const icons = { people: Users, compass: Compass, message: MessageCircle, shield: ShieldCheck };
export default function Home({ locale }: PageProps) {
  const heroRef = useSectionTracking('hero');
  const aboutRef = useSectionTracking('about');
  const projectsRef = useSectionTracking('projects');
  const skillsRef = useSectionTracking('skills');
  const approachRef = useSectionTracking('approach');
  const educationRef = useSectionTracking('education');
  const contactRef = useSectionTracking('contact');

  const { t } = useTranslation();
  return (
    <>
      <Hero id="inicio" ref={heroRef}>
        <Container>
          <HeroGrid>
            <div>
              <Eyebrow>{t('heroEyebrow')}</Eyebrow>
              <Name tabIndex={-1}>
                <span>Federico</span>
                <span>
                  Sanchez<span style={{ display: 'inline', color: 'var(--accent)' }}>.</span>
                </span>
              </Name>
              <Role>Software Engineer</Role>
              <HeroIntro>{t('heroIntro')}</HeroIntro>
              <HeroDescription>{t('heroDescription')}</HeroDescription>
              <Actions>
                <ButtonLink to={pathFor('projects', locale)}>{t('explore')}</ButtonLink>
                <ButtonLink to={`${pathFor('home', locale)}#trayectoria`} $secondary>
                  {t('myCareer')}
                </ButtonLink>
              </Actions>
            </div>
            <Art>
              <HeroArtwork />
              <figcaption>{t('heroNote')}</figcaption>
            </Art>
          </HeroGrid>
          <HeroBottom>
            <span>{t('heroLocation')}</span>
            <span>JAVA · KOTLIN · SPRING BOOT</span>
          </HeroBottom>
        </Container>
      </Hero>
      <Section id="sobre-mi" ref={aboutRef} $surface>
        <Container>
          <AboutGrid>
            <Reveal>
              <Eyebrow>{t('aboutEyebrow')}</Eyebrow>
              <Heading>{t('aboutTitle')}</Heading>
              <Facts>
                <div>
                  <p className="value">{yearsSince(professional.startedAt, buildDate)}+</p>
                  <p className="label">
                    {t('experienceYears')}
                    <br />
                    {t('experienceSince')}
                  </p>
                </div>
                <div>
                  <p className="stack">
                    Java, Kotlin
                    <br />& Spring Boot
                  </p>
                  <p className="label">{t('mainStack')}</p>
                </div>
              </Facts>
            </Reveal>
            <AboutText>
              <p>{t('aboutBody', { employer: employerLabel[locale] })}</p>
              <p>{t('aboutBody2')}</p>
              <blockquote>{t('aboutQuote')}</blockquote>
              <Teaching>
                <BookOpen size={22} aria-hidden="true" />
                <div>
                  <h3>{t('teaching')}</h3>
                  <p>{t('teachingBody')}</p>
                </div>
              </Teaching>
            </AboutText>
          </AboutGrid>
        </Container>
      </Section>
      <Career locale={locale} />
      <Section id="proyectos" ref={projectsRef}>
        <Container>
          <SectionHeader>
            <div>
              <Eyebrow>{t('projectsEyebrow')}</Eyebrow>
              <Heading>{t('projectsTitle')}</Heading>
            </div>
            <Intro>{t('projectsIntro')}</Intro>
          </SectionHeader>
          <ProjectGrid>
            {projects
              .filter((project) => project.featured)
              .map((project) => (
                <Reveal key={project.slug}>
                  <ProjectCard project={project} locale={locale} />
                </Reveal>
              ))}
          </ProjectGrid>
          <SectionEnd>
            <TextLink to={pathFor('projects', locale)}>{t('allProjects')}</TextLink>
          </SectionEnd>
        </Container>
      </Section>
      <Section id="conocimientos" ref={skillsRef}>
        <Container>
          <SectionHeader>
            <div>
              <Eyebrow>{t('skillsEyebrow')}</Eyebrow>
              <Heading>{t('skillsTitle')}</Heading>
            </div>
            <Intro>{t('skillsIntro')}</Intro>
          </SectionHeader>
          <CapabilityGrid>
            {capabilities.map((item) => (
              <Capability key={item.title.en}>
                <h3>{item.title[locale]}</h3>
                <p>{item.text[locale]}</p>
                <Tags>
                  {item.tags.map((tag) => (
                    <Tag key={tag}>{technologyLabel(tag, locale)}</Tag>
                  ))}
                </Tags>
              </Capability>
            ))}
          </CapabilityGrid>
          <Security>
            <summary>
              {locale === 'es'
                ? 'Seguridad, en la práctica y en estudio'
                : 'Security, in practice and in study'}
            </summary>
            <div className="security-grid">
              <div>
                <h3>{t('practical')}</h3>
                <Tags>
                  {security.practical.map((tag) => (
                    <Tag key={tag}>{technologyLabel(tag, locale)}</Tag>
                  ))}
                </Tags>
              </div>
              <div>
                <h3>{t('theoretical')}</h3>
                <Tags>
                  {security.theoretical.map((tag) => (
                    <Tag key={tag}>{technologyLabel(tag, locale)}</Tag>
                  ))}
                </Tags>
              </div>
            </div>
          </Security>
        </Container>
      </Section>
      <Section id="forma-de-trabajar" ref={approachRef} $surface>
        <Container>
          <SectionHeader>
            <div>
              <Eyebrow>{t('approachEyebrow')}</Eyebrow>
              <Heading>{t('approachTitle')}</Heading>
            </div>
            <Intro>{t('approachIntro')}</Intro>
          </SectionHeader>
          <Principles>
            {principles.map((item) => {
              const Icon = icons[item.icon];
              return (
                <Principle key={item.title.en}>
                  <Icon size={25} aria-hidden="true" />
                  <div>
                    <h3>{item.title[locale]}</h3>
                    <p>{item.text[locale]}</p>
                  </div>
                </Principle>
              );
            })}
          </Principles>
        </Container>
      </Section>
      <Section id="formacion" ref={educationRef}>
        <Container>
          <EducationGrid>
            <div>
              <Eyebrow>{t('educationEyebrow')}</Eyebrow>
              <Heading>{t('educationTitle')}</Heading>
            </div>
            <EducationList>
              {education.map((item) => (
                <article key={item.title.en}>
                  {item.date && <p className="date">{item.date}</p>}
                  <h3>{item.title[locale]}</h3>
                  <p className="place">{item.place}</p>
                  <p className="note">{item.note[locale]}</p>
                </article>
              ))}
            </EducationList>
          </EducationGrid>
        </Container>
      </Section>
      <Contact id="contacto" ref={contactRef} $surface>
        <Container>
          <Eyebrow>{t('contactEyebrow')}</Eyebrow>
          <Heading>{t('contactTitle')}</Heading>
          <Intro>{t('contactBody')}</Intro>
          <Actions className="actions">
            <ExternalButton
              href={`mailto:${professional.gmail}`}
              onClick={() => trackEvent('gmail-click', { source: 'contact' })}
            >
              <Mail size={18} aria-hidden="true" />
              {t('gmail')}
            </ExternalButton>
            <ExternalButton
              href={professional.github}
              target="_blank"
              rel="noopener noreferrer"
              $secondary
              onClick={() => trackEvent('github-click', { source: 'contact' })}
            >
              <Github size={18} aria-hidden="true" />
              {t('github')}
            </ExternalButton>
            <ExternalButton
              href={professional.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('linkedin-click', { source: 'contact' })}
            >
              <Linkedin size={18} aria-hidden="true" />
              {t('linkedin')}
            </ExternalButton>
          </Actions>
          {hasCV && (
            <div className="cv">
              <a
                href="/cv/Federico-Sanchez-CV.pdf"
                download
                onClick={() => trackEvent('cv-download', { language: 'es' })}
              >
                <FileDown size={16} aria-hidden="true" />
                {t('downloadCV')}
              </a>
              <span>· {t('cvLanguage')}</span>
            </div>
          )}
        </Container>
      </Contact>
    </>
  );
}

import { useSectionTracking } from '../analytics/useSectionTracking';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { ChevronDown } from 'lucide-react';
import { career, progressions } from '../../content/profile';
import { employerLabel } from '../../content/generated';
import { monthYear } from '../../lib/dates';
import type { Locale } from '../../lib/routing';
import {
  Container,
  Eyebrow,
  Heading,
  Intro,
  Section,
  SectionHeader,
  Tags,
  Tag,
} from '../../components/ui';
const Progress = styled.ol`
  list-style: none;
  padding: 0;
  display: flex;
  gap: 1.5rem;
  justify-content: space-between;
  border-bottom: 1px solid var(--border);
  padding-bottom: 2rem;
  margin: 2.5rem 0;
  flex-wrap: wrap;
  li {
    font-size: 0.875rem;
    flex: 1;
    min-width: 120px;
  }
  time {
    display: block;
    color: var(--muted);
    font-size: 0.875rem;
    margin-bottom: 0.4rem;
  }
`;
const Timeline = styled.div`
  margin-top: 2.5rem;
`;
const Experience = styled.details`
  border-top: 1px solid var(--border);
  padding: 1.5rem 0;
  summary {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 24px;
    align-items: start;
    gap: 1rem;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary > time {
    grid-column: 1;
    grid-row: 1;
  }
  summary > div {
    grid-column: 1;
    grid-row: 2;
    min-width: 0;
  }
  summary > svg {
    grid-column: 2;
    grid-row: 1 / span 2;
    width: 20px;
    margin-top: 0.6rem;
    transition: transform 0.2s;
  }
  &[open] summary > svg {
    transform: rotate(180deg);
  }
  h3 {
    font-size: 1.25rem;
    font-weight: 500;
    line-height: 1.5;
    letter-spacing: -0.025em;
  }
  time {
    display: block;
    color: var(--muted);
    font-size: 0.875rem;
    margin-bottom: 0.4rem;
  }
  .role {
    font-size: 0.875rem;
    color: var(--accent-text);
    margin-top: 0.2rem;
  }
  .acting {
    display: inline-block;
    font-size: 0.875rem;
    border: 1px solid var(--border);
    border-radius: 3px;
    padding: 0.1rem 0.35rem;
    margin-left: 0.4rem;
  }
  @media (min-width: 768px) {
    summary {
      grid-template-columns: 210px minmax(0, 1fr) 24px;
    }
    summary > time {
      grid-column: 1;
      grid-row: 1;
    }
    summary > div {
      grid-column: 2;
      grid-row: 1;
    }
    summary > svg {
      grid-column: 3;
      grid-row: 1;
    }
    time {
      padding-top: 0.3rem;
    }
  }
`;
const Detail = styled.div`
  max-width: 46rem;
  margin-top: 1.5rem;
  color: var(--muted);
  font-size: 1rem;
  p + p {
    margin-top: 1rem;
  }
  ul {
    margin-top: 1.5rem;
  }
  @media (min-width: 768px) {
    margin-left: calc(210px + 1rem);
  }
`;
const Note = styled.p`
  font-size: 0.8125rem;
  color: var(--muted);
  margin-top: 1.5rem;
`;
const Champions = styled.div`
  margin-top: 3rem;
  padding-left: 1.5rem;
  border-left: 2px solid var(--accent);
  max-width: 50rem;
  h3 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-weight: 450;
    font-size: 1.5rem;
    margin-bottom: 0.75rem;
  }
  p {
    color: var(--muted);
    font-size: 1rem;
  }
`;
export function Career({ locale }: { locale: Locale }) {
  const sectionRef = useSectionTracking('experience');
  const { t } = useTranslation();
  return (
    <Section id="trayectoria" ref={sectionRef}>
      <Container>
        <SectionHeader>
          <div>
            <Eyebrow>{t('careerEyebrow')}</Eyebrow>
            <Heading>{t('careerTitle')}</Heading>
          </div>
          <Intro>{t('careerIntro')}</Intro>
        </SectionHeader>
        <p>
          <strong>{t('careerCompany', { employer: employerLabel[locale] })}</strong>{' '}
          <span>· {t('careerPeriod')}</span>
        </p>
        <Progress aria-label={t('career')}>
          {progressions.map((item) => (
            <li key={item.date}>
              <time dateTime={item.date}>{monthYear(item.date, locale)}</time>
              {item.role}
            </li>
          ))}
        </Progress>
        <Timeline>
          {career.map((item, index) => (
            <Experience key={item.date} open={index === 0}>
              <summary>
                <time dateTime={item.date}>
                  {monthYear(item.date, locale)} —{' '}
                  {item.end ? monthYear(item.end, locale) : t('present')}
                </time>
                <div>
                  <h3>{item.title[locale]}</h3>
                  <p className="role">
                    {item.role}
                    {item.acting && <span className="acting">Acting</span>}
                  </p>
                </div>
                <ChevronDown aria-hidden="true" />
              </summary>
              <Detail>
                <p>{item.text[locale]}</p>
                <p>{item.detail[locale]}</p>
                <Tags>
                  {item.tech.map((tech) => (
                    <Tag key={tech}>{tech}</Tag>
                  ))}
                </Tags>
              </Detail>
            </Experience>
          ))}
        </Timeline>
        <Note>{t('actingNote')}</Note>
        <Champions>
          <h3>{t('championsTitle')}</h3>
          <p>{t('championsBody')}</p>
        </Champions>
      </Container>
    </Section>
  );
}

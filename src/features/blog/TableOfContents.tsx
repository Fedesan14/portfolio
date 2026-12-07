import { useId, useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import styled from 'styled-components';
import type { ArticleHeading } from './types';
import { useActiveHeading } from './useActiveHeading';

const Sidebar = styled.aside`
  min-width: 0;
  grid-row: 1;
  @media (min-width: 1024px) {
    grid-column: 2;
    align-self: start;
    position: sticky;
    top: 7rem;
    max-height: calc(100dvh - 9rem);
    overflow-y: auto;
    padding: 0.25rem;
  }
`;
const Contents = styled.nav`
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  padding-block: 0.5rem;
  .label {
    display: none;
  }
  @media (min-width: 1024px) {
    border: 0;
    padding-block: 0;
    .label {
      display: block;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.08em;
      margin-bottom: 1rem;
    }
  }
`;
const Toggle = styled.button<{ $expanded: boolean }>`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  width: 100%;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: 0.875rem;
  font-weight: 500;
  text-align: left;
  svg {
    flex-shrink: 0;
    transform: ${({ $expanded }) => ($expanded ? 'rotate(180deg)' : 'none')};
  }
  @media (min-width: 1024px) {
    display: none;
  }
`;
const List = styled.ol<{ $expanded: boolean }>`
  display: ${({ $expanded }) => ($expanded ? 'block' : 'none')};
  list-style: none;
  padding: 0;
  margin-block: 0.5rem;
  border-left: 1px solid var(--border);
  a {
    display: block;
    min-height: 44px;
    padding: 0.6rem 0.875rem;
    margin-left: -1px;
    border-left: 2px solid transparent;
    color: var(--muted);
    font-size: 0.8125rem;
    line-height: 1.5;
    text-decoration: none;
    overflow-wrap: anywhere;
  }
  a:hover {
    color: var(--text);
  }
  a[aria-current] {
    color: var(--accent-text);
    border-left-color: var(--accent-text);
  }
  @media (min-width: 1024px) {
    display: block;
    margin-block: 0;
    a {
      min-height: 0;
      padding-block: 0.4rem;
    }
  }
`;

export function TableOfContents({ headings }: { headings: ArticleHeading[] }) {
  const { t } = useTranslation();
  const activeId = useActiveHeading(headings);
  const listId = useId();
  const [expanded, setExpanded] = useState(false);
  if (!headings.length) return null;

  return (
    <Sidebar>
      <Contents aria-label={t('articleContents')}>
        <p className="label">{t('articleContents')}</p>
        <Toggle
          type="button"
          $expanded={expanded}
          aria-expanded={expanded}
          aria-controls={listId}
          onClick={() => setExpanded(!expanded)}
        >
          {t('articleContents')}
          <ChevronDown size={18} aria-hidden="true" />
        </Toggle>
        <List id={listId} $expanded={expanded}>
          {headings.map((heading) => (
            <li key={heading.id} style={{ paddingInlineStart: `${(heading.depth - 2) * 0.75}rem` }}>
              <Link
                to={`#${heading.id}`}
                aria-current={activeId === heading.id ? 'location' : undefined}
                onClick={() => setExpanded(false)}
              >
                {heading.text}
              </Link>
            </li>
          ))}
        </List>
      </Contents>
    </Sidebar>
  );
}

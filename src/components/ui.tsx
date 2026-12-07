import styled, { css } from 'styled-components';
import { Link } from 'react-router';
import { motion } from 'motion/react';

export const Container = styled.div`
  width: min(calc(100% - 3rem), ${({ theme }) => theme.maxWidth});
  margin-inline: auto;
  @media (min-width: 768px) {
    width: min(calc(100% - 6rem), ${({ theme }) => theme.maxWidth});
  }
`;
export const Section = styled.section<{ $surface?: boolean }>`
  padding-block: ${({ theme }) => theme.space.section};
  background: ${({ $surface }) => ($surface ? 'var(--surface)' : 'transparent')};
`;
export const Eyebrow = styled.p`
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.13em;
  line-height: 1.6;
  color: var(--accent-text);
  margin-bottom: 1.5rem;
`;
export const Heading = styled.h2`
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 400;
  font-size: clamp(2.5rem, 5vw, 4.5rem);
  line-height: 1.12;
  letter-spacing: -0.045em;
  white-space: pre-line;
`;
export const Intro = styled.p`
  max-width: 38rem;
  color: var(--muted);
  font-size: 1.0625rem;
  line-height: 1.8;
  margin-top: 1.75rem;
`;
export const SectionHeader = styled.div`
  display: grid;
  gap: 1.5rem;
  margin-bottom: 3.5rem;
  @media (min-width: 900px) {
    grid-template-columns: 1.2fr 1fr;
    align-items: end;
    gap: 5rem;
    p {
      margin-top: 0;
    }
  }
`;
export const buttonStyles = css<{ $secondary?: boolean }>`
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 0.75rem;
  min-height: 3.25rem;
  padding: 0.8rem 1.35rem;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 1.4;
  border: 1px solid ${({ $secondary }) => ($secondary ? 'var(--border)' : 'var(--button)')};
  border-radius: 5px;
  text-decoration: none;
  background: ${({ $secondary }) => ($secondary ? 'transparent' : 'var(--button)')};
  color: ${({ $secondary }) => ($secondary ? 'var(--text)' : 'var(--button-text)')};
  transition:
    background 0.2s,
    transform 0.2s;
  &:hover {
    transform: translateY(-2px);
    background: ${({ $secondary }) => ($secondary ? 'var(--surface)' : 'var(--accent-text)')};
    color: ${({ $secondary }) => ($secondary ? 'var(--text)' : 'var(--button-text)')};
  }
`;
export const ButtonLink = styled(Link)<{ $secondary?: boolean }>`
  ${buttonStyles}
`;
export const ExternalButton = styled.a<{ $secondary?: boolean }>`
  ${buttonStyles}
`;
export const Button = styled.button<{ $secondary?: boolean }>`
  ${buttonStyles}
`;
export const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
`;
export const TextLink = styled(Link)`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.875rem;
  font-weight: 500;
  text-underline-offset: 6px;
  &:hover {
    color: var(--accent-text);
  }
`;
export const Tags = styled.ul`
  display: flex;
  flex-wrap: wrap;
  list-style: none;
  gap: 0.5rem;
  padding: 0;
`;
export const Tag = styled.li`
  font-size: 0.8125rem;
  line-height: 1.4;
  padding: 0.4rem 0.65rem;
  border: 1px solid var(--border);
  border-radius: 4px;
`;
export const Reveal = styled(motion.div).attrs({
  initial: false,
  whileInView: { y: [12, 0] },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: 'easeOut' },
})``;
export const Rule = styled.div`
  height: 1px;
  background: var(--border);
`;
export const PageTop = styled(Container)`
  padding-top: clamp(3rem, 7vw, 6rem);
  padding-bottom: 3.5rem;
`;
export const PageTitle = styled.h1`
  font-family: ${({ theme }) => theme.fonts.display};
  font-weight: 400;
  font-size: clamp(2.8rem, 6.5vw, 5.75rem);
  line-height: 1.1;
  letter-spacing: -0.045em;
  white-space: pre-line;
  overflow-wrap: anywhere;
`;

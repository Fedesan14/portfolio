export const theme = {
  colors: {
    background: 'var(--background)',
    surface: 'var(--surface)',
    text: 'var(--text)',
    muted: 'var(--muted)',
    accent: 'var(--accent)',
    accentText: 'var(--accent-text)',
    border: 'var(--border)',
    button: 'var(--button)',
    buttonText: 'var(--button-text)',
  },
  fonts: { body: "'Inter', sans-serif", display: "'Fraunces', Georgia, serif" },
  space: {
    xs: '0.5rem',
    sm: '1rem',
    md: '1.5rem',
    lg: '2rem',
    xl: '3rem',
    section: 'clamp(4.5rem, 10vw, 8rem)',
  },
  maxWidth: '1200px',
} as const;
export type AppTheme = typeof theme;

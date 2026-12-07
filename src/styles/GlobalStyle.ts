import { createGlobalStyle } from 'styled-components';
export const GlobalStyle = createGlobalStyle`
  @font-face { font-family: Inter; src: url('/assets/fonts/inter-latin.woff2') format('woff2'); font-style: normal; font-weight: 100 900; font-display: swap; }
  @font-face { font-family: Fraunces; src: url('/assets/fonts/fraunces-latin.woff2') format('woff2'); font-style: normal; font-weight: 100 900; font-display: swap; }
  :root { --background: #f5f3ee; --surface: #e1e4db; --text: #252923; --muted: #60665c; --accent: #687c62; --accent-text: #4c6046; --border: #c8ccbf; --button: #45573f; --button-text: #f5f3ee; --art-line: #687c62; --art-paper: #e1e4db; color-scheme: light; }
  :root[data-theme='dark'] { --background: #1c241e; --surface: #29352c; --text: #f5f3ee; --muted: #bdc7b7; --accent: #adc5a5; --accent-text: #adc5a5; --border: #4a594b; --button: #adc5a5; --button-text: #1c241e; --art-line: #adc5a5; --art-paper: #29352c; color-scheme: dark; }
  *, *::before, *::after { box-sizing: border-box; }
  html { scroll-behavior: smooth; scroll-padding-top: 7rem; }
  body { margin: 0; background: var(--background); color: var(--text); font-family: ${({ theme }) => theme.fonts.body}; font-size: 1rem; line-height: 1.7; -webkit-font-smoothing: antialiased; }
  ::selection { background: var(--accent); color: var(--background); }
  h1, h2, h3, p, ul, ol, blockquote, figure { margin: 0; }
  h1, h2, h3 { text-wrap: balance; }
  main { min-width: 0; }
  body, header, section { transition: background-color .2s, color .2s; }
  p { text-wrap: pretty; }
  a { color: inherit; text-decoration-thickness: 1px; text-underline-offset: 5px; }
  button, input, select { font: inherit; }
  button, a, select, summary { -webkit-tap-highlight-color: transparent; }
  button, summary, select { cursor: pointer; }
  button { color: inherit; }
  a, button, select, summary { touch-action: manipulation; }
  :focus-visible { outline: 3px solid var(--accent-text); outline-offset: 5px; border-radius: 3px; }
  [tabindex='-1']:focus { outline: none; }
  img, svg { max-width: 100%; }
  img { display: block; height: auto; }
  section[id] { scroll-margin-top: 6rem; }
  .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; border: 0; }
  .sun { display: none; } [data-theme='dark'] .sun { display: block; } [data-theme='dark'] .moon { display: none; }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }
`;

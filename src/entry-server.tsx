import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { ServerStyleSheet } from 'styled-components';
import { App } from './app/App';
import { preloadRoute } from './app/loaders';
export { allRoutes } from './lib/routing';
export { getSEO } from './lib/seo';
export async function render(pathname: string) {
  await preloadRoute(pathname);
  const sheet = new ServerStyleSheet();
  try {
    const html = renderToString(
      sheet.collectStyles(
        <MemoryRouter initialEntries={[pathname]}>
          <App />
        </MemoryRouter>,
      ),
    );
    return { html, styles: sheet.getStyleTags() };
  } finally {
    sheet.seal();
  }
}

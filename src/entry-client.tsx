import { hydrateRoot, createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './app/App';
import { preloadRoute } from './app/loaders';
async function start() {
  try {
    if (location.pathname === '/' && localStorage.getItem('fedesan-language') === 'en') {
      location.replace(`/en${location.hash}`);
      return;
    }
  } catch {
    /* Explicit URL works without local storage. */
  }
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  await preloadRoute(location.pathname);
  const root = document.getElementById('root')!;
  const application = (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
  if (root.hasChildNodes()) hydrateRoot(root, application);
  else createRoot(root).render(application);
}
void start().catch((error: unknown) => console.error('Unable to initialize portfolio', error));

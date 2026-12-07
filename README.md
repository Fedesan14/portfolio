# fedesan.

Portfolio de Federico Sanchez: React + TypeScript estricto + Vite, español argentino e inglés, seis proyectos, blog y HTML estático por ruta. Dominio canónico: `https://fedesan.com`.

## Ejecutar

Usar **Node 22 LTS actualizado, mínimo 22.18** (`.nvmrc`). Node 24 LTS también satisface el contrato. npm 10 o superior; el lockfile fija las dependencias. Entorno de verificación: Windows, PowerShell, Node 22.18.0 y npm 10.9.3. En PowerShell con scripts deshabilitados, usar `npm.cmd` / `npx.cmd`.

```sh
npm ci
npm run dev
```

Desarrollo: `http://127.0.0.1:5173`. Para verificar la versión estática, incluyendo 404 y headers:

```sh
npm run build
npm run preview
```

Preview: `http://127.0.0.1:4173`. `dist/` contiene el sitio; `.ssr/` sólo es un artefacto intermedio. No desplegar con un fallback SPA hacia `index.html`: las rutas desconocidas deben devolver HTTP 404.

## Verificación

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run format:check
```

`npm run check` ejecuta lint, tipos, tests, build y E2E en secuencia. Playwright inicia el preview si no hay uno activo. `npm run preview` es un servidor local de QA; producción usa Nginx. Los tests cubren contenido, filtros, idioma, tema, privacidad, teclado, menú móvil, rutas profundas, enlaces internos, PDF, 404 y ausencia de analíticas sin configurar. Prueban 320, 375, 768, 1024 y 1440 px, ambos temas, y controles automatizados WCAG A/AA con axe.

Con el preview activo:

```sh
node scripts/capture.mjs
node scripts/lighthouse.mjs
```

El primer comando guarda capturas de portada en `artifacts/` y regenera `public/social-card.png` desde el SVG propio usando las fuentes locales. Luego hay que reconstruir para incorporar esa imagen. El segundo guarda reportes Lighthouse HTML/JSON de mobile y desktop. Los resultados reales y limitaciones están en [docs/verification.md](docs/verification.md).

## Organización

```text
src/app/         providers, carga de páginas y efectos de navegación
src/components/  UI, tipografía y composiciones SVG originales
src/layouts/     header, menú accesible y footer
src/pages/       home, catálogo, detalle, blog, privacidad y 404
src/features/    trayectoria, proyectos, tema y analíticas
src/content/     perfil profesional, metadatos y MDX ES/EN
src/i18n/        textos de interfaz y traducciones de términos
src/styles/      ThemeProvider, tokens tipados, GlobalStyle y fuentes
src/lib/         rutas, fechas y SEO
scripts/         validación, prerender, preview y mediciones
public/          fuentes con licencias, CV, favicon y tarjeta social
```

Las páginas y cada MDX se cargan por separado. `scripts/content.mjs` descubre metadatos, valida con Zod y genera un registro **sólo de contenido publicado**. No se ejecuta MDX remoto. La capa editorial es código local de confianza; revisar cualquier contribución antes de incorporarla.

## Editar contenido

Los datos profesionales y las fechas están en `src/content/profile.ts`; la interfaz en `src/i18n/copy.ts`. La experiencia se calcula desde abril de 2022 con la fecha del build, compartida entre servidor y cliente para evitar diferencias de hidratación. Reconstruir al actualizar la trayectoria y al menos en cada aniversario. `SOURCE_DATE_EPOCH` permite fijar una fecha de build reproducible.

Para agregar un proyecto, crear estos tres archivos sin editar componentes:

```text
src/content/projects/nuevo-proyecto.json
src/content/projects/nuevo-proyecto.es.mdx
src/content/projects/nuevo-proyecto.en.mdx
```

Copiar un JSON existente y ajustar slug, títulos, resúmenes, categoría, estado, roles, tecnologías, orden y publicación. El esquema completo está en `src/content/schema.ts`. El slug debe coincidir con el nombre del archivo, conservarse entre idiomas y ser único. Categorías: `academic`, `personal`, `freelance`, `infrastructure`. Estados: `production`, `completed`, `mvp`, `operational`, `planned`. Año, enlaces HTTPS e imágenes son opcionales. `featured` controla la selección de home. `published: false` excluye metadatos y MDX del sitio generado. Los cambios se descubren al reiniciar `npm run dev` o ejecutar el build; no editar `generated.ts` ni `mdx.generated.ts`.

Para una imagen real, guardar un WebP/AVIF optimizado en `public/assets/`, completar `images: [{ "src": "/assets/imagen.webp", "alt": { "es": "Descripción útil", "en": "Useful description" } }]` y preservar una proporción 5:3. Las imágenes de tarjetas usan lazy loading; la imagen principal de detalle tiene carga inmediata. Si no hay imágenes, el sitio usa composiciones SVG propias y accesibles como decoración, sin simular capturas de aplicaciones.

El blog se activa automáticamente cuando existe al menos un artículo publicado. Crear `src/content/blog/slug.json` con `slug`, `title`, `summary` (ambos bilingües), `date` (`YYYY-MM-DD`) y `published`, más los dos MDX. Mientras esté vacío, la navegación y el sitemap lo omiten, y `/blog` y `/en/blog` responden 404.

El primer artículo, «Infraestructura self-hosted», está en `/blog/infraestructura-self-hosted` y `/en/blog/infraestructura-self-hosted`. Su contenido recorre el origen en SlotApp, el dominio propio para Manada Solidaria, la arquitectura actual, los costos y desafíos del self-hosting y las mejoras pendientes.

Los títulos Markdown de nivel 2 a 6 generan automáticamente el índice y las anclas de cada artículo durante la compilación. El índice queda fijo a la derecha en escritorio y se puede desplegar sobre el texto en pantallas pequeñas. Los enlaces a secciones funcionan también al abrir o recargar una URL con su ancla.

Para el CV, reemplazar `public/cv/Federico-Sanchez-CV.pdf` por el PDF autorizado y reconstruir. Si se elimina, el CTA desaparece en ambos idiomas. El archivo incorporado provino del PDF existente con ese nombre en Descargas. La interfaz inglesa indica que está en español. Revisar sus datos personales y vigencia antes de publicar; no fue reescrito ni generado.

## Rutas e idiomas

| Español                                       | Inglés                        |
| --------------------------------------------- | ----------------------------- |
| `/`                                           | `/en`                         |
| `/proyectos`                                  | `/en/projects`                |
| `/proyectos/:slug`                            | `/en/projects/:slug`          |
| `/privacidad`                                 | `/en/privacy`                 |
| `/blog` y `/blog/:slug` cuando haya contenido | `/en/blog` y `/en/blog/:slug` |

El selector conserva el proyecto o artículo actual y las anclas de home. Guarda una preferencia local; una nueva visita a `/` redirige a `/en` si se eligió inglés. Los enlaces profundos explícitos conservan su idioma. El tema comienza con la preferencia del sistema, sigue sus cambios hasta una selección manual y persiste sin destello inicial mediante un script pequeño en el head, autorizado por hash CSP. El sitio funciona aunque localStorage esté bloqueado.

El menú móvil usa un diálogo nativo con foco contenido, Escape y restitución de foco. Las páginas enfocan su h1 al navegar, respetan anclas y restauran scroll al volver. Las animaciones son moderadas, mantienen el contenido visible desde el HTML y respetan `prefers-reduced-motion`.

## SEO y publicación

El build usa renderizado React con `ServerStyleSheet` de Styled Components y el mismo árbol que se hidrata en el navegador. Precarga la página y su MDX antes del render: el HTML incluye contenido real, CSS, canonical, alternates ES/EN/x-default, Open Graph, Twitter y JSON-LD Person/CreativeWork. Se generan sitemap y robots, junto con páginas 404 para ambos idiomas. No hay backend del portfolio.

Consultar [docs/deployment.md](docs/deployment.md) para Docker, Coolify, DNS, TLS, caché, CSP y rollback; [docs/analytics.md](docs/analytics.md) para Umami opcional y separado; y [docs/publication-checklist.md](docs/publication-checklist.md) para revisiones del propietario. Este trabajo no publicó el sitio ni modificó infraestructura real.

## Decisiones y límites editoriales

`publication.config.json` controla la publicación. `employerName: true` usa el nombre de empresa provisto en el brief, sin logos; al ponerlo en `false` y reconstruir, el generador sólo incorpora una descripción genérica en los módulos públicos. El PDF del CV es un archivo independiente: revisar su contenido o retirarlo si se necesita omitir también esa información allí. Los squads se describen por función. `squadNames` y `nps` deben permanecer en `false`: el build rechaza activarlos porque no existe contenido interno aprobado para publicar. Una futura inclusión requiere revisar e implementar expresamente ese contenido, sin cargar datos restringidos en el bundle para luego ocultarlos.

Senior y Technical Owner figuran como **Acting**, separados de promociones formales. Las métricas internas, nombres de APIs, configuraciones sensibles y roadmap no están en el contenido distribuido. Los logros se describen cualitativamente y como trabajo colectivo.

MiniLove se describe como MVP de una revelación; su expansión comercial es futura. El ecosistema está planificado y su gráfico es conceptual. Python se presenta sólo como experiencia académica breve, sin atribuir desarrollo móvil nativo, creación de pipelines de DevOps, experiencia docente o integración de modelos en productos.

Fraunces e Inter son archivos locales con sus licencias OFL en `public/assets/fonts/`. No hay fotografías personales, stock, capturas inventadas, testimonios, correos ni formularios ficticios.

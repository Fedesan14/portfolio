# Analítica del portfolio

## Integración y arquitectura

El portfolio usa Umami en `https://analytics.fedesan.com`, sin dependencia npm ni base de datos propia. Se conserva el tracker oficial y su detección automática de visitas y navegación SPA. No se envían pageviews manuales.

El módulo sigue las convenciones de `src/features/analytics/`:

- `events.ts`: catálogo central de nombres y propiedades. La unión de tuplas relaciona cada evento con sus datos y TypeScript rechaza eventos desconocidos, propiedades incorrectas y valores fuera de los permitidos.
- `client.ts`: única llamada a `window.umami.track`, controles de ambiente, dominio y privacidad, y aviso interno de disponibilidad del tracker. La API pública `trackEvent` no expone Umami a los componentes. Devuelve si pudo invocar el proveedor; esto no confirma recepción en el servidor.
- `Analytics.tsx`: inserción única del script, También bajo React Strict Mode. Conserva la configuración actual del tracker.
- `config.ts`: validación de variables y señales DNT/GPC.
- `useSectionTracking.ts`: visibilidad efectiva, temporizadores y deduplicación por carga completa del documento.

Los clics se envían desde sus manejadores, sin efectos que los repitan. No hay colas ni esperas de red. Si el proveedor no existe, lanza una excepción o rechaza una promesa, la acción del visitante sigue funcionando. Las aperturas de artículos esperan el aviso de carga si el tracker todavía no está disponible; su suscripción se elimina al salir. No se duplican por Strict Mode. Salir del artículo y abrirlo otra vez, o navegar a su versión en otro idioma, cuenta como otra apertura.

## catálogo de eventos

| Evento                     | Propiedades y valores                                                         | Condición                                                                                                                                          |
| -------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `linkedin-click`           | `source`: `contact`, `footer` (tipo admite `hero` para un futuro enlace allí) | Clic en el enlace correspondiente.                                                                                                                 |
| `github-click`             | `source`: `contact`, `footer` (tipo admite `hero`)                            | Clic en el perfil personal de GitHub.                                                                                                              |
| `gmail-click`              | `source`: `contact` (tipo admite `hero`)                                      | Clic en el enlace de correo. No envía la dirección.                                                                                                |
| `cv-download`              | `language`: `es`, `en`; actualmente siempre `es`                              | Intención de descargar el PDF; no confirma descarga completada.                                                                                    |
| `project-open`             | `project`: slug público del proyecto                                          | Clic en una tarjeta, incluidas las recomendaciones de otro proyecto.                                                                               |
| `project-demo-click`       | `project`: slug público del proyecto                                          | Clic en un enlace de tipo `website` de la ficha del proyecto.                                                                                      |
| `project-repository-click` | `project`: slug público del proyecto                                          | Clic en un enlace de tipo `repository` de la ficha del proyecto.                                                                                   |
| `article-open`             | `article`: slug público del artículo                                          | Se monta un artículo publicado, incluida la entrada directa. El listado del blog no cuenta.                                                        |
| `language-change`          | `from`, `to`: `es`, `en`                                                      | Clic normal en el selector, que cambia al otro idioma. No cuenta inicialización, cambios automáticos ni clics modificados para abrir otra pestaña. |
| `theme-change`             | `theme`: `light`, `dark`                                                      | Cambio efectivo desde el botón de tema. No cuenta la inicialización ni cambios del sistema.                                                        |
| `section-view`             | `section`: identificador de la tabla siguiente                                | Se cumple el criterio de visibilidad durante un segundo consecutivo.                                                                               |

Los enlaces sociales del inicio están realmente en `contacto`, por eso se utiliza `contact` y no `hero`. No se movieron botones ni se añadieron elementos visuales. Existe un solo CV (`/cv/Federico-Sanchez-CV.pdf`), en español, También al navegar en inglés. Si se incorpora otro PDF, asignar el idioma del archivo, no el idioma de la interfaz.

Los slugs proceden del contenido publicado, nunca de títulos traducidos ni de datos del visitante. Los nombres de los cinco eventos históricos se conservan.

### Secciones observadas

| `section`    | ID existente en el documento |
| ------------ | ---------------------------- |
| `hero`       | `inicio`                     |
| `about`      | `sobre-mi`                   |
| `experience` | `trayectoria`                |
| `projects`   | `proyectos`                  |
| `skills`     | `conocimientos`              |
| `approach`   | `forma-de-trabajar`          |
| `education`  | `formacion`                  |
| `contact`    | `contacto`                   |

Cada sección debe mostrar al menos el 50 % de su área durante 1000 ms consecutivos. Para secciones más altas que el viewport se utiliza como umbral la mitad de la altura del viewport respecto de la altura de la sección. El observador recalcula el umbral al redimensionar. La medición usa IntersectionObserver y supone secciones de ancho visible normal; no detecta todas las posibles oclusiones por otros elementos.

Salir del umbral, ocultar la pestaña o desmontar el componente cancela el temporizador. Al volver a una pestaña visible empieza un segundo nuevo tras una nueva observación. Se libera el observador al registrar la sección y se limpian observadores, listeners y timers al desmontar. Un conjunto en memoria evita repetir cada sección durante toda la carga de página, incluso al volver desde otra ruta, cambiar de idioma o remontar en Strict Mode. Una recarga completa permite registrarla otra vez. Si el tracker carga tarde, se inicia una nueva observación; no se reconstruyen visitas anteriores a su disponibilidad.

## Uso y ampliación

```typescript
import { trackEvent } from '../features/analytics/client';

trackEvent('linkedin-click', { source: 'footer' });
trackEvent('project-open', { project: project.slug });
trackEvent('cv-download', { language: 'es' });
```

Para una sección existente, llamar `useSectionTracking('projects')` y asignar el ref devuelto al elemento de sección. No envolverlo en un segundo manejador que registre el mismo evento.

Para incorporar eventos: Añadir su nombre kebab-case y propiedades controladas a `AnalyticsEvents` en `events.ts`, conectar un único punto de interacción real mediante `trackEvent`, agregar una prueba de comportamiento y actualizar este catálogo. No importar Umami en componentes ni llamar manualmente a pageviews. No Añadir datos personales o URLs libres como propiedades.

## configuración por ambiente

```dotenv
VITE_UMAMI_SCRIPT_URL=https://analytics.fedesan.com/script.js
VITE_UMAMI_WEBSITE_ID=68442888-8427-44f4-af09-60572b1ca8c7
```

Estos valores públicos están en `.env.production` y en los valores por defecto de los ARG del Dockerfile. Se pueden sobrescribir con variables de build / build args. Para desactivar, definir ambas variables vacías y reconstruir; cambiar el entorno del contenedor ya construido no modifica archivos estáticos. No colocar secretos en variables `VITE_*`.

El tracker y los eventos requieren un build de producción, modo distinto de `test`, configuración válida y hostname exacto `fedesan.com` o `www.fedesan.com`. Localhost, previews en otros dominios, desarrollo y pruebas no registran métricas. Las pruebas automatizadas que simulan producción usan un proveedor falso, sin enviar datos reales.

Las URLs deben ser HTTPS, sin credenciales, query ni hash; el website ID debe ser un UUID. La CSP generada permite únicamente el origen configurado en `script-src` y `connect-src`. El tracker conserva `data-domains`, `data-exclude-search`, `data-exclude-hash` y `data-do-not-track`.

## Privacidad y exclusión de visitas propias

No se carga el script ni se invocan eventos si el navegador informa DNT o Global Privacy Control. También se comprueba la exclusión oficial `umami.disabled` antes de cada evento; si localStorage no es accesible se omite el seguimiento. Para excluirse, abrir la consola **en el portfolio** y ejecutar:

```javascript
localStorage.setItem('umami.disabled', '1');
location.reload();
```

Para volver a registrar las visitas:

```javascript
localStorage.removeItem('umami.disabled');
location.reload();
```

La preferencia es por origen y navegador; repetirla para `www` u otro navegador si corresponde. Referencia: [exclusión oficial de Umami](https://docs.umami.is/docs/exclude-my-own-visits).

Los eventos sólo envían valores técnicos de las tablas anteriores: no nombres de visitantes, direcciones de correo, formularios, credenciales, tokens, IDs de usuario ni contenido del CV. Las rutas públicas son estáticas y no incluyen datos del visitante; se excluyen query y hash de las URLs medidas automáticamente. No habilitar rutas con datos sensibles ni enviar información sensible en enlaces entrantes. No se activan grabaciones, identificación, seguimiento de errores ni métricas de rendimiento. Se respetan bloqueadores, sin proxies para evitarlos.

La página de privacidad describe las categorías medidas. El responsable del sitio debe mantener actualizada la información sobre finalidad, conservación, acceso y alojamiento según la configuración real del servicio.

## Indicadores y límites de interpretación

- Descarga de CV: visitantes únicos con `cv-download` / visitantes únicos.
- Intención de contacto: unión de visitantes con `linkedin-click` o `gmail-click` / visitantes únicos. No sumar visitantes de ambos eventos porque podrían ser los mismos.
- Interés en proyectos: visitantes con `project-open` / visitantes únicos.
- Conversión a demo: visitantes que abren un proyecto y luego hacen `project-demo-click` para el mismo slug / visitantes que abrieron ese proyecto. Requiere un análisis secuencial o funnel con filtro de proyecto si la versión de Umami lo admite; los totales de eventos por sí solos no prueban esa secuencia.
- Popularidad de proyectos y artículos: cantidad de `project-open` o `article-open` agrupada por slug.
- Alcance de secciones: visitantes con `section-view` para cada sección / visitantes únicos.
- Preferencia de idioma: distribución de `language-change`, agrupada por `from` y `to`. Mide cambios explícitos, no la preferencia de todos los visitantes.

En porcentajes usar visitantes únicos, no cantidad bruta de eventos. Son aproximaciones según la identificación de Umami, exclusiones, bloqueadores y disponibilidad de red. `project-open` conserva la semántica histórica de clic en tarjeta: entradas directas a un proyecto se ven como pageviews, sin ese evento. El sitio no calcula indicadores ni consume la API de Umami.

## Funcionalidades pendientes

La instrumentación de `project-repository-click` está implementada para `link.kind === 'repository'`, pero el contenido publicado actual no tiene enlaces de ese tipo. Empezará a generar datos cuando se añada un enlace real. No se creó un enlace ficticio. Tampoco hay una sección de artículos en la portada ni un CV inglés; no se inventaron secciones o archivos para medirlos. Todos los eventos aplicables a la interfaz actual están implementados.

## Verificación

Pruebas automatizadas en `tests/analytics.test.tsx` y `tests/analytics-environments.test.tsx`: propiedades y nombres, proveedor ausente o fallido, dominios y ambientes excluidos, DNT/GPC y flag de Umami, script único en Strict Mode, visibilidad continua, pestaña oculta, secciones altas, resize, deduplicación y limpieza, enlaces reales, idioma del CV, cambios manuales y aperturas directas de artículos con carga tardía. Los casos `@ts-expect-error` se verifican con `npm run typecheck`.

Verificación manual tras desplegar:

1. Abrir el portfolio en un dominio autorizado, sin exclusión ni bloqueador. En Network confirmar una carga de `script.js` desde analytics y solicitudes de colección, sin query ni hash del portfolio.
2. En el dashboard de Umami seleccionar el sitio y el período actual; consultar la actividad reciente y los eventos. Las etiquetas exactas dependen de la versión instalada.
3. Hacer un clic en cada enlace social, CV, tarjeta y demo. Revisar los nombres del catálogo y sus propiedades; comparar contacto con footer. Añadir un enlace de repositorio real antes de probar ese evento.
4. Abrir un artículo directamente y desde el blog. Debe generar una apertura cada vez que se entra, sin duplicarse por Strict Mode. Cambiar de idioma abre otra ruta y cuenta como otra apertura.
5. Cambiar idioma y tema con sus controles. Recargar o cambiar el tema del sistema no debe generar esos eventos.
6. Mostrar una sección por menos de un segundo y salir: sin `section-view`. Mostrarla un segundo: un evento. Regresar a ella: ninguno adicional hasta recargar. Repetir ocultando la pestaña durante la espera y con una sección alta en móvil.
7. Activar `umami.disabled` y recargar; comprobar que no carga el script ni hay eventos. Repetir con DNT/GPC y con localhost. Desactivar el flag sólo cuando se quiera volver a medir.
8. Bloquear el servidor de analytics y comprobar que enlaces, navegación y tema siguen funcionando.

La validación del dashboard y la recepción en la instancia real requieren el despliegue; las pruebas locales usan stubs y no generan eventos de visitantes reales.

# Umami

Las analíticas están configuradas para producción en `.env.production` y como valores por defecto de los build args del Dockerfile. Fuera de producción y en dominios locales no se carga el tracker. No existe una dependencia npm de Umami ni una base de datos del portfolio. Esta implementación sigue las guías oficiales de [recopilación](https://docs.umami.is/docs/collect-data), [configuración del tracker](https://docs.umami.is/docs/tracker-configuration) y [aplicaciones SPA](https://docs.umami.is/docs/guides/track-single-page-apps).

## Servicio independiente en Coolify

Crear, sólo cuando el propietario autorice desplegar, un recurso separado para Umami con PostgreSQL persistente. Seguir la [instalación oficial](https://docs.umami.is/docs/install), fijar una versión de imagen compatible y configurar `DATABASE_URL` y `APP_SECRET` **en el servicio Umami**, con sus secretos propios. La guía actual admite Docker Compose o una imagen preconstruida; no se despliegan desde este portfolio. Configurar HTTPS, backups de PostgreSQL, acceso administrativo y contraseña propia antes de usarlo. Mantener el panel sin acceso administrativo público innecesario.

El portfolio utiliza la instancia `https://analytics.fedesan.com/` con esta configuración pública, que puede reemplazarse mediante variables de build o build args:

```dotenv
VITE_UMAMI_SCRIPT_URL=https://analytics.fedesan.com/script.js
VITE_UMAMI_WEBSITE_ID=68442888-8427-44f4-af09-60572b1ca8c7
```

El ID no es secreto. No copiar `APP_SECRET`, `DATABASE_URL`, contraseñas ni tokens a variables `VITE_*`. Reconstruir el portfolio; la generación de CSP autoriza ese origen. Para desactivar las analíticas, sobrescribir ambas variables con valores vacíos durante el build (en Docker, ambos `--build-arg VITE_UMAMI_…=`). URLs con credenciales, HTTP, query/hash o identificadores inválidos son rechazados. El tracker sólo se inserta en `fedesan.com` / `www.fedesan.com`; el preview local permanece sin tracking aunque el build tenga configuración.

## Visitas y eventos

El script oficial se carga una vez. Conserva su detección automática de navegación SPA: **no** se llama manualmente a `track()` para visitas. Eso evita duplicar pageviews. Se activan `data-exclude-search`, `data-exclude-hash`, `data-do-not-track` y restricción de dominios.

Los únicos eventos manuales son `linkedin-click`, `github-click`, `cv-download` y `project-open`. Este último adjunta únicamente un slug público; los otros no adjuntan datos. No se mandan nombres de visitantes, emails, formularios, IDs de usuario ni contenido del CV. No se habilitan grabaciones, identificación de usuarios, seguimiento de errores ni métricas de rendimiento adicionales. Si el script se bloquea o falla, el contenido y la navegación siguen funcionando. No hay proxy ni medidas para evitar bloqueadores.

Si el navegador indica Do Not Track o Global Privacy Control, no se inserta el script ni se envían eventos de la aplicación. La preferencia de idioma y tema usa localStorage y es independiente de Umami.

## Revisión antes de activar

El propietario debe definir quién administra los datos, su finalidad, conservación, acceso, ubicación del hosting y tratamiento de registros del proxy. Revisar obligaciones de información y consentimiento que correspondan al público y a las jurisdicciones aplicables, incluyendo la configuración concreta de Umami. Esta implementación no declara que un producto sin cookies quede automáticamente exento de consentimiento. Si la revisión exige consentimiento previo, mantener variables vacías hasta implementar y verificar ese flujo; no hay banner ficticio ni aprobación implícita.

La página `/privacidad` / `/en/privacy` informa si el build tiene analíticas configuradas. Antes de habilitarlas, completar la información del responsable y cualquier texto que exija la revisión. Comprobar en Network que query/hash no salen, que una visita SPA genera un solo pageview y que DNT/GPC y bloqueadores se respetan. Estas comprobaciones contra un Umami real están pendientes; no se accedió a un servicio existente ni se generaron eventos reales.

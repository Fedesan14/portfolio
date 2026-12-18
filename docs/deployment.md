# Despliegue de fedesan.com

El sitio está preparado para producción; estos pasos no fueron ejecutados contra servidores reales. El único dominio de producto es `fedesan.com`. No crear un entorno `dev.fedesan.com`.

## Imagen y comprobación local

```sh
docker build -t fedesan:review .
docker run --rm -p 8080:8080 --name fedesan-review fedesan:review
```

Abrir `http://localhost:8080/` y probar `/en/projects/manada-solidaria` y una URL inexistente. Verificar esta última con `curl -I http://localhost:8080/no-existe` (404). Para validar la configuración del contenedor:

```sh
docker run --rm fedesan:review nginx -t
docker inspect --format='{{json .State.Health}}' fedesan-review
```

El build usa Node 22 LTS; el runtime es la [imagen Nginx sin privilegios](https://github.com/nginx/docker-nginx-unprivileged), usuario 101 y puerto interno **8080**. Healthcheck GET `/` cada 30 segundos. No monta volúmenes ni contiene secretos. El portfolio no requiere base de datos. Para reproducibilidad binaria entre fechas, fijar los digests de las dos imágenes después de verificarlos en el registro; el lockfile npm ya está fijado.

La etapa final del Dockerfile ejecuta `RUN nginx -t` como usuario 101, con el sitio y los headers ya copiados. Un error de configuración hace fallar la construcción de la imagen, antes de arrancar el contenedor. Las expresiones regulares de `location` que contienen llaves deben ir entre comillas; esto aplica al cuantificador `{8,}` del patrón de assets versionados. Ver la [documentación de expresiones regulares de Nginx](https://nginx.org/en/docs/http/server_names.html).

Docker no está disponible en el entorno de desarrollo utilizado. La construcción de imagen, `nginx -t` dentro de ella, usuario y healthcheck deben comprobarse al reconstruir en Coolify. Se validó la configuración con Nginx portable 1.30.8 para Windows, adaptando solamente rutas de archivos y el puerto local, y se comprobaron 25 respuestas HTTP, incluyendo las rutas públicas, 404, caché y headers. Esto complementa el preview Node, sin sustituir la prueba de la imagen Linux.

## Coolify

Seguir el flujo de [aplicaciones con Dockerfile](https://coolify.io/docs/applications/builds/dockerfile): conectar el repositorio autorizado, seleccionar Dockerfile y usar la raíz como contexto. Puerto de aplicación: `8080`. No exponer públicamente puertos de administración.

Configurar el dominio `https://fedesan.com`, su registro DNS hacia el destino que administre el propietario y HTTPS mediante Coolify/Traefik. No se incluyen IP ni cambios de DNS en este repositorio. Si se desea aceptar `www`, configurar en el proxy una redirección 301 a `https://fedesan.com`; canonical y sitemap siempre usan ese dominio. Asegurar redirección HTTP→HTTPS y comprobar certificados. HSTS se configura en el proxy tras confirmar HTTPS, sin habilitar preload de manera automática.

Umami está configurado por defecto con `https://analytics.fedesan.com/script.js` y el website ID de `.env.production`. Dockerfile declara los mismos valores en ambos ARG y los expone sólo durante build. Los dos `VITE_UMAMI_*` pueden sobrescribirse como **variables de build / build args**; para desactivar las analíticas, pasar ambos vacíos y reconstruir. Cambiar variables del contenedor ya construido no cambia los archivos estáticos. Todo `VITE_*` es público: jamás usarlo para credenciales.

Conservar el commit y la imagen anterior antes de desplegar. Revisar previews y checklist de publicación. Habilitar despliegues automáticos sólo si el propietario lo decide.

## Rutas y caché

`nginx.conf` busca el HTML prerenderizado de cada ruta, admite enlaces profundos y entrega 404 HTTP real con el idioma correspondiente para URLs desconocidas. No reenvía rutas arbitrarias al home. Incluye rutas de error internas; el blog vacío no obtiene fallback. No cambiar esto por una configuración SPA genérica del proxy.

HTML, fuentes de nombre fijo, CV, favicon y tarjeta social: revalidación con `Cache-Control: no-cache`. Sólo archivos de `/assets/` cuyo nombre lleva hash tienen un año de caché immutable. Nginx comprime HTML, JS, CSS, JSON, XML y SVG con gzip. Para contenido nuevo, entregar el directorio `dist/` completo y evitar mezclar versiones; conservar assets anteriores durante una transición si se usa otro hosting.

## Headers

El build genera `dist/security-headers.conf`; Docker lo copia a `/etc/nginx/security-headers.conf`. Incluye CSP, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'none'`, nosniff, Referrer-Policy, X-Frame-Options y Permissions-Policy. El archivo no se sirve como recurso público. Se incluye también en las locations que agregan Cache-Control, porque las reglas de herencia de Nginx pueden reemplazar los headers del nivel superior.

Los scripts son del mismo origen, con hashes para el bootstrap del tema y el JSON-LD generado. No se permite `unsafe-eval` ni `unsafe-inline` en scripts. **Única excepción de estilos:** `style-src 'self' 'unsafe-inline'` permite CSS inyectado por Styled Components y atributos de estilo de Motion. Se limita a estilos; una migración a nonces requeriría un servidor de respuesta dinámica. La URL Umami válida añade únicamente su origen HTTPS a `script-src` y `connect-src`, manteniendo el resto de restricciones.

El servidor local aplica la misma CSP para comprobar la hidratación bajo esas restricciones. La CSP no es una auditoría completa de seguridad. Revisar con el proxy real los headers finales y evitar duplicar políticas contradictorias.

## Rollback

En Coolify, seleccionar el despliegue anterior o volver a desplegar su imagen/commit con los mismos build args. No hay migraciones de datos del portfolio. Verificar `/`, una ruta de proyecto, `/en`, PDF, estado 404 y healthcheck. Si la regresión viene del tracker, reconstruir con ambos argumentos vacíos y desplegar esa imagen; el sitio debe seguir funcionando sin Umami.

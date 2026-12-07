# Verificación realizada

Fecha: **7 de diciembre de 2026**, zona horaria America/Argentina/Buenos_Aires. Verificación local sobre el código entregado; no se desplegó ni modificó un servidor real.

## Entorno y resultados

Windows, PowerShell, Node **22.18.0**, npm **10.9.3**. Dependencias resueltas por el lockfile: React **19.3.1**, Vite **7.3.8**, Styled Components **6.7.0**, Playwright **1.65.2**, Chromium **159.0.8154.6**, Lighthouse **12.8.2**. Se eligió Lighthouse 12 para poder ejecutar con Node 22.18; la rama 13 requiere una versión de Node posterior.

`npm run check` terminó con código de salida 0. Incluyó:

| Comprobación                         | Resultado                                             |
| ------------------------------------ | ----------------------------------------------------- |
| ESLint, cero warnings permitidos     | Pasó                                                  |
| TypeScript estricto                  | Pasó                                                  |
| Vitest + React Testing Library       | 15 tests pasaron                                      |
| Validación de contenido              | 6 proyectos bilingües, 0 artículos, CV disponible     |
| Build cliente + SSR + prerender      | 20 documentos: 18 rutas públicas y 2 páginas de error |
| Verificación estática y presupuestos | Pasó                                                  |
| Playwright Chromium                  | 10 tests pasaron                                      |

Los tests unitarios cubren validación y paridad de contenido, enlaces HTTPS, metadata inválida, traducciones UI, cálculo de experiencia en aniversarios, identidad entre idiomas, blog oculto, filtros combinados y vacíos, enlaces accesibles, tema por sistema/persistencia/almacenamiento bloqueado y configuración de analíticas con señales de privacidad.

Playwright comprueba navegación cliente y rutas profundas, cambio de idioma conservando proyecto, foco en el h1, tema por sistema y persistencia, preferencia de idioma en home, skip link por teclado, menú móvil y Escape, anclas, todos los enlaces internos de todas las páginas prerenderizadas, PDF real, 404 HTTP en ambos idiomas y ausencia de solicitudes externas/tracker sin configuración. También revisa home, catálogo y un detalle a **320, 375, 768, 1024 y 1440 px** en ambos temas, sin overflow horizontal. axe no encontró infracciones de sus reglas WCAG A/AA 2.0 y 2.1 en home, catálogo y detalle en inglés, con ambos temas.

El preview aplica la CSP generada, headers de seguridad y gzip. La navegación probada no generó errores de hidratación. Se corrigieron el ancho del header a 320 px, las columnas del timeline móvil y la correspondencia del nombre accesible del selector de idioma con su texto visible.

## Lighthouse

Ejecución final con `node scripts/lighthouse.mjs`, servidor `http://127.0.0.1:4173/`, HTML de producción, gzip y CSP activos, fuentes locales, analíticas desactivadas y sin otros tests de navegador ejecutándose en paralelo. Una ejecución por perfil; no es una mediana ni un resultado del dominio público.

| Perfil  | Rendimiento | Accesibilidad | Buenas prácticas |     SEO |
| ------- | ----------: | ------------: | ---------------: | ------: |
| Mobile  |      **93** |       **100** |          **100** | **100** |
| Desktop |     **100** |       **100** |          **100** | **100** |

Mobile: configuración predeterminada Lighthouse, viewport emulado 412 × 823, DPR 1.75, red simulada con RTT 150 ms y throughput 1638.4 Kbps, CPU ×4. FCP **2.3 s**, LCP **2.9 s**, TBT **10 ms**, CLS **0.009**.

Desktop: configuración oficial `desktop-config.js`, emulación de escritorio y red/CPU del preset. FCP **0.5 s**, LCP **0.6 s**, TBT **0 ms**, CLS **0.023**. El script pasa esta configuración explícitamente a la API; no sólo una etiqueta en el nombre del reporte.

Lighthouse todavía señala JavaScript sin usar en la primera vista (aproximadamente 67 KiB estimados) y el árbol de dependencias de red. Son oportunidades de optimización, con el presupuesto actual cumplido. El objetivo ≥90 se alcanzó bajo estas condiciones locales; medir otra vez con HTTPS, proxy, red y servicio de analíticas reales si se habilita.

Los reportes completos están en `artifacts/lighthouse/mobile.html`, `mobile.json`, `desktop.html` y `desktop.json`. Se conservan localmente y están ignorados por Git. Se regeneran con el comando documentado.

## Tamaño y revisión visual

El verificador del build fija presupuestos de 240 kB gzip para **todos** los chunks JS sumados, 260 kB sin comprimir por chunk, 100 kB de fuentes y 180 kB por HTML. Resultado final: **192.1 kB JS gzip**, chunk mayor **221.3 kB**, fuentes **84.9 kB**. Es un límite conservador de todos los chunks, no sólo de la carga inicial de home. Cada MDX y cada página se cargan por separado.

Se revisaron visualmente capturas de home a 375 y 1440 px en claro y oscuro, además del catálogo móvil oscuro y la página completa de escritorio. Se verificaron composición, legibilidad, espaciado, header, tarjetas, estados y cortes de texto. Las capturas completas automáticas son `artifacts/home-{light,dark}-{375,1440}.png` y `artifacts/projects-{light,dark}-{375,1440}.png`; las vistas finales de portada son `artifacts/review-home-{light,dark}-{375,1440}.png`.

## Corrección del arranque de Nginx

El log de despliegue del 7 de diciembre de 2026 mostró que la imagen se construía pero Nginx abortaba con `unknown directive` en `nginx.conf:32`. El patrón de assets incluía `{8,}` sin comillas y el parser interpretaba la llave como parte de la configuración. Se encerró el patrón completo entre comillas y se agregó `RUN nginx -t` al Dockerfile después de copiar los archivos, como usuario 101, para detectar configuraciones inválidas durante la construcción.

Se descargó Nginx portable **1.30.8 para Windows** del sitio oficial y se ejecutó una comparación con la configuración del commit desplegado y la corregida. Sólo se adaptaron las rutas absolutas al filesystem local y el puerto de escucha, limitado a localhost. La configuración anterior reprodujo el mismo `unknown directive`; la corregida pasó `nginx -t`. Con esta última arrancó el servidor y pasaron **25 comprobaciones HTTP**: las 18 rutas públicas, cinco rutas con 404 (incluidos blog vacío y archivo de headers privado), caché immutable de JS versionado, revalidación de archivos sin hash y CSP. El reporte local quedó en `artifacts/nginx-validation/report.json`.

## Límites y pendientes

- **Docker no está instalado localmente:** no se pudo reconstruir la imagen Linux ni probar su usuario y healthcheck. La configuración se validó con Nginx portable, pero el nuevo paso `RUN nginx -t` debe ejecutarse al reconstruir la imagen en Coolify.
- No se probaron DNS, TLS, caché del proxy, códigos HTTP del dominio real ni rollback de una instalación real. Los 404 y headers se verificaron en preview Node y en Nginx portable local; el runtime Linux y el proxy final requieren la prueba del contenedor.
- No se conectó Umami real. Se verificaron la desactivación, la configuración y las señales de privacidad en tests; faltan pruebas de recepción y doble conteo contra el servicio que autorice el propietario.
- La disponibilidad externa de LinkedIn, GitHub y Manada Solidaria no se certificó mediante estas pruebas. Se conservaron las URLs provistas; los demás proyectos no tienen enlaces inventados.
- Falta revisión manual con lector de pantalla, zoom 200/400 % y otro motor de navegador. Los chequeos automáticos no equivalen a una certificación integral WCAG.
- El propietario debe revisar nombre de empresa, relato profesional, reconocimientos y CV antes de publicar. Nombres de squads, métricas internas y roadmap permanecen fuera del contenido público. Ver [checklist de publicación](publication-checklist.md).

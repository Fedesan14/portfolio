# Checklist de publicación

El sitio se generó localmente. Publicarlo y modificar infraestructura requieren una autorización posterior del propietario.

- [ ] Revisar contenido español e inglés y vigencia de las fechas al momento de publicar.
- [ ] Confirmar permiso para usar el nombre Santander Tecnología. No se incorporaron logos.
- [ ] Mantener nombres de squads generalizados o aprobar expresamente sus nombres antes de agregarlos.
- [ ] Revisar la descripción cualitativa del proyecto de autorizaciones y los reconocimientos internos. No se incluyen nombres de APIs, reglas de fraude ni roadmap.
- [ ] Mantener el indicador NPS desactivado. Sus valores no están en el bundle; cualquier inclusión requiere incorporar sólo texto expresamente aprobado.
- [ ] Confirmar las responsabilidades Acting y distinguirlas de las promociones formales.
- [ ] Revisar vigencia y datos personales del PDF del CV suministrado; retirar el archivo si no está autorizado para público.
- [ ] Confirmar disponibilidad del enlace Manada Solidaria y de los perfiles públicos. No se inventaron URLs para otros proyectos.
- [ ] Confirmar que MiniLove sigue siendo MVP, que el ecosistema sigue planificado y que las cifras históricas de infraestructura conservan su referencia temporal.
- [ ] Ejecutar `npm ci`, verificaciones, build y E2E con el lockfile.
- [ ] Construir y probar Docker, `nginx -t`, usuario sin privilegios, healthcheck, caché, gzip y headers con el proxy final. Pendiente por falta de Docker local.
- [ ] Revisar reporte de accesibilidad manual: lector de pantalla, zoom 200/400 %, contraste en estados interactivos y al menos otro motor de navegador. axe y Chromium no sustituyen esa revisión.
- [ ] Configurar DNS y HTTPS sólo para el dominio de producción autorizado; revisar canonical, sitemap y status 404 en el dominio real.
- [ ] Mantener Umami apagado o completar revisión de privacidad/consentimiento, servicio independiente y prueba de ausencia de doble conteo.
- [ ] Guardar imagen/commit previo y comprobar el procedimiento de rollback.

No quedan botones de relleno, demos simuladas ni formularios sin servicio. El blog vacío está oculto. El proyecto no se presenta como búsqueda laboral y no afirma nivel de inglés.

import type { Locale } from '../lib/routing';
const spanish: Record<string, string> = {
  Microservices: 'Microservicios',
  Events: 'Eventos',
  'Design patterns': 'Patrones de diseño',
  Layers: 'Capas',
  'Distributed systems': 'Sistemas distribuidos',
  Monoliths: 'Monolitos',
  'Unit / integration tests': 'Pruebas unitarias / de integración',
  'Code review': 'Revisión de código',
  'Pair programming': 'Programación en pares',
  'SQL injection prevention': 'Prevención de SQL injection',
  'Rate limiting': 'Límite de peticiones',
  'Secure cookies': 'Cookies seguras',
  'Password hashing': 'Hashing de contraseñas',
  Certificates: 'Certificados',
  Secrets: 'Secretos',
  'Least privilege': 'Mínimo privilegio',
  'Security by Design': 'Seguridad desde el diseño',
  Remediation: 'Remediación',
  Auditing: 'Auditoría',
  Sessions: 'Sesiones',
  'Validation / sanitization': 'Validación / sanitización',
  Salt: 'Salt',
  'Digital signatures': 'Firmas digitales',
  'Self-hosting': 'Alojamiento propio',
};
export const technologyLabel = (term: string, locale: Locale) =>
  locale === 'es' ? (spanish[term] ?? term) : term;
